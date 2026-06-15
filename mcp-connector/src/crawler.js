import axios from "axios";
import * as cheerio from "cheerio";

const USER_AGENT = "GreenClaimMonitor/1.0 (+https://github.com/your-org/green-claim-monitor)";
const TIMEOUT_MS = parseInt(process.env.REQUEST_TIMEOUT_MS ?? "10000");
const CRAWL_DELAY_MS = parseInt(process.env.CRAWL_DELAY_MS ?? "500");

export async function fetchPage(url) {
  const { data } = await axios.get(url, {
    headers: { "User-Agent": USER_AGENT },
    timeout: TIMEOUT_MS,
  });

  const $ = cheerio.load(data);
  $("nav, footer, script, style, header, [aria-hidden='true']").remove();

  const title = $("title").text().trim();
  const text = $("body").text().replace(/\s+/g, " ").trim();

  return title ? `[${title}]\n\n${text}` : text;
}

export async function crawlSite(baseUrl, maxPages = 50) {
  const limit = Math.min(maxPages, parseInt(process.env.MAX_PAGES_LIMIT ?? "100"));
  const visited = new Set();
  const queue = [normalizeUrl(baseUrl)];
  const results = [];
  const base = new URL(baseUrl);

  while (queue.length > 0 && results.length < limit) {
    const url = queue.shift();
    if (visited.has(url)) continue;
    visited.add(url);

    try {
      const { data } = await axios.get(url, {
        headers: { "User-Agent": USER_AGENT },
        timeout: TIMEOUT_MS,
      });

      const $ = cheerio.load(data);

      $("a[href]").each((_, el) => {
        const href = $(el).attr("href");
        try {
          const resolved = new URL(href, url);
          // Nur gleiche Domain, kein Fragment, keine Dateien
          if (
            resolved.hostname === base.hostname &&
            !resolved.pathname.match(/\.(pdf|jpg|jpeg|png|gif|svg|mp4|zip|doc|xls)$/i)
          ) {
            const normalized = normalizeUrl(resolved.href);
            if (!visited.has(normalized)) queue.push(normalized);
          }
        } catch {
          // Ungültige URLs ignorieren
        }
      });

      $("nav, footer, script, style, header").remove();
      const title = $("title").text().trim();
      const text = $("body").text().replace(/\s+/g, " ").trim();

      if (text.length > 100) {
        results.push({ url, title, text });
      }

      await sleep(CRAWL_DELAY_MS);
    } catch (err) {
      console.error(`Fehler bei ${url}: ${err.message}`);
    }
  }

  return results;
}

export async function parseSitemap(sitemapUrl) {
  const response = await axios.get(sitemapUrl, {
    headers: { "User-Agent": USER_AGENT },
    timeout: TIMEOUT_MS,
  });
  const xml = response.data;

  // Sitemap-Index (verschachtelte Sitemaps) erkennen
  const isSitemapIndex = xml.includes("<sitemapindex");
  if (isSitemapIndex) {
    const childUrls = [...xml.matchAll(/<loc>(.*?)<\/loc>/gs)].map((m) =>
      m[1].trim()
    );
    const pageUrls = [];
    for (const childUrl of childUrls) {
      try {
        const childResponse = await axios.get(childUrl, {
          headers: { "User-Agent": USER_AGENT },
          timeout: TIMEOUT_MS,
        });
        const childUrls2 = [...childResponse.data.matchAll(/<loc>(.*?)<\/loc>/gs)].map(
          (m) => m[1].trim()
        );
        pageUrls.push(...childUrls2);
      } catch (err) {
        console.error(`Fehler beim Lesen von ${childUrl}: ${err.message}`);
      }
    }
    return pageUrls;
  }

  return [...xml.matchAll(/<loc>(.*?)<\/loc>/gs)].map((m) => m[1].trim());
}

function normalizeUrl(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    // Trailing slash normalisieren
    if (u.pathname.endsWith("/") && u.pathname.length > 1) {
      u.pathname = u.pathname.slice(0, -1);
    }
    return u.href;
  } catch {
    return url;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
