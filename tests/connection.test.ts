import { describe, it, expect, afterEach } from "vitest";
import { createClient } from "./helpers/client";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

describe("MCP server connection", () => {
  let client: Client;
  let transport: StreamableHTTPClientTransport;

  afterEach(async () => {
    if (transport) {
      await transport.close();
    }
  });

  it("connects and lists tools", async () => {
    ({ client, transport } = await createClient());

    const result = await client.listTools();

    expect(result.tools).toBeDefined();
    expect(result.tools.length).toBeGreaterThan(1);

    const names = result.tools.map((t) => t.name);
    console.log("Available tools:", names);
    console.log("Tool count:", result.tools.length);

    const expectedTools = [
      "ask",
      "model_search",
      "endpoint_search",
      "update_activity",
    ];
    expect(names).toEqual(expect.arrayContaining(expectedTools));
    expect(names).toHaveLength(expectedTools.length);
  });

  it("each tool has a name, description, and input schema", async () => {
    ({ client, transport } = await createClient());

    const { tools } = await client.listTools();

    console.log("Tools with schema details:");
    for (const tool of tools) {
      console.log(`  - ${tool.name}: ${tool.description}`);
      console.log(
        `    inputSchema type: ${tool.inputSchema.type}, properties: ${Object.keys(tool.inputSchema.properties ?? {}).join(", ")}`,
      );

      expect(tool.name).toBeTruthy();
      expect(tool.description).toBeTruthy();
      expect(tool.inputSchema).toBeDefined();
      expect(tool.inputSchema.type).toBe("object");
      expect(tool.inputSchema.properties).toBeDefined();
    }
  });
});
