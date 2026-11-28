import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { network } from "hardhat";

describe("MessageBoard", async function () {
  const { viem } = await network.create();
  const [deployer, alice] = await viem.getWalletClients();

  it("stores the initial message", async function () {
    const board = await viem.deployContract("MessageBoard", ["Hello, Web3!"]);
    assert.equal(await board.read.message(), "Hello, Web3!");
    assert.equal(await board.read.totalUpdates(), 0n);
  });

  it("lets anyone update the message and emits an event", async function () {
    const board = await viem.deployContract("MessageBoard", ["Hello, Web3!"]);

    await viem.assertions.emitWithArgs(
      board.write.setMessage(["gm"], { account: alice.account }),
      board,
      "MessageChanged",
      [alice.account.address, "gm"],
    );

    assert.equal(await board.read.message(), "gm");
    assert.equal((await board.read.lastSender()).toLowerCase(), alice.account.address);
    assert.equal(await board.read.totalUpdates(), 1n);
    assert.notEqual(deployer.account.address, alice.account.address);
  });

  it("rejects empty messages", async function () {
    const board = await viem.deployContract("MessageBoard", ["Hello, Web3!"]);
    await viem.assertions.revertWith(board.write.setMessage([""]), "Message cannot be empty");
  });
});
