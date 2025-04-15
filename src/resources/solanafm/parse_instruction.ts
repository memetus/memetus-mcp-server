import { z } from "zod";

export const SolanaFMParseInstructionResourceParams = z.object({
  programId: z.string(),
  instructionData: z.string(),
});

export type SolanaFMParseInstructionResourceParamsType = z.infer<
  typeof SolanaFMParseInstructionResourceParams
>;

export const SolanaFMParseInstructionResource = {
  name: "SOLANA_FM_PARSE_INSTRUCTION",
  description: "",
  parameters: {
    programId: z.string(),
    instructionData: z.string(),
  },
  execute: async ({
    programId,
    instructionData,
  }: SolanaFMParseInstructionResourceParamsType) => {
    try {
      // Placeholder for actual implementation
      return {};
    } catch (error: any) {
      throw new Error(error.message);
    }
  },
};
