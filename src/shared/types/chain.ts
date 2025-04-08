import { z } from "zod";

export type NetworkType = "Mainnet" | "Devnet";

export const NetworkSchema = z.union([
  z.literal("Mainnet"),
  z.literal("Devnet"),
]);
