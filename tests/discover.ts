import "dotenv/config";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

async function main() {
  const transport = new StreamableHTTPClientTransport(
    new URL(process.env.MCP_SERVER_URL!)
  );
  const client = new Client(
    { name: "discover", version: "1.0.0" },
    { capabilities: {} }
  );
  await client.connect(transport);
  const { tools } = await client.listTools();
  console.log(JSON.stringify(tools, null, 2));
  await transport.close();
}

main();
