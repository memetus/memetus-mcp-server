import express, { type Router } from "express";
import { createMetaplexMcpServer } from "src/server/metaplex";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

const router: Router = express.Router();

export let transport: SSEServerTransport | null = null;

router.get("/sse", (req, res) => {
  const server = createMetaplexMcpServer();

  transport = new SSEServerTransport("/messages", res);
  server.connect(transport);
});

router.post("/messages", (req, res) => {
  if (transport) {
    transport.handlePostMessage(req, res);
  }
});

export default router;
