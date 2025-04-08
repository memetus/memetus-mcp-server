import { NetworkSchema } from "src/shared/types/chain";
import { z } from "zod";
import bs58 from "bs58";
import { ENV } from "src/shared/env";
import { Connection, Keypair } from "@solana/web3.js";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import {
  createCollection,
  mplCore,
  ruleSet,
} from "@metaplex-foundation/mpl-core";
import {
  generateSigner,
  keypairIdentity,
  publicKey,
} from "@metaplex-foundation/umi";
import {
  fromWeb3JsKeypair,
  toWeb3JsPublicKey,
} from "@metaplex-foundation/umi-web3js-adapters";

const MetaplexDeployCollectionToolParams = z.object({
  name: z.string(),
  uri: z.string(),
  royaltyBasisPoints: z.number().optional(),
  network: NetworkSchema,
});

export type MetaplexDeployCollectionToolParamsType = z.infer<
  typeof MetaplexDeployCollectionToolParams
>;

export const MetaplexDeployCollectionTool = {
  name: "METAPLEX_DEPLOY_COLLECTION",
  description:
    "Deploy a new collection using Metaplex with specified collection parameters",
  parameters: {
    name: z.string(),
    symbol: z.string(),
    uri: z.string(),
    royaltyBasisPoints: z.number().optional(),
    network: NetworkSchema,
  },
  execute: async ({
    name,
    uri,
    royaltyBasisPoints,
    network,
  }: MetaplexDeployCollectionToolParamsType) => {
    try {
      const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
      const connection = new Connection(RPC_ENDPOINT[network]);
      const keypair = Keypair.fromSecretKey(secretKey);

      const umi = createUmi(connection).use(mplCore());
      umi.use(keypairIdentity(fromWeb3JsKeypair(keypair)));

      const signer = generateSigner(umi);

      const creators = [
        {
          address: publicKey(keypair.publicKey),
          percentage: 100,
        },
      ];
      const tx = await createCollection(umi, {
        collection: signer,
        name,
        uri,
        plugins: [
          {
            type: "Royalties",
            basisPoints: royaltyBasisPoints || 500,
            creators,
            ruleSet: ruleSet("None"),
          },
        ],
      }).sendAndConfirm(umi);

      return {
        collection: toWeb3JsPublicKey(signer.publicKey).toBase58(),
        txId: tx.signature,
      };
    } catch (error: any) {
      return error.message;
    }
  },
};
