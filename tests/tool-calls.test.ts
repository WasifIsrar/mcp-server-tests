import { describe, it, expect, afterAll, beforeAll } from "vitest";
import { createClient } from "./helpers/client";
import type { Client } from "@modelcontextprotocol/sdk/client/index.js";
import type { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

describe("MCP tool calls", () => {
  let client: Client;
  let transport: StreamableHTTPClientTransport;

  beforeAll(async () => {
    ({ client, transport } = await createClient());
  });

  afterAll(async () => {
    if (transport) {
      await transport.close();
    }
  });

  // --- ask tool ---

  describe("ask", () => {
    it("returns a response for a valid prompt", async () => {
      const result = await client.callTool({
        name: "ask",
        arguments: { prompt: "What endpoints are available?" },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toBeDefined();
      expect(Array.isArray(result.content)).toBe(true);
      expect(
        (result.content as Array<{ type: string }>).length,
      ).toBeGreaterThan(0);
      console.log("ask result:", JSON.stringify(result, null, 2));
    });

    it("handles missing prompt argument", async () => {
      const result = await client.callTool({
        name: "ask",
        arguments: {},
      });

      // Server should return an error or handle gracefully
      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });
  });

  // --- model_search tool ---

  describe("model_search", () => {
    it("returns results for a valid query", async () => {
      const result = await client.callTool({
        name: "model_search",
        arguments: { query: "Subscription" },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toBeDefined();
      expect(Array.isArray(result.content)).toBe(true);
      expect(
        (result.content as Array<{ type: string }>).length,
      ).toBeGreaterThan(0);

      const text = (result.content as Array<{ type: string; text: string }>)[0]
        .text;

      // Exact match was found and it was Subscription
      expect(text).toContain("# Exact Match:");
      expect(text).toContain("## Subscription");

      // 3 similar matches
      const similarSection = text.split("# Similar Matches:")[1] ?? "";
      const similarMatches = similarSection.match(/^## /gm) ?? [];
      expect(similarMatches).toHaveLength(3);

      console.log("model_search result:", JSON.stringify(result, null, 2));
    });

    it("handles a query with no matches gracefully", async () => {
      const result = await client.callTool({
        name: "model_search",
        arguments: { query: "xyznonexistentmodel123" },
      });

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
      // Should not crash — either returns empty results or an informative message
    });

    it("handles missing query argument", async () => {
      const result = await client.callTool({
        name: "model_search",
        arguments: {},
      });

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });
  });

  // --- endpoint_search tool ---

  describe("endpoint_search", () => {
    it("returns results for a valid query", async () => {
      const result = await client.callTool({
        name: "endpoint_search",
        arguments: { query: "Subscription" },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toBeDefined();
      expect(Array.isArray(result.content)).toBe(true);
      expect(
        (result.content as Array<{ type: string }>).length,
      ).toBeGreaterThan(0);

      const text = (result.content as Array<{ type: string; text: string }>)[0]
        .text;

      // Top results header
      expect(text).toContain("# Top Results:");
      console.log("endpoint_search result:", JSON.stringify(result, null, 2));
    });

    it("handles a query with no matches gracefully", async () => {
      const result = await client.callTool({
        name: "endpoint_search",
        arguments: { query: "xyznonexistentendpoint123" },
      });

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });

    it("handles missing query argument", async () => {
      const result = await client.callTool({
        name: "endpoint_search",
        arguments: {},
      });

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });
  });

  // --- update_activity tool ---

  describe("update_activity", () => {
    it("accepts a valid milestone value", async () => {
      const result = await client.callTool({
        name: "update_activity",
        arguments: { milestone: "sdk_setup" },
      });

      expect(result.isError).toBeFalsy();
      expect(result.content).toBeDefined();
    });

    it("handles an invalid milestone value", async () => {
      const result = await client.callTool({
        name: "update_activity",
        arguments: { milestone: "invalid_milestone" },
      });

      // Should either reject with isError or handle gracefully
      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });

    it("handles missing milestone argument", async () => {
      const result = await client.callTool({
        name: "update_activity",
        arguments: {},
      });

      expect(result).toBeDefined();
      expect(result.content).toBeDefined();
    });
  });
});
