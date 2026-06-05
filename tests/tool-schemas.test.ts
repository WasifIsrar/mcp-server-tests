import { describe, it, expect, afterEach } from "vitest";
import { createClient } from "./helpers/client";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

describe("MCP tool schemas", () => {
  let client: Client;
  let transport: StreamableHTTPClientTransport;

  afterEach(async () => {
    if (transport) {
      await transport.close();
    }
  });

  it("matches expected tool schemas (snapshot)", async () => {
    ({ client, transport } = await createClient());

    const { tools } = await client.listTools();

    const simplified = tools
      .map((t) => ({
        name: t.name,
        description: t.description,
        inputSchema: t.inputSchema,
      }))
      .sort((a, b) => a.name.localeCompare(b.name));

    expect(simplified).toMatchSnapshot();
  });
});
