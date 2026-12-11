// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Test} from "forge-std/Test.sol";
import {QuicksilverValidationRegistry} from "../src/QuicksilverValidationRegistry.sol";

contract MockIdentity {
    mapping(uint256 => address) public owners;

    function setOwner(uint256 agentId, address owner) external {
        owners[agentId] = owner;
    }

    function ownerOf(uint256 agentId) external view returns (address) {
        address owner = owners[agentId];
        require(owner != address(0), "missing");
        return owner;
    }
}

contract QuicksilverValidationRegistryTest is Test {
    MockIdentity internal identity;
    QuicksilverValidationRegistry internal registry;
    address internal validator = makeAddr("validator");
    address internal stranger = makeAddr("stranger");
    address internal agentOwner = makeAddr("agent");
    address internal nextOwner = makeAddr("next");

    function setUp() public {
        identity = new MockIdentity();
        registry = new QuicksilverValidationRegistry(address(identity), address(this));
        registry.addValidator(validator);
        identity.setOwner(1, agentOwner);
    }

    function _hash(uint256 agentId, uint32 count) internal view returns (bytes32) {
        return keccak256(abi.encode(block.chainid, address(registry), agentId, count));
    }

    function testOnlyValidatorCanWrite() public {
        vm.prank(stranger);
        vm.expectRevert(QuicksilverValidationRegistry.NotValidator.selector);
        registry.recordValidation(1, 80, bytes32("h"), "uri", "v1");
    }

    function testScoreAbove100Reverts() public {
        vm.prank(validator);
        vm.expectRevert(QuicksilverValidationRegistry.ScoreOutOfRange.selector);
        registry.recordValidation(1, 101, bytes32("h"), "uri", "v1");
    }

    function testUnknownAgentReverts() public {
        vm.prank(validator);
        vm.expectRevert(QuicksilverValidationRegistry.UnknownAgent.selector);
        registry.recordValidation(99, 10, bytes32("h"), "uri", "v1");
    }

    function testEventFieldsAndSummary() public {
        bytes32 responseHash = keccak256("evidence");
        bytes32 requestHash = _hash(1, 1);
        vm.expectEmit(true, true, true, true, address(registry));
        emit QuicksilverValidationRegistry.ValidationResponse(
            validator, 1, requestHash, 80, "https://example/evidence.json", responseHash, "rubric-v1"
        );
        vm.prank(validator);
        registry.recordValidation(1, 80, responseHash, "https://example/evidence.json", "rubric-v1");

        (uint8 score, uint40 timestamp, uint32 count, bytes32 stored) = registry.getLatest(1);
        assertEq(score, 80);
        assertEq(timestamp, uint40(block.timestamp));
        assertEq(count, 1);
        assertEq(stored, responseHash);

        vm.prank(validator);
        registry.recordValidation(1, 61, bytes32("h2"), "uri2", "rubric-v1");
        (uint64 seen, uint8 average) = registry.getSummary(1);
        assertEq(seen, 2);
        assertEq(average, 70);
    }

    function testBatchMismatchAndCap() public {
        uint256[] memory ids = new uint256[](2);
        uint8[] memory scores = new uint8[](1);
        bytes32[] memory hashes = new bytes32[](2);
        string[] memory uris = new string[](2);
        string[] memory tags = new string[](2);
        ids[0] = 1;
        ids[1] = 1;
        scores[0] = 10;
        vm.prank(validator);
        vm.expectRevert(QuicksilverValidationRegistry.BatchLengthMismatch.selector);
        registry.recordBatch(ids, scores, hashes, uris, tags);

        uint256[] memory many = new uint256[](51);
        uint8[] memory manyScores = new uint8[](51);
        bytes32[] memory manyHashes = new bytes32[](51);
        string[] memory manyUris = new string[](51);
        string[] memory manyTags = new string[](51);
        vm.prank(validator);
        vm.expectRevert(QuicksilverValidationRegistry.BatchTooLarge.selector);
        registry.recordBatch(many, manyScores, manyHashes, manyUris, manyTags);
    }

    function testFoundingIsIdempotent() public {
        vm.prank(validator);
        vm.expectEmit(true, false, false, true, address(registry));
        emit QuicksilverValidationRegistry.FoundingValidated(1, uint40(block.timestamp));
        registry.markFounding(1);
        assertTrue(registry.founding(1));

        vm.prank(validator);
        registry.markFounding(1);
        assertTrue(registry.founding(1));
    }

    function testOwnerTransferIsTwoStep() public {
        registry.transferOwnership(nextOwner);
        assertEq(registry.owner(), address(this));
        vm.prank(nextOwner);
        registry.acceptOwnership();
        assertEq(registry.owner(), nextOwner);
    }

    function testEthIsRejected() public {
        vm.expectRevert(QuicksilverValidationRegistry.EthNotAccepted.selector);
        (bool ok,) = address(registry).call{value: 1 ether}("");
        ok;
        vm.expectRevert(QuicksilverValidationRegistry.EthNotAccepted.selector);
        (bool ok2,) = address(registry).call{value: 1 ether}(hex"1234");
        ok2;
    }
}
