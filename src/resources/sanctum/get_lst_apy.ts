import axios from "axios";
import { SANCTUM_STAT_API_URI } from "src/shared/constant";
import { z } from "zod";

export const SanctumGetLSTApyResourceParams = z.object({
  lsts: z.array(z.string()),
});

export type SanctumGetLSTApyResourceParamsType = z.infer<
  typeof SanctumGetLSTApyResourceParams
>;

export const SanctumGetLSTApyResource = {
  name: "SANCTUM_GET_LST_APY",
  description: "",
  parameters: {
    lsts: z.array(z.string()),
  },
  execute: async ({ lsts }: SanctumGetLSTApyResourceParamsType) => {
    try {
      const client = axios.create({
        baseURL: SANCTUM_STAT_API_URI,
      });

      const response = await client.get("/v1/apy/latest", {
        params: {
          lst: lsts,
        },
        paramsSerializer: (params) => {
          return params.lst.map((value: string) => `lst=${value}`).join("&");
        },
      });

      return response.data.apys;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
