// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@contracts/HotTake.sol";

/// Minimal Foundry cheatcode interface (avoids a forge-std submodule dependency).
interface Vm {
    function warp(uint256) external;
    function prank(address) external;
    function expectRevert() external;
    function expectRevert(bytes4) external;
}

/// Mock 6-decimal ERC-20 (mirrors USDT/USDC on Celo).
contract MockUSD {
    string public name = "Mock USD";
    string public symbol = "mUSD";
    uint8 public constant decimals = 6;
    mapping(address => uint256) public balanceOf;
    mapping(address => mapping(address => uint256)) public allowance;

    function mint(address to, uint256 amount) external {
        balanceOf[to] += amount;
    }

    function approve(address spender, uint256 amount) external returns (bool) {
        allowance[msg.sender][spender] = amount;
        return true;
    }

    function transfer(address to, uint256 amount) external returns (bool) {
        balanceOf[msg.sender] -= amount;
        balanceOf[to] += amount;
        return true;
    }

    function transferFrom(address from, address to, uint256 amount) external returns (bool) {
        allowance[from][msg.sender] -= amount;
        balanceOf[from] -= amount;
        balanceOf[to] += amount;
        return true;
    }
}

contract HotTakeTest {
    Vm constant vm = Vm(0x7109709ECfa91a80626fF3989D68f67F5b1DD12D);

    HotTake ht;
    MockUSD usd;

    uint256 constant FEE = 50_000;      // 0.05 @ 6 decimals
    uint256 constant NET = 47_500;      // fee - 5%
    uint256 constant CUT = 2_500;       // 5% protocol fee

    // ── tiny assertion helpers (a revert = a failed test) ──
    function eq(uint256 a, uint256 b, string memory m) internal pure {
        require(a == b, m);
    }
    function ok(bool c, string memory m) internal pure {
        require(c, m);
    }

    function setUp() public {
        usd = new MockUSD();
        ht = new HotTake(address(usd), FEE);
    }

    function _voter(uint256 i) internal pure returns (address) {
        return address(uint160(0x1000 + i));
    }

    // fund + approve + cast a YES vote with `pred`
    function _vote(address who, uint8 pred, bool yes) internal {
        usd.mint(who, FEE);
        vm.prank(who);
        usd.approve(address(ht), FEE);
        vm.prank(who);
        ht.vote(yes, pred);
    }

    // ── fee / decimal math ──────────────────────────────────────────────
    function testFeeMath() public {
        address a = _voter(0);
        _vote(a, 60, true);

        HotTake.Round memory r = ht.getRound(ht.currentRoundId());
        eq(r.pool, NET, "pool != net fee");
        eq(ht.protocolFees(), CUT, "protocol cut wrong");
        eq(usd.balanceOf(address(ht)), FEE, "contract balance != fee");
        eq(ht.VOTE_FEE(), FEE, "VOTE_FEE immutable wrong");
    }

    // ── settlement computes winners once; payouts sum to pool (minus dust) ──
    function testSettleWinnersAndPayoutSum() public {
        uint256 roundId = ht.currentRoundId();
        // 12 voters all YES => consensus 100. Predictions 100..89 => errors 0..11.
        for (uint256 i = 0; i < 12; i++) {
            _vote(_voter(i), uint8(100 - i), true);
        }

        HotTake.Round memory pre = ht.getRound(roundId);
        eq(pre.pool, 12 * NET, "pool wrong pre-settle");

        // warp past deadline and settle
        vm.warp(ht.nextMidnight() + 1);
        ht.settleRound(roundId);

        HotTake.Round memory post = ht.getRound(roundId);
        ok(post.settled, "not settled");
        eq(post.finalConsensus, 100, "consensus != 100");

        // Top-10 (voters 0..9) win; voters 10 and 11 (errors 10,11) get nothing.
        uint256 distributed;
        for (uint256 i = 0; i < 12; i++) {
            uint256 p = ht.getPayout(roundId, _voter(i));
            if (i < 10) ok(p > 0, "winner payout should be > 0");
            else eq(p, 0, "non-winner payout should be 0");
            distributed += p;
        }
        ok(distributed <= post.pool, "over-distributed");
        ok(post.pool - distributed < 10, "dust too large"); // < winnerCount

        // dust folded into protocol fees: 12 cuts + (pool - distributed)
        eq(ht.protocolFees(), 12 * CUT + (post.pool - distributed), "dust not in fees");

        // closest predictor (error 0) should out-earn a marginal winner (error 9)
        ok(ht.getPayout(roundId, _voter(0)) > ht.getPayout(roundId, _voter(9)), "weighting wrong");
    }

    // ── winner claims once; double-claim and non-winner claim revert ──
    function testClaimFlow() public {
        uint256 roundId = ht.currentRoundId();
        for (uint256 i = 0; i < 12; i++) {
            _vote(_voter(i), uint8(100 - i), true);
        }
        vm.warp(ht.nextMidnight() + 1);
        ht.settleRound(roundId);

        address winner = _voter(0);
        uint256 owed = ht.getPayout(roundId, winner);
        ok(owed > 0, "winner has no payout");

        uint256 before = usd.balanceOf(winner);
        vm.prank(winner);
        ht.claimWinnings(roundId);
        eq(usd.balanceOf(winner), before + owed, "did not receive payout");

        // double claim reverts
        vm.prank(winner);
        vm.expectRevert(HotTake.NothingToClaim.selector);
        ht.claimWinnings(roundId);

        // non-winner reverts
        address loser = _voter(11);
        vm.prank(loser);
        vm.expectRevert(HotTake.NothingToClaim.selector);
        ht.claimWinnings(roundId);
    }

    // ── claim gas stays flat regardless of round size (the whole point) ──
    function testClaimGasFlatWithManyVoters() public {
        uint256 roundId = ht.currentRoundId();
        // 100 voters — would have blown up the old O(n)-per-claim design.
        for (uint256 i = 0; i < 100; i++) {
            _vote(_voter(i), uint8(i % 101), true);
        }
        vm.warp(ht.nextMidnight() + 1);
        ht.settleRound(roundId);

        // find any winner and confirm claim is cheap + succeeds
        for (uint256 i = 0; i < 100; i++) {
            address v = _voter(i);
            if (ht.getPayout(roundId, v) > 0) {
                uint256 g0 = gasleft();
                vm.prank(v);
                ht.claimWinnings(roundId);
                uint256 used = g0 - gasleft();
                ok(used < 80_000, "claim gas not flat/small");
                return;
            }
        }
        revert("no winners found");
    }

    // ── guards: settle before deadline, claim before settle ──
    function testGuards() public {
        uint256 roundId = ht.currentRoundId();
        _vote(_voter(0), 50, true);

        // settle before deadline reverts
        vm.expectRevert(HotTake.RoundClosed.selector);
        ht.settleRound(roundId);

        // claim before settle reverts
        vm.prank(_voter(0));
        vm.expectRevert(HotTake.RoundNotSettled.selector);
        ht.claimWinnings(roundId);
    }
}
