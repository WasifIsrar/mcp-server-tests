import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

async function fetchBearerToken(mcpUrl: string): Promise<string> {
  const url = new URL(mcpUrl);
  const resourceMetadataUrl = `${url.origin}/.well-known/oauth-protected-resource${url.pathname}`;
  const { tokenEndpoint, resource, scope } =
    await resolveTokenEndpoint(resourceMetadataUrl, mcpUrl);

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    scope,
    resource,
  });

  const response = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });

  if (!response.ok) {
    throw new Error(
      `Failed to fetch bearer token: ${response.status} ${response.statusText}`,
    );
  }

  const json = (await response.json()) as { access_token: string };
  return json.access_token;
}

async function resolveTokenEndpoint(
  resourceMetadataUrl: string,
  expectedResource: string,
): Promise<{ tokenEndpoint: string; resource: string; scope: string }> {
  const resMeta = (await (await fetch(resourceMetadataUrl)).json()) as {
    resource: string;
    authorization_servers: string[];
    scopes_supported: string[];
  };

  // RFC 9728 §3.3: resource value MUST match the resource identifier
  if (resMeta.resource !== expectedResource) {
    throw new Error(
      `Resource metadata mismatch: expected "${expectedResource}", got "${resMeta.resource}"`,
    );
  }

  const authServerUrl = resMeta.authorization_servers[0];
  const oauthMeta = (await (
    await fetch(
      `${authServerUrl}/.well-known/oauth-authorization-server`,
    )
  ).json()) as { token_endpoint: string };

  return {
    tokenEndpoint: oauthMeta.token_endpoint,
    resource: resMeta.resource,
    scope: resMeta.scopes_supported[0],
  };
}

export async function createClient(serverUrl?: string) {
  const url = serverUrl ?? process.env.MCP_SERVER_URL;
  if (!url) {
    throw new Error(
      "MCP server URL must be provided as an argument or via MCP_SERVER_URL environment variable",
    );
  }

  const token = await fetchBearerToken(url);

  const transport = new StreamableHTTPClientTransport(new URL(url), {
    requestInit: {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  });

  const client = new Client(
    { name: "mcp-test-client", version: "1.0.0" },
    { capabilities: {} },
  );

  await client.connect(transport);
  return { client, transport };
}
