// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title DropX Price Feed
/// @notice Minimal read-only oracle surface. Chainlink aggregators on Base match it.
interface IDropXPriceFeed {
    function latestAnswer() external view returns (int256);

    function decimals() external view returns (uint8);
}

/// @title DropX Token
/// @notice Only the balance check is needed for Holder Pro fee and odds perks.
interface IDropXToken {
    function balanceOf(address account) external view returns (uint256);
}

/// @title DropXEscrow
/// @notice Standalone non-custodial escrow for self-destructing crypto drops and
/// peer-to-peer price duels on Base. Every fee feeds the progressive jackpot pool
/// that a 1-in-500 Golden Link pays out.
/// @dev Deploy independently of any other Quicksilver contract. No shared storage.
contract DropXEscrow is ReentrancyGuard, Ownable {
    using SafeERC20 for IERC20;

    uint256 public constant BPS = 10_000;
    uint256 public constant PROTOCOL_FEE_BPS = 200; // 2%
    uint256 public constant HOLDER_FEE_BPS = 0; // Holder Pro
    uint256 public constant HOLDER_THRESHOLD = 100_000e18;
    uint256 public constant GOLDEN_LINK_ODDS = 500;
    uint256 public constant MAX_RAIN_WINNERS = 50;
    uint256 public constant MAX_WINDOW = 30 days;

    IERC20 public immutable usdc;
    IDropXToken public immutable dropxToken;
    IDropXPriceFeed public defaultPriceFeed;

    uint256 public progressiveJackpotPool; // ETH accrued
    uint256 public progressiveJackpotUsdc; // USDC accrued
    uint256 public goldenLinkPayouts;

    uint256 private _nonce;
    uint256 public dropCount;
    uint256 public duelCount;

    struct Drop {
        address creator;
        address token; // address(0) => ETH
        uint256 amount; // escrowed, after fee
        uint256 remaining;
        uint32 maxClaims;
        uint32 claimedCount;
        uint64 expiresAt;
        bytes32 secretHash;
        bool exists;
    }

    struct Duel {
        address challenger;
        address opponent;
        uint256 stake; // gross per side, as advertised
        uint256 challengerStake; // after fee
        uint256 opponentStake; // after fee
        bytes32 assetHash;
        int256 targetPrice; // 8 decimals
        uint64 acceptDeadline;
        uint64 expiresAt;
        address feed;
        bool above;
        bool matched;
        bool settled;
        bool refunded;
    }

    mapping(uint256 => Drop) private _drops;
    mapping(uint256 => Duel) private _duels;

    event DropCreated(
        uint256 indexed id,
        address indexed creator,
        address token,
        uint256 amount,
        uint32 maxClaims,
        uint64 expiresAt
    );
    event DropClaimed(uint256 indexed id, address indexed claimer, uint256 amount, uint32 claimIndex);
    event DropRefunded(uint256 indexed id, address indexed creator, uint256 amount);
    event DuelCreated(uint256 indexed id, address indexed challenger, uint256 stake, uint64 expiresAt);
    event DuelAccepted(uint256 indexed id, address indexed opponent);
    event DuelSettled(uint256 indexed id, address indexed winner, uint256 payout);
    event DuelRefunded(uint256 indexed id, address indexed challenger, uint256 amount);
    event ProtocolFee(address indexed asset, uint256 amount);
    event GoldenLink(address indexed winner, address indexed asset, uint256 amount);
    event PriceFeedUpdated(address indexed feed);

    error NotCreator();
    error NotFound();
    error NotOpen();
    error Expired();
    error BadSecret();
    error BadWindow();
    error BadClaims();
    error ZeroAmount();
    error DuplicateAccept();
    error AlreadySettled();

    constructor(address dropxToken_, address usdc_, address owner_) Ownable(owner_) {
        require(dropxToken_ != address(0) && usdc_ != address(0), "zero address");
        dropxToken = IDropXToken(dropxToken_);
        usdc = IERC20(usdc_);
    }

    receive() external payable {}

    // ---------------------------------------------------------------- drops

    /// @notice Escrow a drop. A 1-member drop is first-click-takes-all; a
    /// multi-member drop is a rain split across `maxClaims` winners.
    /// @param token address(0) for ETH, otherwise an ERC-20 such as USDC.
    /// @param amount gross amount locked by the creator.
    /// @param maxClaims 1 for first click, 2..50 for a rain split.
    /// @param expiresAt unix seconds; anything left auto-refunds to the creator.
    /// @param secretHash keccak256(abi.encodePacked(secret)) from the shared link.
    function createDrop(
        address token,
        uint256 amount,
        uint32 maxClaims,
        uint64 expiresAt,
        bytes32 secretHash
    ) external payable nonReentrant returns (uint256 id) {
        if (amount == 0) revert ZeroAmount();
        if (maxClaims == 0 || maxClaims > MAX_RAIN_WINNERS) revert BadClaims();
        if (expiresAt <= block.timestamp || expiresAt > block.timestamp + MAX_WINDOW) revert BadWindow();

        uint256 fee = (amount * _feeBps(msg.sender)) / BPS;
        uint256 escrowed = amount - fee;
        if (escrowed == 0) revert ZeroAmount();

        if (token == address(0)) {
            require(msg.value == amount, "eth amount mismatch");
            if (fee > 0) {
                progressiveJackpotPool += fee;
                emit ProtocolFee(address(0), fee);
            }
        } else {
            require(msg.value == 0, "unexpected eth");
            IERC20 erc = IERC20(token);
            erc.safeTransferFrom(msg.sender, address(this), escrowed);
            _routeErc20Fee(erc, msg.sender, fee);
        }

        id = ++dropCount;
        _drops[id] = Drop({
            creator: msg.sender,
            token: token,
            amount: escrowed,
            remaining: escrowed,
            maxClaims: maxClaims,
            claimedCount: 0,
            expiresAt: expiresAt,
            secretHash: secretHash,
            exists: true
        });

        emit DropCreated(id, msg.sender, token, escrowed, maxClaims, expiresAt);
    }

    /// @notice Redeem one slot. Only a caller holding the link secret can claim.
    function claimDrop(uint256 id, bytes32 secret) external nonReentrant returns (uint256 payout) {
        Drop storage drop_ = _drops[id];
        if (!drop_.exists) revert NotFound();
        if (block.timestamp >= drop_.expiresAt) revert Expired();
        if (drop_.remaining == 0) revert NotOpen();
        if (keccak256(abi.encodePacked(secret)) != drop_.secretHash) revert BadSecret();

        uint256 slotsLeft = drop_.maxClaims - drop_.claimedCount;
        payout = drop_.maxClaims == 1 ? drop_.remaining : drop_.remaining / slotsLeft;
        if (payout == 0) revert NotOpen();

        drop_.claimedCount += 1;
        drop_.remaining -= payout;

        uint256 fee = (payout * _feeBps(msg.sender)) / BPS;
        uint256 net = payout - fee;

        if (drop_.token == address(0)) {
            if (fee > 0) {
                progressiveJackpotPool += fee;
                emit ProtocolFee(address(0), fee);
            }
            uint256 bonus = _goldenLink(msg.sender, progressiveJackpotPool);
            if (bonus > 0) {
                progressiveJackpotPool = 0;
                net += bonus;
                emit GoldenLink(msg.sender, address(0), bonus);
            }
            _sendEth(msg.sender, net);
        } else {
            IERC20 erc = IERC20(drop_.token);
            if (fee > 0) {
                progressiveJackpotUsdc += fee;
                emit ProtocolFee(drop_.token, fee);
            }
            uint256 bonus = _goldenLink(msg.sender, progressiveJackpotUsdc);
            if (bonus > 0) {
                progressiveJackpotUsdc = 0;
                net += bonus;
                emit GoldenLink(msg.sender, drop_.token, bonus);
            }
            erc.safeTransfer(msg.sender, net);
        }

        emit DropClaimed(id, msg.sender, net, drop_.claimedCount);
    }

    /// @notice Expired funds return strictly to the creator.
    function refundExpiredDrop(uint256 id) external nonReentrant {
        Drop storage drop_ = _drops[id];
        if (!drop_.exists) revert NotFound();
        if (block.timestamp < drop_.expiresAt) revert NotOpen();
        if (drop_.remaining == 0) revert NotOpen();

        uint256 refund = drop_.remaining;
        drop_.remaining = 0;

        if (drop_.token == address(0)) {
            payable(drop_.creator).transfer(refund);
        } else {
            IERC20(drop_.token).safeTransfer(drop_.creator, refund);
        }

        emit DropRefunded(id, drop_.creator, refund);
    }

    // ---------------------------------------------------------------- duels

    /// @notice Lock a USDC stake behind a public price condition.
    /// @param stakeUsdc 6-decimal stake, e.g. 10e6 for a $10 challenge.
    function createDuel(
        bytes32 assetHash,
        int256 targetPrice,
        bool above,
        uint64 expiresAt,
        address feed,
        uint256 stakeUsdc
    ) external nonReentrant returns (uint256 id) {
        uint256 stake = _pullStake(msg.sender, stakeUsdc);
        if (expiresAt <= block.timestamp || expiresAt > block.timestamp + MAX_WINDOW) revert BadWindow();
        if (feed == address(0) && address(defaultPriceFeed) == address(0)) revert NotFound();

        id = ++duelCount;
        _duels[id] = Duel({
            challenger: msg.sender,
            opponent: address(0),
            stake: stakeUsdc,
            challengerStake: stake,
            opponentStake: 0,
            assetHash: assetHash,
            targetPrice: targetPrice,
            acceptDeadline: uint64(block.timestamp + 30 minutes),
            expiresAt: expiresAt,
            feed: feed,
            above: above,
            matched: false,
            settled: false,
            refunded: false
        });

        emit DuelCreated(id, msg.sender, stakeUsdc, expiresAt);
    }

    /// @notice Match the challenger's stake. Escrow holds both sides.
    function acceptDuel(uint256 id) external nonReentrant {
        Duel storage duel_ = _duels[id];
        if (duel_.challenger == address(0)) revert NotFound();
        if (duel_.matched) revert DuplicateAccept();
        if (duel_.refunded) revert NotOpen();
        if (block.timestamp >= duel_.acceptDeadline) revert Expired();

        duel_.opponent = msg.sender;
        duel_.opponentStake = _pullStake(msg.sender, duel_.stake);
        duel_.matched = true;

        emit DuelAccepted(id, msg.sender);
    }

    /// @notice Settle a matched duel from the decentralized price feed.
    function settleDuel(uint256 id) external nonReentrant {
        Duel storage duel_ = _duels[id];
        if (!duel_.matched) revert NotOpen();
        if (duel_.settled) revert AlreadySettled();
        if (block.timestamp < duel_.expiresAt) revert NotOpen();

        duel_.settled = true;

        address feedAddress = duel_.feed == address(0) ? address(defaultPriceFeed) : duel_.feed;
        int256 answer = IDropXPriceFeed(feedAddress).latestAnswer();
        uint256 feedDecimals = IDropXPriceFeed(feedAddress).decimals();
        int256 normalized = _toEightDecimals(answer, feedDecimals);

        bool conditionMet = duel_.above ? normalized > duel_.targetPrice : normalized < duel_.targetPrice;
        address winner = conditionMet ? duel_.challenger : duel_.opponent;
        uint256 pot = duel_.challengerStake + duel_.opponentStake;

        if (normalized == duel_.targetPrice) {
            usdc.safeTransfer(duel_.challenger, duel_.challengerStake);
            usdc.safeTransfer(duel_.opponent, duel_.opponentStake);
            emit DuelSettled(id, address(0), 0);
            return;
        }

        usdc.safeTransfer(winner, pot);
        uint256 payout = pot;
        emit DuelSettled(id, winner, payout);
    }

    /// @notice Unaccepted challenges auto-refund the challenger after the window.
    function refundUnacceptedDuel(uint256 id) external nonReentrant {
        Duel storage duel_ = _duels[id];
        if (duel_.challenger == address(0)) revert NotFound();
        if (duel_.matched || duel_.settled || duel_.refunded) revert NotOpen();
        if (block.timestamp < duel_.acceptDeadline) revert NotOpen();

        duel_.refunded = true;
        usdc.safeTransfer(duel_.challenger, duel_.challengerStake);

        emit DuelRefunded(id, duel_.challenger, duel_.challengerStake);
    }

    // ---------------------------------------------------------------- admin

    function setDefaultPriceFeed(address feed) external onlyOwner {
        defaultPriceFeed = IDropXPriceFeed(feed);
        emit PriceFeedUpdated(feed);
    }

    /// @notice Rescue unrelated tokens. Drop and duel escrow are never sweepable.
    function rescueToken(address token, address to) external onlyOwner {
        require(token != address(usdc), "usdc is escrow");
        IERC20(token).safeTransfer(to, IERC20(token).balanceOf(address(this)));
    }

    // ---------------------------------------------------------------- views

    function getDrop(uint256 id) external view returns (Drop memory) {
        return _drops[id];
    }

    function getDuel(uint256 id) external view returns (Duel memory) {
        return _duels[id];
    }

    function isHolder(address account) public view returns (bool) {
        return dropxToken.balanceOf(account) >= HOLDER_THRESHOLD;
    }

    function quoteFee(address account, uint256 amount) external view returns (uint256) {
        return (amount * _feeBps(account)) / BPS;
    }

    // ---------------------------------------------------------------- internal

    function _feeBps(address account) internal view returns (uint256) {
        return isHolder(account) ? HOLDER_FEE_BPS : PROTOCOL_FEE_BPS;
    }

    function _routeErc20Fee(IERC20 erc, address payer, uint256 fee) internal {
        if (fee == 0) return;
        erc.safeTransferFrom(payer, address(this), fee);
        progressiveJackpotUsdc += fee;
        emit ProtocolFee(address(erc), fee);
    }

    function _pullStake(address payer, uint256 gross) internal returns (uint256 stake) {
        if (gross == 0) revert ZeroAmount();
        uint256 fee = (gross * _feeBps(payer)) / BPS;
        stake = gross - fee;
        if (stake == 0) revert ZeroAmount();
        usdc.safeTransferFrom(payer, address(this), stake);
        _routeErc20Fee(usdc, payer, fee);
    }

    /// @dev 1-in-500 base odds, doubled for Holder Pro wallets.
    function _goldenLink(address claimant, uint256 pool) internal returns (uint256 bonus) {
        if (pool == 0) return 0;
        uint256 odds = isHolder(claimant) ? GOLDEN_LINK_ODDS / 2 : GOLDEN_LINK_ODDS;
        uint256 roll = uint256(
            keccak256(abi.encodePacked(block.prevrandao, block.timestamp, claimant, ++_nonce))
        ) % odds;
        if (roll == 0) {
            goldenLinkPayouts += 1;
            return pool;
        }
        return 0;
    }

    function _toEightDecimals(int256 value, uint256 decimals_) internal pure returns (int256) {
        if (decimals_ == 8) return value;
        if (decimals_ > 8) return value / int256(10 ** (decimals_ - 8));
        return value * int256(10 ** (8 - decimals_));
    }

    function _sendEth(address to, uint256 amount) internal {
        (bool ok, ) = payable(to).call{value: amount}("");
        require(ok, "eth transfer failed");
    }
}
