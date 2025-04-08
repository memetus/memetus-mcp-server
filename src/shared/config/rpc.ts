import { ENV } from "../env";

export const RPC_ENDPOINT = {
  Mainnet: `https://mainnet.helius-rpc.com/?api-key=${ENV.HELIUS_API_KEY}`,
  Devnet: "https://api.devnet.solana.com",
};
