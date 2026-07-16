// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title HotTake
 * @notice Daily opinion market on Celo. Users pay 0.05 cUSD to vote YES/NO
 *         and predict the final consensus percentage. Closest predictions
 *         at midnight share the day's pool proportionally.
 */
interface IERC20 {
    function transferFrom(address from, address to, uint256 amount) external returns (bool);
    function transfer(address to, uint256 amount) external returns (bool);
    function balanceOf(address account) external view returns (uint256);
}

contract HotTake {
    // ─── Constants ─────────────────────────────────────────────────────────────
    uint256 public constant VOTE_FEE = 0.05 ether; // 0.05 cUSD (18 decimals)
    uint256 public constant PROTOCOL_FEE_BPS = 500; // 5%
    uint256 public constant MAX_WINNERS = 10;

    // cUSD on Celo mainnet
    // address public constant CUSD = 0x765DE816845861e75A25fCA122bb6898B8B1282a;
    // cUSD on Alfajores testnet
    address public constant CUSD = 0x874069Fa1Eb16D44d622F2e0Ca25eeA172369bC1;

    IERC20 public immutable cusd;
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
        uint256 pool;         // total cUSD in pool (after protocol fee)
        uint256 deadline;     // midnight UTC timestamp
        bool settled;
        uint8 finalConsensus; // final YES % (set at settlement)
    }

    // ─── Storage ────────────────────────────────────────────────────────────────
    mapping(uint256 => Round) public rounds;
    // roundId => voter => Vote
    mapping(uint256 => mapping(address => Vote)) public votes;
    // roundId => list of voters (for winner iteration)
    mapping(uint256 => address[]) public voters;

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

    // ─── Constructor ────────────────────────────────────────────────────────────
    constructor() {
        cusd = IERC20(CUSD);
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

    /// @notice Get or lazily initialize a round
    function getRound(uint256 roundId) public view returns (Round memory) {
        return rounds[roundId];
    }

    function getVote(uint256 roundId, address voter) external view returns (Vote memory) {
        return votes[roundId][voter];
    }

    function getVoterCount(uint256 roundId) external view returns (uint256) {
        return voters[roundId].length;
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
        bool ok = cusd.transferFrom(msg.sender, address(this), VOTE_FEE);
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
     *         In production, this would be called by a Chainlink Automation keeper.
     */
    function settleRound(uint256 roundId) external onlyOwner {
        Round storage round = rounds[roundId];
        if (round.deadline == 0 || block.timestamp < round.deadline) revert RoundClosed();
        if (round.settled) return;

        uint256 total = round.yesCount + round.noCount;
        if (total == 0) {
            round.settled = true;
            return;
        }

        uint8 consensus = uint8((round.yesCount * 100) / total);
        round.finalConsensus = consensus;
        round.settled = true;

        emit RoundSettled(roundId, consensus, round.pool);
    }

    /**
     * @notice Claim winnings for a settled round.
     *         Winners are the top MAX_WINNERS closest predictors.
     *         Winnings are proportional to accuracy (inverse error).
     */
    function claimWinnings(uint256 roundId) external {
        Round storage round = rounds[roundId];
        if (!round.settled) revert RoundNotSettled();

        Vote storage userVote = votes[roundId][msg.sender];
        if (userVote.timestamp == 0 || userVote.claimed) revert NothingToClaim();

        // Calculate user's error (absolute difference from consensus)
        uint8 consensus = round.finalConsensus;
        uint256 userError = userVote.prediction > consensus
            ? userVote.prediction - consensus
            : consensus - userVote.prediction;

        // Find top MAX_WINNERS voters by lowest error
        address[] storage allVoters = voters[roundId];
        uint256 n = allVoters.length;

        // Build sorted winners list (simple insertion sort for small n)
        address[10] memory winners;
        uint256[10] memory winnerErrors;
        uint256 winnerCount;

        for (uint256 i = 0; i < n; i++) {
            address v = allVoters[i];
            Vote storage vv = votes[roundId][v];
            uint256 err = vv.prediction > consensus
                ? vv.prediction - consensus
                : consensus - vv.prediction;

            if (winnerCount < MAX_WINNERS) {
                winners[winnerCount] = v;
                winnerErrors[winnerCount] = err;
                winnerCount++;
            } else {
                // Find the worst winner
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

        // Check caller is a winner
        bool isWinner;
        uint256 callerError;
        for (uint256 i = 0; i < winnerCount; i++) {
            if (winners[i] == msg.sender) {
                isWinner = true;
                callerError = winnerErrors[i];
                break;
            }
        }
        if (!isWinner) revert NothingToClaim();

        // Calculate share: inverse error weight (error=0 gets max weight = 101)
        uint256 totalWeight;
        for (uint256 i = 0; i < winnerCount; i++) {
            totalWeight += (101 - winnerErrors[i]);
        }

        uint256 myWeight = 101 - callerError;
        uint256 payout = (round.pool * myWeight) / totalWeight;

        userVote.claimed = true;

        bool ok = cusd.transfer(msg.sender, payout);
        if (!ok) revert TransferFailed();

        emit WinningsClaimed(roundId, msg.sender, payout);
    }

    /// @notice Withdraw accumulated protocol fees
    function withdrawFees(address to) external onlyOwner {
        uint256 amount = protocolFees;
        protocolFees = 0;
        bool ok = cusd.transfer(to, amount);
        if (!ok) revert TransferFailed();
    }

    /// @notice Transfer ownership
    function transferOwnership(address newOwner) external onlyOwner {
        owner = newOwner;
    }
}
