import { ConnectButton } from "@rainbow-me/rainbowkit";

import { AddBaseSepoliaButton } from "@/components/AddBaseSepoliaButton";
import { MessageBoard } from "@/components/MessageBoard";

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between px-6 py-4">
        <span className="font-semibold">⛓️ Blockchain Starter Pack</span>
        <ConnectButton />
      </header>

      <main className="flex flex-1 flex-col items-center px-4 py-12">
        <h1 className="mb-2 text-center text-4xl font-bold">MessageBoard</h1>
        <p className="mb-10 max-w-md text-center text-white/60">
          A message stored on the blockchain. Reading is free; changing it is a transaction you sign with your wallet.
        </p>
        <MessageBoard />
        <div className="mt-8">
          <AddBaseSepoliaButton />
        </div>
      </main>
    </div>
  );
}
