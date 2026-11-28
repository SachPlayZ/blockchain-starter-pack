import { baseSepolia, hardhat, sepolia } from "wagmi/chains";
import { isAddress } from "viem";

export { messageBoardAbi } from "@/contracts/MessageBoard";

// Filled automatically by `npm run deploy` (see hardhat/scripts/deploy.ts).
const address = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS ?? "";
const chainId = Number(process.env.NEXT_PUBLIC_CHAIN_ID || sepolia.id);

export const contractAddress = isAddress(address) ? address : undefined;
export const contractChain = [sepolia, baseSepolia, hardhat].find((c) => c.id === chainId) ?? sepolia;
