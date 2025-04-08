import express, { type Router } from "express";
import { createSanctumMcpServer } from "src/server/sanctum";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

const router: Router = express.Router();

export let transport: SSEServerTransport | null = null;

router.get("/sse", (req, res) => {
  const server = createSanctumMcpServer();

  transport = new SSEServerTransport("/messages", res);
  server.connect(transport);
});

router.post("/messages", (req, res) => {
  if (transport) {
    transport.handlePostMessage(req, res);
  }
});

export default router;
