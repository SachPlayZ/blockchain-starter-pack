"use client";

import { useState } from "react";
import {
  useAccount,
  useReadContract,
  useSwitchChain,
  useWaitForTransactionReceipt,
  useWriteContract,
} from "wagmi";

import { contractAddress, contractChain, messageBoardAbi } from "@/lib/contract";

const shorten = (a?: string) => (a ? `${a.slice(0, 6)}…${a.slice(-4)}` : "—");

export function MessageBoard() {
  if (!contractAddress) return <NotDeployed />;
  return <Board address={contractAddress} />;
}

function Board({ address }: { address: `0x${string}` }) {
  const { isConnected, chainId } = useAccount();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const [draft, setDraft] = useState("");

  // ---- READ: free, no wallet needed -------------------------------------------
  const common = { address, abi: messageBoardAbi, chainId: contractChain.id } as const;
  const message = useReadContract({ ...common, functionName: "message" });
  const lastSender = useReadContract({ ...common, functionName: "lastSender" });
  const totalUpdates = useReadContract({ ...common, functionName: "totalUpdates" });

  // ---- WRITE: sends a transaction, wallet must sign + pay gas -----------------
  const { writeContract, data: txHash, isPending, error, reset } = useWriteContract();
  const receipt = useWaitForTransactionReceipt({ hash: txHash, chainId: contractChain.id });

  // Refresh the on-chain values once the transaction is mined.
  const [refreshedFor, setRefreshedFor] = useState<string>();
  if (receipt.isSuccess && txHash && refreshedFor !== txHash) {
    setRefreshedFor(txHash);
    message.refetch();
    lastSender.refetch();
    totalUpdates.refetch();
  }

  const wrongChain = isConnected && chainId !== contractChain.id;
  const busy = isPending || receipt.isLoading;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.trim()) return;
    reset();
    writeContract(
      { ...common, functionName: "setMessage", args: [draft.trim()] },
      { onSuccess: () => setDraft("") },
    );
  }

  const explorer = contractChain.blockExplorers?.default.url;

  return (
    <div className="w-full max-w-xl space-y-6">
      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <p className="text-xs uppercase tracking-widest text-white/50">Current message</p>
        <p className="mt-2 break-words text-2xl font-semibold">
          {message.isLoading ? "Loading…" : message.isError ? "⚠️ Could not read contract" : message.data}
        </p>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm text-white/60">
          <dt>Last sender</dt>
          <dd className="text-right font-mono">{shorten(lastSender.data)}</dd>
          <dt>Total updates</dt>
          <dd className="text-right font-mono">{totalUpdates.data?.toString() ?? "—"}</dd>
          <dt>Contract</dt>
          <dd className="text-right font-mono">
            {explorer ? (
              <a className="underline" href={`${explorer}/address/${address}`} target="_blank" rel="noreferrer">
                {shorten(address)}
              </a>
            ) : (
              shorten(address)
            )}
          </dd>
          <dt>Network</dt>
          <dd className="text-right">{contractChain.name}</dd>
        </dl>
      </section>

      <section className="rounded-2xl border border-white/10 bg-white/5 p-6">
        <p className="text-xs uppercase tracking-widest text-white/50">Write a new message</p>
        {!isConnected ? (
          <p className="mt-3 text-white/60">Connect your wallet (top right) to post a message.</p>
        ) : wrongChain ? (
          <button
            onClick={() => switchChain({ chainId: contractChain.id })}
            disabled={isSwitching}
            className="mt-3 w-full rounded-xl bg-amber-500 px-4 py-3 font-medium text-black disabled:opacity-50"
          >
            {isSwitching ? "Switching…" : `Switch to ${contractChain.name}`}
          </button>
        ) : (
          <form onSubmit={submit} className="mt-3 flex gap-2">
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="gm, world"
              className="flex-1 rounded-xl border border-white/10 bg-black/40 px-4 py-3 outline-none focus:border-white/30"
            />
            <button
              type="submit"
              disabled={busy || !draft.trim()}
              className="rounded-xl bg-white px-5 py-3 font-medium text-black disabled:opacity-40"
            >
              {isPending ? "Confirm in wallet…" : receipt.isLoading ? "Mining…" : "Post"}
            </button>
          </form>
        )}

        {receipt.isSuccess && <p className="mt-3 text-sm text-emerald-400">✅ Message saved on-chain!</p>}
        {error && (
          <p className="mt-3 break-words text-sm text-red-400">
            {(error as { shortMessage?: string }).shortMessage ?? error.message}
          </p>
        )}
        {txHash && explorer && (
          <a className="mt-2 block text-sm text-white/50 underline" href={`${explorer}/tx/${txHash}`} target="_blank" rel="noreferrer">
            View transaction
          </a>
        )}
      </section>
    </div>
  );
}

function NotDeployed() {
  return (
    <div className="w-full max-w-xl rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6">
      <p className="font-semibold text-amber-300">No contract address yet</p>
      <ol className="mt-3 list-decimal space-y-1 pl-5 text-sm text-white/70">
        <li>
          Put your private key in <code>hardhat/.env</code>
        </li>
        <li>
          Run <code>npm run deploy</code> from the repo root
        </li>
        <li>Refresh this page — the address is filled in automatically.</li>
      </ol>
    </div>
  );
}
