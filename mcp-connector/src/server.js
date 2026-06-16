import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import { fetchPage, crawlSite, parseSitemap } from "./crawler.js";
import http from "http";
import { randomUUID } from "crypto";

export function createMcpServer() {
  const server = new McpServer({
    name: "green-claim-monitor",
    version: "1.0.0",
  });

  server.tool(
    "fetch_page",
    "Ruft eine einzelne Webseite ab und gibt den bereinigten Text zurück (ohne Navigation, Footer, Scripts)",
    { url: z.string().url().describe("Die vollständige URL der Seite") },
    async ({ url }) => {
      try {
        const text = await fetchPage(url);
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Fehler beim Abrufen von ${url}: ${err.message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "crawl_website",
    "Crawlt alle Unterseiten einer Domain und gibt die bereinigten Texte zurück. Folgt internen Links rekursiv.",
    {
      baseUrl: z.string().url().describe("Start-URL der Domain (z.B. https://example.com)"),
      maxPages: z
        .number()
        .int()
        .min(1)
        .max(100)
        .default(30)
        .describe("Maximale Anzahl Seiten (Standard: 30, Max: 100)"),
    },
    async ({ baseUrl, maxPages }) => {
      try {
        const pages = await crawlSite(baseUrl, maxPages);
        if (pages.length === 0) {
          return {
            content: [{ type: "text", text: `Keine Seiten gefunden unter ${baseUrl}` }],
          };
        }
        const result = pages
          .map((p) => `## ${p.title || "Ohne Titel"}\n**URL:** ${p.url}\n\n${p.text}`)
          .join("\n\n---\n\n");
        const summary = `# Crawl-Ergebnis: ${baseUrl}\n**${pages.length} Seiten gefunden**\n\n${result}`;
        return { content: [{ type: "text", text: summary }] };
      } catch (err) {
        return {
          content: [{ type: "text", text: `Fehler beim Crawlen von ${baseUrl}: ${err.message}` }],
          isError: true,
        };
      }
    }
  );

  server.tool(
    "scan_sitemap",
    "Liest eine sitemap.xml ein und gibt alle enthaltenen URLs zurück. Unterstützt auch Sitemap-Indizes.",
    {
      sitemapUrl: z
        .string()
        .url()
        .describe("URL der Sitemap (z.B. https://example.com/sitemap.xml)"),
    },
    async ({ sitemapUrl }) => {
      try {
        const urls = await parseSitemap(sitemapUrl);
        if (urls.length === 0) {
          return {
            content: [{ type: "text", text: `Keine URLs in der Sitemap gefunden: ${sitemapUrl}` }],
          };
        }
        const text = `# Sitemap-Inhalt: ${sitemapUrl}\n**${urls.length} URLs gefunden:**\n\n${urls.join("\n")}`;
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return {
          content: [
            { type: "text", text: `Fehler beim Lesen der Sitemap ${sitemapUrl}: ${err.message}` },
          ],
        };
      }
    }
  );

  return server;
}

export function createHttpServer(mcpServer, apiKey) {
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: () => randomUUID() });

  const httpServer = http.createServer((req, res) => {
    if (req.url?.startsWith("/.well-known/")) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }

    if (apiKey) {
      const auth = req.headers["authorization"];
      if (auth !== `Bearer ${apiKey}`) {
        res.writeHead(401, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Unauthorized" }));
        return;
      }
    }
    transport.handleRequest(req, res);
  });

  return { httpServer, transport };
}

// Only start when run directly
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const PORT = parseInt(process.env.PORT ?? "3000");
  const API_KEY = process.env.MCP_API_KEY;

  const mcpServer = createMcpServer();
  const { httpServer, transport } = createHttpServer(mcpServer, API_KEY);

  await mcpServer.connect(transport);

  httpServer.listen(PORT, () => {
    console.log(`Green Claim MCP Server läuft auf Port ${PORT}`);
    console.log(`MCP Endpoint: http://localhost:${PORT}/mcp`);
    if (API_KEY) {
      console.log("API-Key-Schutz: aktiv");
    }
  });
}
