import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import {
  coinbaseWallet,
  injectedWallet,
  metaMaskWallet,
  rainbowWallet,
  walletConnectWallet,
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http } from "wagmi";
import { baseSepolia, hardhat, sepolia } from "wagmi/chains";

const projectId = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID ?? "";

// Without a WalletConnect project id we only offer browser-extension wallets
// (MetaMask, Rabby, ...). Add an id in frontend/.env.local to unlock mobile wallets.
const connectors = connectorsForWallets(
  projectId
    ? [{ groupName: "Popular", wallets: [metaMaskWallet, rainbowWallet, coinbaseWallet, walletConnectWallet] }]
    : [{ groupName: "Browser wallet", wallets: [injectedWallet] }],
  { appName: "Blockchain Starter Pack", projectId: projectId || "none" },
);

export const config = createConfig({
  connectors,
  chains: [sepolia, baseSepolia, hardhat],
  transports: {
    [sepolia.id]: http("https://ethereum-sepolia-rpc.publicnode.com"),
    [baseSepolia.id]: http("https://base-sepolia-rpc.publicnode.com"),
    [hardhat.id]: http("http://127.0.0.1:8545"),
  },
  ssr: true,
});
