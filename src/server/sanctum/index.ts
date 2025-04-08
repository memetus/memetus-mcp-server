import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const createSanctumMcpServer = () => {
  const server = new McpServer({
    name: "sanctum",
    version: "1.0.0",
  });

  return server;
};
