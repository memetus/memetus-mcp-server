import { Connection, Keypair, PublicKey, Transaction } from "@solana/web3.js";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { NetworkSchema } from "src/shared/types/chain";
import { z } from "zod";
import bs58 from "bs58";
import { ENV } from "src/shared/env";
import {
  createAssociatedTokenAccountInstruction,
  createTransferInstruction,
  getAccount,
  getAssociatedTokenAddress,
  getMint,
} from "@solana/spl-token";

const SolanaTransferTokenToolParams = z.object({
  to: z.string(),
  amount: z.number(),
  mint: z.string(),
  network: NetworkSchema,
});

export type SolanaTransferTokenToolParamsType = z.infer<
  typeof SolanaTransferTokenToolParams
>;

export const SolanaTransferTokenTool = {
  name: "SOLANA_TRANSFER_TOKEN",
  description: "Transfer token to a specified given address",
  parameters: {
    to: z.string(),
    amount: z.number(),
    mint: z.string(),
    network: NetworkSchema,
  },
  execute: async ({
    to,
    amount,
    mint,
    network,
  }: SolanaTransferTokenToolParamsType) => {
    try {
      const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
      const connection = new Connection(RPC_ENDPOINT[network]);
      const keypair = Keypair.fromSecretKey(secretKey);

      const transaction = new Transaction();

      const fromAta = await getAssociatedTokenAddress(
        new PublicKey(mint),
        keypair.publicKey
      );

      const toAta = await getAssociatedTokenAddress(
        new PublicKey(mint),
        new PublicKey(to)
      );

      try {
        await getAccount(connection, toAta);
      } catch {
        // Error is thrown if the tokenAccount doesn't exist
        transaction.add(
          createAssociatedTokenAccountInstruction(
            keypair.publicKey,
            toAta,
            new PublicKey(to),
            new PublicKey(mint)
          )
        );
      }

      const mintInfo = await getMint(connection, new PublicKey(mint));
      const adjustedAmount = amount * Math.pow(10, mintInfo.decimals);

      transaction.add(
        createTransferInstruction(
          fromAta,
          toAta,
          keypair.publicKey,
          adjustedAmount
        )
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
