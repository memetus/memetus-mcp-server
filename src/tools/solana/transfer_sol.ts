import {
  Connection,
  Keypair,
  LAMPORTS_PER_SOL,
  PublicKey,
  SystemProgram,
  Transaction,
} from "@solana/web3.js";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { NetworkSchema } from "src/shared/types/chain";
import { z } from "zod";
import bs58 from "bs58";
import { ENV } from "src/shared/env";

const SolanaTransferSolToolParams = z.object({
  to: z.string(),
  amount: z.number(),
  network: NetworkSchema,
});

export type SolanaTransferSolToolParamsType = z.infer<
  typeof SolanaTransferSolToolParams
>;

export const SolanaTransferSolTool = {
  name: "SOLANA_TRANSFER_SOL",
  description: "Transfer SOL to a specified given address",
  parameters: {
    to: z.string(),
    amount: z.number(),
    network: NetworkSchema,
  },
  execute: async ({ to, amount, network }: SolanaTransferSolToolParamsType) => {
    try {
      const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
      const connection = new Connection(RPC_ENDPOINT[network]);
      const keypair = Keypair.fromSecretKey(secretKey);

      const transaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey: keypair.publicKey,
          toPubkey: new PublicKey(to),
          lamports: amount * LAMPORTS_PER_SOL,
        })
      );

      const txId = await connection.sendTransaction(transaction, [keypair], {
        maxRetries: 3,
      });

      return txId;
    } catch (error: any) {
      return error.message;
    }
  },
};
