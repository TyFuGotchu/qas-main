// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

import {Script, console2} from "forge-std/Script.sol";
import {QuicksilverValidationRegistry} from "../src/QuicksilverValidationRegistry.sol";

/// @notice Deploy QuicksilverValidationRegistry and allow VALIDATOR.
/// The broadcast key must be OWNER. This script reads no private key from source.
contract Deploy is Script {
    function run() external returns (QuicksilverValidationRegistry registry) {
        address identity = vm.envAddress("IDENTITY_REGISTRY");
        address owner = vm.envAddress("OWNER");
        address validator = vm.envAddress("VALIDATOR");
        vm.startBroadcast();
        registry = new QuicksilverValidationRegistry(identity, owner);
        registry.addValidator(validator);
        vm.stopBroadcast();
        console2.log("COMPANION_ADDRESS", address(registry));
    }
}
