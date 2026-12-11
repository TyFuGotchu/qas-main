// SPDX-License-Identifier: MIT
pragma solidity =0.8.24 ^0.8.20;

// lib/openzeppelin-contracts/contracts/utils/Context.sol

// OpenZeppelin Contracts (last updated v5.0.1) (utils/Context.sol)

/**
 * @dev Provides information about the current execution context, including the
 * sender of the transaction and its data. While these are generally available
 * via msg.sender and msg.data, they should not be accessed in such a direct
 * manner, since when dealing with meta-transactions the account sending and
 * paying for execution may not be the actual sender (as far as an application
 * is concerned).
 *
 * This contract is only required for intermediate, library-like contracts.
 */
abstract contract Context {
    function _msgSender() internal view virtual returns (address) {
        return msg.sender;
    }

    function _msgData() internal view virtual returns (bytes calldata) {
        return msg.data;
    }

    function _contextSuffixLength() internal view virtual returns (uint256) {
        return 0;
    }
}

// lib/openzeppelin-contracts/contracts/access/Ownable.sol

// OpenZeppelin Contracts (last updated v5.0.0) (access/Ownable.sol)

/**
 * @dev Contract module which provides a basic access control mechanism, where
 * there is an account (an owner) that can be granted exclusive access to
 * specific functions.
 *
 * The initial owner is set to the address provided by the deployer. This can
 * later be changed with {transferOwnership}.
 *
 * This module is used through inheritance. It will make available the modifier
 * `onlyOwner`, which can be applied to your functions to restrict their use to
 * the owner.
 */
abstract contract Ownable is Context {
    address private _owner;

    /**
     * @dev The caller account is not authorized to perform an operation.
     */
    error OwnableUnauthorizedAccount(address account);

    /**
     * @dev The owner is not a valid owner account. (eg. `address(0)`)
     */
    error OwnableInvalidOwner(address owner);

    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);

    /**
     * @dev Initializes the contract setting the address provided by the deployer as the initial owner.
     */
    constructor(address initialOwner) {
        if (initialOwner == address(0)) {
            revert OwnableInvalidOwner(address(0));
        }
        _transferOwnership(initialOwner);
    }

    /**
     * @dev Throws if called by any account other than the owner.
     */
    modifier onlyOwner() {
        _checkOwner();
        _;
    }

    /**
     * @dev Returns the address of the current owner.
     */
    function owner() public view virtual returns (address) {
        return _owner;
    }

    /**
     * @dev Throws if the sender is not the owner.
     */
    function _checkOwner() internal view virtual {
        if (owner() != _msgSender()) {
            revert OwnableUnauthorizedAccount(_msgSender());
        }
    }

    /**
     * @dev Leaves the contract without owner. It will not be possible to call
     * `onlyOwner` functions. Can only be called by the current owner.
     *
     * NOTE: Renouncing ownership will leave the contract without an owner,
     * thereby disabling any functionality that is only available to the owner.
     */
    function renounceOwnership() public virtual onlyOwner {
        _transferOwnership(address(0));
    }

    /**
     * @dev Transfers ownership of the contract to a new account (`newOwner`).
     * Can only be called by the current owner.
     */
    function transferOwnership(address newOwner) public virtual onlyOwner {
        if (newOwner == address(0)) {
            revert OwnableInvalidOwner(address(0));
        }
        _transferOwnership(newOwner);
    }

    /**
     * @dev Transfers ownership of the contract to a new account (`newOwner`).
     * Internal function without access restriction.
     */
    function _transferOwnership(address newOwner) internal virtual {
        address oldOwner = _owner;
        _owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }
}

// lib/openzeppelin-contracts/contracts/access/Ownable2Step.sol

// OpenZeppelin Contracts (last updated v5.0.0) (access/Ownable2Step.sol)

/**
 * @dev Contract module which provides access control mechanism, where
 * there is an account (an owner) that can be granted exclusive access to
 * specific functions.
 *
 * The initial owner is specified at deployment time in the constructor for `Ownable`. This
 * can later be changed with {transferOwnership} and {acceptOwnership}.
 *
 * This module is used through inheritance. It will make available all functions
 * from parent (Ownable).
 */
abstract contract Ownable2Step is Ownable {
    address private _pendingOwner;

    event OwnershipTransferStarted(address indexed previousOwner, address indexed newOwner);

    /**
     * @dev Returns the address of the pending owner.
     */
    function pendingOwner() public view virtual returns (address) {
        return _pendingOwner;
    }

    /**
     * @dev Starts the ownership transfer of the contract to a new account. Replaces the pending transfer if there is one.
     * Can only be called by the current owner.
     */
    function transferOwnership(address newOwner) public virtual override onlyOwner {
        _pendingOwner = newOwner;
        emit OwnershipTransferStarted(owner(), newOwner);
    }

    /**
     * @dev Transfers ownership of the contract to a new account (`newOwner`) and deletes any pending owner.
     * Internal function without access restriction.
     */
    function _transferOwnership(address newOwner) internal virtual override {
        delete _pendingOwner;
        super._transferOwnership(newOwner);
    }

    /**
     * @dev The new owner accepts the ownership transfer.
     */
    function acceptOwnership() public virtual {
        address sender = _msgSender();
        if (pendingOwner() != sender) {
            revert OwnableUnauthorizedAccount(sender);
        }
        _transferOwnership(sender);
    }
}

// src/QuicksilverValidationRegistry.sol

/// @notice Minimal ERC-721 owner lookup used to require that an agent id exists.
interface IIdentityRegistry {
    function ownerOf(uint256 agentId) external view returns (address);
}

/// @title QuicksilverValidationRegistry
/// @notice On-chain scoreboard for Valid8. It mirrors the ERC-8004 ValidationResponse
/// event shape so indexers can read it. It is not the official Validation Registry.
/// The contract holds no ETH and no tokens.
contract QuicksilverValidationRegistry is Ownable2Step {
    error NotValidator();
    error ScoreOutOfRange();
    error UnknownAgent();
    error BatchLengthMismatch();
    error BatchTooLarge();
    error EthNotAccepted();

    event ValidatorSet(address indexed validator, bool allowed);

    event ValidationResponse(
        address indexed validatorAddress,
        uint256 indexed agentId,
        bytes32 indexed requestHash,
        uint8 response,
        string responseURI,
        bytes32 responseHash,
        string tag
    );

    event FoundingValidated(uint256 indexed agentId, uint40 timestamp);

    struct Latest {
        uint8 score;
        uint40 timestamp;
        uint32 count;
        bytes32 responseHash;
    }

    uint256 public constant MAX_BATCH = 50;

    IIdentityRegistry public immutable identityRegistry;

    mapping(address => bool) private _validators;
    mapping(uint256 => Latest) private _latest;
    mapping(uint256 => uint64) private _sum;
    mapping(uint256 => bool) public founding;

    /// @param identityRegistry_ Identity Registry. On Base this is 0x8004A169FB4a3325136EB29fA0ceB6D2e539a432.
    /// @param owner_ Owner of the validator allowlist. Ownership transfer is two-step.
    constructor(address identityRegistry_, address owner_) Ownable(owner_) {
        identityRegistry = IIdentityRegistry(identityRegistry_);
    }

    /// @notice Allow an address to publish scores. Owner only.
    function addValidator(address validator) external onlyOwner {
        _validators[validator] = true;
        emit ValidatorSet(validator, true);
    }

    /// @notice Remove an address from the validator allowlist. Owner only.
    function removeValidator(address validator) external onlyOwner {
        _validators[validator] = false;
        emit ValidatorSet(validator, false);
    }

    /// @notice True when `account` may call recordValidation.
    function isValidator(address account) external view returns (bool) {
        return _validators[account];
    }

    /// @notice Publish one score. `score` is 0 to 100. The agent must exist.
    /// @dev requestHash = keccak256(abi.encode(chainid, this, agentId, count + 1)).
    function recordValidation(
        uint256 agentId,
        uint8 score,
        bytes32 responseHash,
        string calldata responseURI,
        string calldata tag
    ) external onlyValidator {
        _record(agentId, score, responseHash, responseURI, tag);
    }

    /// @notice Publish up to 50 scores. Every array must be the same length.
    function recordBatch(
        uint256[] calldata agentIds,
        uint8[] calldata scores,
        bytes32[] calldata hashes,
        string[] calldata uris,
        string[] calldata tags
    ) external onlyValidator {
        uint256 length = agentIds.length;
        if (length > MAX_BATCH) revert BatchTooLarge();
        if (
            scores.length != length || hashes.length != length || uris.length != length
                || tags.length != length
        ) revert BatchLengthMismatch();
        for (uint256 i = 0; i < length; i++) {
            _record(agentIds[i], scores[i], hashes[i], uris[i], tags[i]);
        }
    }

    /// @notice Latest score written for an agent. Zeroed when nothing has been written.
    function getLatest(uint256 agentId)
        external
        view
        returns (uint8 score, uint40 timestamp, uint32 count, bytes32 responseHash)
    {
        Latest memory latest = _latest[agentId];
        return (latest.score, latest.timestamp, latest.count, latest.responseHash);
    }

    /// @notice Lifetime count and integer average. Matches the ERC-8004 summary shape.
    function getSummary(uint256 agentId) external view returns (uint64 count, uint8 averageResponse) {
        uint64 seen = _latest[agentId].count;
        if (seen == 0) return (0, 0);
        return (seen, uint8(_sum[agentId] / seen));
    }

    /// @notice Mark an agent as a founding validation. A second call does not emit again.
    function markFounding(uint256 agentId) external onlyValidator {
        _requireAgent(agentId);
        if (founding[agentId]) return;
        founding[agentId] = true;
        emit FoundingValidated(agentId, uint40(block.timestamp));
    }

    /// @dev Rejects plain ETH transfers.
    receive() external payable {
        revert EthNotAccepted();
    }

    /// @dev Rejects unknown calldata, including calldata sent with ETH.
    fallback() external payable {
        revert EthNotAccepted();
    }

    modifier onlyValidator() {
        if (!_validators[msg.sender]) revert NotValidator();
        _;
    }

    function _record(
        uint256 agentId,
        uint8 score,
        bytes32 responseHash,
        string calldata responseURI,
        string calldata tag
    ) internal {
        if (score > 100) revert ScoreOutOfRange();
        _requireAgent(agentId);
        Latest memory previous = _latest[agentId];
        uint32 nextCount = previous.count + 1;
        bytes32 requestHash = keccak256(abi.encode(block.chainid, address(this), agentId, nextCount));
        _latest[agentId] = Latest({
            score: score,
            timestamp: uint40(block.timestamp),
            count: nextCount,
            responseHash: responseHash
        });
        _sum[agentId] += score;
        emit ValidationResponse(msg.sender, agentId, requestHash, score, responseURI, responseHash, tag);
    }

    function _requireAgent(uint256 agentId) internal view {
        try identityRegistry.ownerOf(agentId) returns (address) {}
        catch {
            revert UnknownAgent();
        }
    }
}
