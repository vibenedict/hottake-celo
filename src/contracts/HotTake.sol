// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HotTake
 * @notice Daily opinion market on Celo. Users pay a fixed fee (in the ERC-20
 *         configured at deploy — e.g. USDT or USDC, 6 decimals) to vote YES/NO
 *         and predict the final consensus percentage. The closest predictors at
 *         settlement share the day's pool proportionally to their accuracy.
 * @dev    Winners are computed ONCE in settleRound and stored per-address, so
 *         claimWinnings is O(1) and can never be gas-blocked as a round grows.
 *         Deploy one instance per supported token (single-token per instance).
 */
interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract HotTake {
    // ─── Constants ─────────────────────────────────────────────────────────────
    uint256 public constant PROTOCOL_FEE_BPS = 500; // 5%
    uint256 public constant MAX_WINNERS = 10;

    // ─── Immutable config (set at deploy) ───────────────────────────────────────
    IERC20 public immutable token;   // the stablecoin this instance uses
    uint256 public immutable VOTE_FEE; // entry fee in token base units (e.g. 50_000 = 0.05 @ 6 decimals)

    address public owner;

    // ─── Structs ────────────────────────────────────────────────────────────────
    struct Vote {
        bool votedYes;       // true = YES, false = NO
        uint8 prediction;    // 0-100: predicted % of YES votes in final tally
        uint256 timestamp;
        bool claimed;
    }

    struct Round {
        uint256 roundId;      // day index (unix day)
        uint256 yesCount;
        uint256 noCount;
        uint256 pool;         // total token in pool (after protocol fee)
        uint256 deadline;     // midnight UTC timestamp
        bool settled;
        uint8 finalConsensus; // final YES % (set at settlement)
    }

    // ─── Storage ────────────────────────────────────────────────────────────────
    mapping(uint256 => Round) public rounds;
    // roundId => voter => Vote
    mapping(uint256 => mapping(address => Vote)) public votes;
    // roundId => list of voters (for winner iteration at settlement)
    mapping(uint256 => address[]) public voters;
    // roundId => winner => payout amount (set once in settleRound)
    mapping(uint256 => mapping(address => uint256)) public payouts;

    uint256 public protocolFees;

    // ─── Events ─────────────────────────────────────────────────────────────────
    event Voted(
        uint256 indexed roundId,
        address indexed voter,
        bool votedYes,
        uint8 prediction
    );
    event RoundSettled(
        uint256 indexed roundId,
        uint8 finalConsensus,
        uint256 pool
    );
    event WinningsClaimed(
        uint256 indexed roundId,
        address indexed winner,
        uint256 amount
    );

    // ─── Errors ─────────────────────────────────────────────────────────────────
    error AlreadyVoted();
    error RoundClosed();
    error RoundNotSettled();
    error NothingToClaim();
    error NotOwner();
    error TransferFailed();
    error InvalidPrediction();
    error ZeroToken();

    // ─── Constructor ────────────────────────────────────────────────────────────
    /**
     * @param _token    ERC-20 used for entry fees and payouts (e.g. Celo USDT or USDC)
     * @param _voteFee  entry fee in that token's base units (e.g. 50_000 = 0.05 at 6 decimals)
     */
    constructor(address _token, uint256 _voteFee) {
        if (_token == address(0)) revert ZeroToken();
        token = IERC20(_token);
        VOTE_FEE = _voteFee;
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    // ─── View helpers ───────────────────────────────────────────────────────────

    /// @notice Returns the current round ID (unix day)
    function currentRoundId() public view returns (uint256) {
        return block.timestamp / 1 days;
    }

    /// @notice Returns the unix timestamp for the next midnight UTC
    function nextMidnight() public view returns (uint256) {
        uint256 day = block.timestamp / 1 days;
        return (day + 1) * 1 days;
    }

    function getRound(uint256 roundId) public view returns (Round memory) {
        return rounds[roundId];
    }

    function getVote(uint256 roundId, address voter) external view returns (Vote memory) {
        return votes[roundId][voter];
    }

    function getVoterCount(uint256 roundId) external view returns (uint256) {
        return voters[roundId].length;
    }

    /// @notice Amount `user` won in `roundId` (0 if not a winner). Persists after claiming.
    function getPayout(uint256 roundId, address user) external view returns (uint256) {
        return payouts[roundId][user];
    }

    // ─── Core logic ─────────────────────────────────────────────────────────────

    /**
     * @notice Cast a vote on today's question.
     * @param votedYes  true = YES, false = NO
     * @param prediction 0-100, the voter's predicted final YES consensus %
     */
    function vote(bool votedYes, uint8 prediction) external {
        if (prediction > 100) revert InvalidPrediction();

        uint256 roundId = currentRoundId();
        Round storage round = rounds[roundId];

        // Lazy-init round
        if (round.deadline == 0) {
            round.roundId = roundId;
            round.deadline = nextMidnight();
        }

        if (block.timestamp >= round.deadline) revert RoundClosed();
        if (votes[roundId][msg.sender].timestamp != 0) revert AlreadyVoted();

        // Take fee
        bool ok = token.transferFrom(msg.sender, address(this), VOTE_FEE);
        if (!ok) revert TransferFailed();

        // Protocol cut (5%)
        uint256 protocolCut = (VOTE_FEE * PROTOCOL_FEE_BPS) / 10_000;
        protocolFees += protocolCut;
        uint256 netFee = VOTE_FEE - protocolCut;

        // Record vote
        votes[roundId][msg.sender] = Vote({
            votedYes: votedYes,
            prediction: prediction,
            timestamp: block.timestamp,
            claimed: false
        });
        voters[roundId].push(msg.sender);

        if (votedYes) round.yesCount++;
        else round.noCount++;
        round.pool += netFee;

        emit Voted(roundId, msg.sender, votedYes, prediction);
    }

    /**
     * @notice Settle a round after its deadline. Owner calls this daily.
     *         Computes the top MAX_WINNERS closest predictors ONCE and stores
     *         each winner's payout, so claiming is O(1).
     * @dev    Cost is O(voters * MAX_WINNERS) — a single owner call. Comfortable
     *         within Celo's block gas limit for up to a few thousand voters/round.
     *         For higher volume, switch to a paginated settlement scheme.
     */
    function settleRound(uint256 roundId) external onlyOwner {
        Round storage round = rounds[roundId];
        if (round.deadline == 0 || block.timestamp < round.deadline) revert RoundClosed();
        if (round.settled) return;

        uint256 total = round.yesCount + round.noCount;
        if (total == 0) {
            round.settled = true;
            emit RoundSettled(roundId, 0, 0);
            return;
        }

        uint8 consensus = uint8((round.yesCount * 100) / total);
        round.finalConsensus = consensus;
        round.settled = true;

        // ── Find the top MAX_WINNERS voters by lowest prediction error ──
        address[] storage allVoters = voters[roundId];
        uint256 n = allVoters.length;

        address[MAX_WINNERS] memory winners;
        uint256[MAX_WINNERS] memory winnerErrors;
        uint256 winnerCount;

        for (uint256 i = 0; i < n; i++) {
            address v = allVoters[i];
            uint8 pred = votes[roundId][v].prediction;
            uint256 err = pred > consensus ? pred - consensus : consensus - pred;

            if (winnerCount < MAX_WINNERS) {
                winners[winnerCount] = v;
                winnerErrors[winnerCount] = err;
                winnerCount++;
            } else {
                // Replace the current worst winner if this voter is closer
                uint256 maxErr;
                uint256 maxIdx;
                for (uint256 j = 0; j < MAX_WINNERS; j++) {
                    if (winnerErrors[j] > maxErr) {
                        maxErr = winnerErrors[j];
                        maxIdx = j;
                    }
                }
                if (err < maxErr) {
                    winners[maxIdx] = v;
                    winnerErrors[maxIdx] = err;
                }
            }
        }

        // ── Weight by accuracy (error 0 => max weight 101) and store payouts ──
        uint256 totalWeight;
        for (uint256 i = 0; i < winnerCount; i++) {
            totalWeight += (101 - winnerErrors[i]);
        }

        uint256 pool = round.pool;
        uint256 distributed;
        for (uint256 i = 0; i < winnerCount; i++) {
            uint256 amount = (pool * (101 - winnerErrors[i])) / totalWeight;
            payouts[roundId][winners[i]] = amount;
            distributed += amount;
        }

        // Integer-division dust goes to protocol fees so nothing is stranded.
        if (pool > distributed) {
            protocolFees += (pool - distributed);
        }

        emit RoundSettled(roundId, consensus, pool);
    }

    /**
     * @notice Claim winnings for a settled round. O(1): reads the payout stored
     *         at settlement.
     */
    function claimWinnings(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.settled) revert RoundNotSettled();

        Vote storage userVote = votes[roundId][msg.sender];
        if (userVote.timestamp == 0 || userVote.claimed) revert NothingToClaim();

        uint256 amount = payouts[roundId][msg.sender];
        if (amount == 0) revert NothingToClaim();

        userVote.claimed = true;

        bool ok = token.transfer(msg.sender, amount);
        if (!ok) revert TransferFailed();

        emit WinningsClaimed(roundId, msg.sender, amount);
    }

    /// @notice Withdraw accumulated protocol fees (and settlement dust)
    function withdrawFees(address to) external onlyOwner {
        uint256 amount = protocolFees;
        protocolFees = 0;
        bool ok = token.transfer(to, amount);
        if (!ok) revert TransferFailed();
    }

    /// @notice Transfer ownership
    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
    }
}
