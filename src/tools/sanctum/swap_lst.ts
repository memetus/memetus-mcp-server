import {
  Connection,
  Keypair,
  TransactionInstruction,
  TransactionMessage,
  VersionedTransaction,
} from "@solana/web3.js";
import axios from "axios";
import { SANCTUM_TRADE_API_URI } from "src/shared/constant";
import { z } from "zod";
import bs58 from "bs58";
import { ENV } from "src/shared/env";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { NetworkSchema } from "src/shared/types/chain";

const SanctumSwapLstToolParams = z.object({
  input: z.string(),
  amount: z.string(),
  quotedAmount: z.string(),
  priorityFee: z.number(),
  outputLstMint: z.string(),
  network: NetworkSchema,
});

export type SanctumSwapLstToolParamsType = z.infer<
  typeof SanctumSwapLstToolParams
>;

export const SanctumSwapLstTool = {
  name: "SANCTUM_SWAP_LST",
  description:
    "Swap LST tokens in Sanctum infinite pool with specified token parameters",
  parameters: {
    input: z.string(),
    amount: z.string(),
    quotedAmount: z.string(),
    priorityFee: z.number(),
    outputLstMint: z.string(),
    network: NetworkSchema,
  },
  execute: async ({
    input,
    amount,
    quotedAmount,
    priorityFee,
    outputLstMint,
    network,
  }: SanctumSwapLstToolParamsType) => {
    try {
      if (network === "Mainnet") {
        const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
        const connection = new Connection(RPC_ENDPOINT[network]);
        const keypair = Keypair.fromSecretKey(secretKey);

        const client = axios.create({
          baseURL: SANCTUM_TRADE_API_URI,
        });

        const response = await client.post("/v1/swap", {
          amount,
          dstLstAcc: null,
          input,
          mode: "ExactIn",
          priorityFee: {
            Auto: {
              max_unit_price_micro_lamports: priorityFee,
              unit_limit: 300000,
            },
          },
          outputLstMint,
          quotedAmount,
          signer: keypair.publicKey.toBase58(),
          srcLstAcc: null,
        });

        const txBuffer = Buffer.from(response.data.tx, "base64");
        const { blockhash } = await connection.getLatestBlockhash();

        const tx = VersionedTransaction.deserialize(txBuffer);

        const messages = tx.message;

        const instructions = messages.compiledInstructions.map((ix) => {
          return new TransactionInstruction({
            programId: messages.staticAccountKeys[ix.programIdIndex],
            keys: ix.accountKeyIndexes.map((i) => ({
              pubkey: messages.staticAccountKeys[i],
              isSigner: messages.isAccountSigner(i),
              isWritable: messages.isAccountWritable(i),
            })),
            data: Buffer.from(ix.data as any, "base64"),
          });
        });

        const newMessage = new TransactionMessage({
          payerKey: keypair.publicKey,
          recentBlockhash: blockhash,
          instructions,
        }).compileToV0Message();

        const newTx = new VersionedTransaction(newMessage);

        newTx.sign([keypair]);

        const txId = await connection.sendTransaction(newTx, {
          maxRetries: 3,
        });

        return txId;
      }
      throw new Error(`Sanctum swap LST is not supported on ${network}`);
    } catch (error: any) {
      return error.message;
    }
  },
};
