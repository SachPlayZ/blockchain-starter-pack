// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

/// @title MessageBoard
/// @notice A tiny contract that stores one public message.
///         Anyone can read it for free. Anyone can change it by sending a transaction.
contract MessageBoard {
    // ---------------------------------------------------------------------
    // State: data stored permanently on the blockchain.
    // `public` makes Solidity auto-generate a free "getter" function for each.
    // ---------------------------------------------------------------------

    /// The current message on the board.
    string public message;

    /// The wallet address that wrote the current message.
    address public lastSender;

    /// How many times the message has been changed.
    uint256 public totalUpdates;

    // ---------------------------------------------------------------------
    // Events: logs that apps (like our Next.js UI) can listen to.
    // ---------------------------------------------------------------------

    event MessageChanged(address indexed sender, string newMessage);

    // ---------------------------------------------------------------------
    // Constructor: runs exactly once, when the contract is deployed.
    // ---------------------------------------------------------------------

    constructor(string memory initialMessage) {
        message = initialMessage;
        lastSender = msg.sender; // msg.sender = whoever called / deployed
    }

    // ---------------------------------------------------------------------
    // Functions
    // ---------------------------------------------------------------------

    /// @notice Replace the message. Costs gas because it changes state.
    function setMessage(string calldata newMessage) external {
        require(bytes(newMessage).length > 0, "Message cannot be empty");

        message = newMessage;
        lastSender = msg.sender;
        totalUpdates += 1;

        emit MessageChanged(msg.sender, newMessage);
    }
}
