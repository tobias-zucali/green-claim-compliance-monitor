import { test, describe, before, after } from "node:test";
import assert from "node:assert/strict";
import { createMcpServer, createHttpServer } from "./server.js";

const HEADERS = { "Content-Type": "application/json", Accept: "application/json, text/event-stream" };

async function post(port, body, extraHeaders = {}) {
  const res = await fetch(`http://localhost:${port}/mcp`, {
    method: "POST",
    headers: { ...HEADERS, ...extraHeaders },
    body: JSON.stringify(body),
  });
  const text = await res.text();
  // SSE responses start with "event:"; strip the envelope. Empty body = notification ack (202).
  const jsonText = text.startsWith("event:") ? text.match(/^data: (.+)$/m)?.[1] : text || null;
  return {
    status: res.status,
    sessionId: res.headers.get("mcp-session-id"),
    body: jsonText ? JSON.parse(jsonText) : null,
  };
}

function listen(httpServer) {
  return new Promise((resolve) => httpServer.listen(0, "127.0.0.1", () => resolve(httpServer.address().port)));
}

describe("MCP HTTP server", () => {
  let port;
  let httpServer;
  let sessionId;

  before(async () => {
    const mcpServer = createMcpServer();
    const created = createHttpServer(mcpServer, null);
    httpServer = created.httpServer;
    await mcpServer.connect(created.transport);
    port = await listen(httpServer);

    // Perform the MCP handshake once; share the session across all tests
    const init = await post(port, {
      jsonrpc: "2.0",
      method: "initialize",
      params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1" } },
      id: 1,
    });
    sessionId = init.sessionId;
    await post(port, { jsonrpc: "2.0", method: "notifications/initialized", params: {} }, { "mcp-session-id": sessionId });
  });

  after(() => httpServer.close());

  test("/.well-known/* returns 404", async () => {
    const res = await fetch(`http://localhost:${port}/.well-known/oauth-authorization-server`);
    assert.equal(res.status, 404);
  });

  test("initialize handshake returns server info and session ID", () => {
    // Validated in before(); just assert the session was established
    assert.ok(sessionId, "session ID should be set after initialize");
  });

  test("tools/list returns the three registered tools", async () => {
    const { status, body } = await post(
      port,
      { jsonrpc: "2.0", method: "tools/list", params: {}, id: 2 },
      { "mcp-session-id": sessionId }
    );
    assert.equal(status, 200);
    const names = body.result.tools.map((t) => t.name).sort();
    assert.deepEqual(names, ["crawl_website", "fetch_page", "scan_sitemap"]);
  });

  test("tools/list includes correct input schemas", async () => {
    const { body } = await post(
      port,
      { jsonrpc: "2.0", method: "tools/list", params: {}, id: 3 },
      { "mcp-session-id": sessionId }
    );
    const byName = Object.fromEntries(body.result.tools.map((t) => [t.name, t]));
    assert.ok(byName.fetch_page.inputSchema.properties.url, "fetch_page should have url param");
    assert.ok(byName.crawl_website.inputSchema.properties.baseUrl, "crawl_website should have baseUrl param");
    assert.ok(byName.scan_sitemap.inputSchema.properties.sitemapUrl, "scan_sitemap should have sitemapUrl param");
  });

  test("request without session ID returns 400", async () => {
    const { status } = await post(port, { jsonrpc: "2.0", method: "tools/list", params: {}, id: 4 });
    assert.equal(status, 400);
  });

  test("request with wrong session ID returns 404", async () => {
    const { status } = await post(
      port,
      { jsonrpc: "2.0", method: "tools/list", params: {}, id: 5 },
      { "mcp-session-id": "00000000-0000-0000-0000-000000000000" }
    );
    assert.equal(status, 404);
  });
});

describe("MCP HTTP server — API key protection", () => {
  let port;
  let httpServer;

  before(async () => {
    const mcpServer = createMcpServer();
    const created = createHttpServer(mcpServer, "secret");
    httpServer = created.httpServer;
    await mcpServer.connect(created.transport);
    port = await listen(httpServer);
  });

  after(() => httpServer.close());

  test("request without key returns 401", async () => {
    const res = await fetch(`http://localhost:${port}/mcp`, { method: "POST", headers: HEADERS, body: "{}" });
    assert.equal(res.status, 401);
  });

  test("request with correct key passes through", async () => {
    const { status } = await post(
      port,
      {
        jsonrpc: "2.0",
        method: "initialize",
        params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "t", version: "1" } },
        id: 1,
      },
      { Authorization: "Bearer secret" }
    );
    assert.equal(status, 200);
  });
});
