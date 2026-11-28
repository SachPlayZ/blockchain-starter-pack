"use client";

import { useState } from "react";
import { baseSepolia } from "wagmi/chains";

type Eip1193 = { request: (args: { method: string; params?: unknown[] }) => Promise<unknown> };

/** Adds Base Sepolia to MetaMask (or any injected wallet). No wallet connection needed. */
export function AddBaseSepoliaButton() {
  const [status, setStatus] = useState<string>();

  async function add() {
    const eth = (window as unknown as { ethereum?: Eip1193 }).ethereum;
    if (!eth) return setStatus("No wallet found. Install MetaMask first.");
    try {
      await eth.request({
        method: "wallet_addEthereumChain",
        params: [
          {
            chainId: `0x${baseSepolia.id.toString(16)}`,
            chainName: "Base Sepolia Testnet",
            nativeCurrency: baseSepolia.nativeCurrency,
            rpcUrls: ["https://sepolia.base.org"],
            blockExplorerUrls: [baseSepolia.blockExplorers.default.url],
          },
        ],
      });
      setStatus("✅ Base Sepolia Testnet added");
    } catch (e) {
      setStatus((e as { message?: string }).message ?? "Request rejected");
    }
  }

  return (
    <div className="text-center">
      <button
        type="button"
        onClick={add}
        className="rounded-xl border border-white/15 px-4 py-2 text-sm font-medium hover:bg-white/5"
      >
        🦊 Add Base Sepolia Testnet to MetaMask
      </button>
      {status && <p className="mt-2 text-sm text-white/60">{status}</p>}
    </div>
  );
}
