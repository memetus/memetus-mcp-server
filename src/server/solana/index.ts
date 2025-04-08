import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const createSolanaMcpServer = () => {
  const server = new McpServer({
    name: "solana",
    version: "1.0.0",
  });

  return server;
};
