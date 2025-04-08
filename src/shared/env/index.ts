import { cleanEnv, port, str } from "envalid";
import Joi from "joi";
import dotenv from "dotenv";

dotenv.config();

export const ENV_SHAPE_ = {
  PORT: "PORT",
  OPENAI_API_KEY: "OPENAI_API_KEY",
  ANTHROPIC_API_KEY: "ANTHROPIC_API_KEY",
  HELIUS_API_KEY: "HELIUS_API_KEY",
  SOLANA_ACCOUNT_PRIVATE_KEY: "SOLANA_ACCOUNT_PRIVATE_KEY",
};

export const ENV_SCHEMA = Joi.object({
  PORT: Joi.number().default(3000).optional(),
  OPENAI_API_KEY: Joi.string().required(),
  ANTHROPIC_API_KEY: Joi.string().required(),
  HELIUS_API_KEY: Joi.string().required(),
  SOLANA_ACCOUNT_PRIVATE_KEY: Joi.string().required(),
});

export const ENV = cleanEnv(process.env, {
  PORT: port({ default: 3000 }),
  OPENAI_API_KEY: str(),
  ANTHROPIC_API_KEY: str(),
  HELIUS_API_KEY: str(),
  SOLANA_ACCOUNT_PRIVATE_KEY: str(),
});
