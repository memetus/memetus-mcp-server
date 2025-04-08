import express from "express";
import { Application } from "express";
import { ENV } from "./src/shared/env";
import sanctumRouter from "./src/routes/sanctum";
import solanaRouter from "./src/routes/solana";
import metaplexRouter from "./src/routes/metaplex";

const app: Application = express();

app.use(express.urlencoded({ extended: true }));

app.use("/sanctum", sanctumRouter);

app.use("/solanam", solanaRouter);

app.use("/metaplex", metaplexRouter);

app.listen(ENV.PORT, () => {
  console.log(`Server is running on port ${ENV.PORT}`);
});
