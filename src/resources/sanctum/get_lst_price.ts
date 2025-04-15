import axios from "axios";
import { SANCTUM_STAT_API_URI } from "src/shared/constant";
import { z } from "zod";

export const SanctumGetLSTPriceResourceParams = z.object({
  lsts: z.array(z.string()),
});

export type SanctumGetLSTPriceResourceParamsType = z.infer<
  typeof SanctumGetLSTPriceResourceParams
>;

export const SanctumGetLSTPriceResource = {
  name: "SANCTUM_GET_LST_PRICE",
  description: "",
  parameters: {
    lsts: z.array(z.string()),
  },
  execute: async ({ lsts }: SanctumGetLSTPriceResourceParamsType) => {
    try {
      const client = axios.create({
        baseURL: SANCTUM_STAT_API_URI,
      });

      const response = await client.get("/v1/sol-value/current", {
        params: {
          lst: lsts,
        },
        paramsSerializer: (params) => {
          return params.lst.map((value: string) => `lst=${value}`).join("&");
        },
      });

      return response.data.solValues;
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
