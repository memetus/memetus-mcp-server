import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

export const createMetaplexMcpServer = () => {
  const server = new McpServer({
    name: "metaplex",
    version: "1.0.0",
  });

  return server;
};
