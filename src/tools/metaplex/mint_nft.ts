import { NetworkSchema } from "src/shared/types/chain";
import { z } from "zod";
import bs58 from "bs58";
import { ENV } from "src/shared/env";
import { Connection, Keypair, PublicKey } from "@solana/web3.js";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
  fetchCollection,
  mplCore,
  create,
} from "@metaplex-foundation/mpl-core";
import { generateSigner, publicKey } from "@metaplex-foundation/umi";
import { toWeb3JsPublicKey } from "@metaplex-foundation/umi-web3js-adapters";

const MetaplexMintNftToolParams = z.object({
  collectionMint: z.string(),
  name: z.string(),
  uri: z.string(),
  recipient: z.string().optional(),
  network: NetworkSchema,
});

export type MetaplexMintNftToolParamsType = z.infer<
  typeof MetaplexMintNftToolParams
>;

export const MetaplexMintNftTool = {
  name: "METAPLEX_MINT_NFT",
  description:
    "Mint a new NFT in a collection on Solana blockchain with specified given parameters.",
  parameters: {
    collection: z.string(),
    name: z.string(),
    uri: z.string(),
    recipient: z.string().optional(),
    network: NetworkSchema,
  },
  execute: async ({
    collectionMint,
    name,
    uri,
    recipient,
    network,
  }: MetaplexMintNftToolParamsType) => {
    try {
      const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
      const connection = new Connection(RPC_ENDPOINT[network]);
      const keypair = Keypair.fromSecretKey(secretKey);

      const umi = createUmi(connection).use(mplCore());

      const collection = await fetchCollection(umi, publicKey(collectionMint));

      const signer = generateSigner(umi);

      const tx = await create(umi, {
        asset: signer,
        collection: collection,
        name,
        uri,
        owner: publicKey(recipient ?? keypair.publicKey.toBase58()),
      }).sendAndConfirm(umi);

      return {
        mint: toWeb3JsPublicKey(signer.publicKey).toBase58(),
        txId: tx.signature,
      };
    } catch (error: any) {
      return error.message;
    }
  },
};
