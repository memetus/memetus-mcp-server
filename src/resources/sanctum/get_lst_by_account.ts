import { TOKEN_PROGRAM_ID } from "@solana/spl-token";
import { Connection, PublicKey } from "@solana/web3.js";
import axios from "axios";
import { RPC_ENDPOINT } from "src/shared/config/rpc";
import { SANCTUM_STAT_API_URI } from "src/shared/constant";
import { NetworkSchema } from "src/shared/types/chain";
import { z } from "zod";

export const SanctumGetLSTByAccountResourceParams = z.object({
  account: z.string(),
  network: NetworkSchema,
});

export type SanctumGetLSTByAccountResourceParamsType = z.infer<
  typeof SanctumGetLSTByAccountResourceParams
>;

export const SanctumGetLSTByAccountResource = {
  name: "SANCTTUM_GET_LST_BY_ACCOUNT",
  description: "",
  parameters: {
    account: z.string(),
    network: NetworkSchema,
  },

  execute: async ({
    account,
    network,
  }: SanctumGetLSTByAccountResourceParamsType) => {
    try {
      const publicKey = new PublicKey(account);
      const connection = new Connection(RPC_ENDPOINT[network]);

      const [tokenList] = await Promise.all([
        connection.getParsedTokenAccountsByOwner(publicKey, {
          programId: TOKEN_PROGRAM_ID,
        }),
      ]);

      const withOutZeroBalance = tokenList.value.filter((v) => {
        return v.account.data.parsed.info.tokenAmount.uiAmount !== 0;
      });

      const tokens = await Promise.all(
        withOutZeroBalance.map((v) => {
          return {
            mint: v.account.data.parsed.info.mint as string,
            amount: v.account.data.parsed.info.tokenAmount.uiAmount as number,
            decimals: v.account.data.parsed.info.tokenAmount.decimals as number,
          };
        })
      );

      const lsts = tokens.filter((v) => {
        return v.decimals === 9;
      });

      const addressses = lsts.map((v) => v.mint);

      const client = axios.create({
        baseURL: SANCTUM_STAT_API_URI,
      });

      const response = await client.get("/v1/sol-value/current", {
        params: {
          lst: addressses,
        },
        paramsSerializer: (params) => {
          return params.lst.map((value: string) => `lst=${value}`).join("&");
        },
      });

      const result = Object.keys(response.data.solValues);

      const lstWithValue = await Promise.all(
        lsts
          .map((lst) => {
            if (result.includes(lst.mint)) {
              return {
                mint: lst.mint,
                amount: lst.amount,
              };
            }
            return null;
          })
          .filter((lst) => lst !== null)
      );

      return lstWithValue;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
