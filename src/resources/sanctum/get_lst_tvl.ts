import axios from "axios";
import { SANCTUM_TRADE_API_URI } from "src/shared/constant";
import { z } from "zod";

export const SanctumGetLSTTvlResourceParams = z.object({
  lsts: z.array(z.string()),
});

export type SanctumGetLSTTvlResourceParamsType = z.infer<
  typeof SanctumGetLSTTvlResourceParams
>;

export const SanctumGetLSTTvlResource = {
  name: "SANCTUM_GET_LST_TVL",
  description: "",
  parameters: {
    lsts: z.array(z.string()),
  },
  execute: async ({ lsts }: SanctumGetLSTTvlResourceParamsType) => {
    try {
      const client = axios.create({
        baseURL: SANCTUM_TRADE_API_URI,
      });

      const response = await client.get("/v1/tvl/current", {
        params: {
          lst: lsts,
        },
        paramsSerializer: (params) => {
          return params.lst.map((value: string) => `lst=${value}`).join("&");
        },
      });

      return response.data.tvl;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
