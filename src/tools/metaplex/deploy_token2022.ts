import { NetworkSchema } from "src/shared/types/chain";
import bs58 from "bs58";
import { z } from "zod";
import { ENV } from "src/shared/env";
import {
  Connection,
  Keypair,
  PublicKey as LegacyPublicKey,
} from "@solana/web3.js";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { createUmi } from "@metaplex-foundation/umi-bundle-defaults";
import { mplCore } from "@metaplex-foundation/mpl-core";
import {
  createSignerFromKeypair,
  generateSigner,
  keypairIdentity,
  none,
  publicKey,
} from "@metaplex-foundation/umi";
import {
  fromWeb3JsKeypair,
  fromWeb3JsPublicKey,
  toWeb3JsPublicKey,
} from "@metaplex-foundation/umi-web3js-adapters";
import {
  createFungible,
  mintV1,
  TokenStandard,
  updateV1,
} from "@metaplex-foundation/mpl-token-metadata";
import { TOKEN_2022_PROGRAM_ID } from "@solana/spl-token";
import type { PublicKey } from "@metaplex-foundation/umi";
import { AuthorityType, setAuthority } from "@metaplex-foundation/mpl-toolbox";

const MetaplexDeployToken2022ToolParams = z.object({
  name: z.string(),
  symbol: z.string(),
  uri: z.string(),
  decimals: z.number(),
  mintAuthority: z.string().optional(),
  freezeAuthority: z.string().optional(),
  updateAuthority: z.string().optional(),
  mutability: z.boolean().optional(),
  initialSupply: z.number().optional(),
  network: NetworkSchema,
});

export type MetaplexDeployToken2022ToolParamsType = z.infer<
  typeof MetaplexDeployToken2022ToolParams
>;

export const MetaplexDeployToken2022Tool = {
  name: "METAPLEX_DEPLOY_TOKEN_2022",
  description:
    "Deploy a new SPL token2022 on the Solana blockchain with specified given parameters",
  parameters: {
    name: z.string(),
    symbol: z.string(),
    uri: z.string(),
    decimals: z.number(),
    mintAuthority: z.string().optional(),
    freezeAuthority: z.string().optional(),
    updateAuthority: z.string().optional(),
    mutability: z.boolean().optional(),
    initialSupply: z.number().optional(),
    network: NetworkSchema,
  },
  execute: async ({
    name,
    symbol,
    uri,
    decimals,
    mintAuthority,
    freezeAuthority,
    updateAuthority,
    mutability,
    initialSupply,
    network,
  }: MetaplexDeployToken2022ToolParamsType) => {
    try {
      const secretKey = bs58.decode(ENV.SOLANA_ACCOUNT_PRIVATE_KEY);
      const connection = new Connection(RPC_ENDPOINT[network]);
      const keypair = Keypair.fromSecretKey(secretKey);

      const SPL_TOKEN_2022_PROGRAM_ID: PublicKey = publicKey(
        TOKEN_2022_PROGRAM_ID.toBase58()
      );

      const umi = createUmi(connection).use(mplCore());
      umi.use(keypairIdentity(fromWeb3JsKeypair(keypair)));

      const mint = generateSigner(umi);

      let builder = createFungible(umi, {
        name,
        uri,
        symbol,
        splTokenProgram: SPL_TOKEN_2022_PROGRAM_ID,
        sellerFeeBasisPoints: {
          basisPoints: 0n,
          identifier: "%",
          decimals: 2,
        },
        decimals,
        mint,
      });

      if (initialSupply) {
        builder = builder.add(
          mintV1(umi, {
            mint: mint.publicKey,
            tokenStandard: TokenStandard.Fungible,
            tokenOwner: fromWeb3JsPublicKey(keypair.publicKey),
            amount: initialSupply * Math.pow(10, decimals),
          })
        );
      }

      if (!mintAuthority) {
        builder = builder.add(
          setAuthority(umi, {
            owned: mint.publicKey,
            owner: fromWeb3JsPublicKey(keypair.publicKey),
            authorityType: AuthorityType.MintTokens,
            newAuthority: none(),
          })
        );
      } else if (mintAuthority !== keypair.publicKey.toBase58()) {
        builder = builder.add(
          setAuthority(umi, {
            owned: mint.publicKey,
            owner: fromWeb3JsPublicKey(keypair.publicKey),
            authorityType: AuthorityType.MintTokens,
            newAuthority: publicKey(mintAuthority),
          })
        );
      }

      if (!freezeAuthority) {
        builder = builder.add(
          setAuthority(umi, {
            owned: mint.publicKey,
            owner: fromWeb3JsPublicKey(keypair.publicKey),
            authorityType: AuthorityType.FreezeAccount,
            newAuthority: none(),
          })
        );
      } else if (freezeAuthority !== keypair.publicKey.toBase58()) {
        builder = builder.add(
          setAuthority(umi, {
            owned: mint.publicKey,
            owner: fromWeb3JsPublicKey(keypair.publicKey),
            authorityType: AuthorityType.FreezeAccount,
            newAuthority: publicKey(freezeAuthority),
          })
        );
      }

      if (!updateAuthority) {
        builder = builder.add(
          updateV1(umi, {
            isMutable: mutability === false ? false : true,
            mint: mint.publicKey,
            authority: createSignerFromKeypair(umi, fromWeb3JsKeypair(keypair)),
          })
        );
      } else if (updateAuthority !== keypair.publicKey.toBase58()) {
        builder = builder.add(
          updateV1(umi, {
            isMutable: mutability === false ? false : true,
            mint: mint.publicKey,
            authority: createSignerFromKeypair(umi, fromWeb3JsKeypair(keypair)),
            newUpdateAuthority: fromWeb3JsPublicKey(
              new LegacyPublicKey(updateAuthority)
            ),
          })
        );
      }

      const tx = await builder.sendAndConfirm(umi, {
        confirm: { commitment: "processed" },
      });

      return {
        mint: toWeb3JsPublicKey(mint.publicKey).toBase58(),
        txId: tx.signature,
      };
    } catch (error: any) {
      return error.message;
    }
  },
};
