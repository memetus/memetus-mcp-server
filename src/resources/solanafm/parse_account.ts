import { z } from "zod";

export const SolanaFMParseAccountResourceParams = z.object({
  programId: z.string(),
  accountData: z.string(),
});

export type SolanaFMParseAccountResourceParamsType = z.infer<
  typeof SolanaFMParseAccountResourceParams
>;

export const SolanaFMParseAccountResource = {
  name: "SOLANA_FM_PARSE_ACCOUNT",
  description: "",
  parameters: {
    programId: z.string(),
    accountData: z.string(),
  },
  execute: async ({
    programId,
    accountData,
  }: SolanaFMParseAccountResourceParamsType) => {
    try {
      // Placeholder for actual implementation
      return {};
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
