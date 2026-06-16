# MCP Connector – Deployment-Anleitung

## Voraussetzungen

- Node.js 20 oder neuer
- npm
- HTTPS-Hosting (Railway, Render, Fly.io oder eigener VPS)

---

## Lokaler Test

```bash
cd mcp-connector
npm install
cp .env.example .env      # optional: PORT und API_KEY setzen
npm start
```

Server läuft auf <http://localhost:3000/mcp>

**In Claude Code testen:**

```bash
claude mcp add --transport http green-claim http://localhost:3000/mcp
claude
# Dann: "Rufe die Seite https://example.com ab"
```

---

## Deploy auf Railway (empfohlen, ~$5/Monat)

```bash
npm install -g @railway/cli
railway login
cd mcp-connector
railway init          # neues Projekt anlegen
railway up            # deployen
railway domain        # öffentliche URL anzeigen
```

Umgebungsvariablen in Railway setzen:

- `PORT` → automatisch von Railway gesetzt
- `MCP_API_KEY` → optional, beliebiger sicherer Zufallsstring

---

## Deploy auf Render (kostenlose Tier verfügbar)

1. Repository auf GitHub pushen
2. render.com → New Web Service → Repository verbinden
3. Build Command: `npm install`
4. Start Command: `npm start`
5. Environment Variables setzen (optional: `MCP_API_KEY`)

Hinweis: Freie Tier schläft nach 15 Minuten Inaktivität ein (erster Request langsam).

---

## In Claude.ai einbinden

1. Server deployen und HTTPS-URL notieren (z.B. `https://xyz.railway.app`)
2. In Claude.ai: **Einstellungen → Connectors → Connector hinzufügen**
3. URL eintragen: `https://xyz.railway.app/mcp`
4. Falls API-Key gesetzt: Authorization-Header konfigurieren
5. Connector im Projekt aktivieren

---

## Verfügbare Tools nach Einbindung

| Tool | Beschreibung |
|---|---|
| `fetch_page` | Einzelne Seite abrufen und Text extrahieren |
| `crawl_website` | Gesamte Domain crawlen (bis zu 100 Seiten) |
| `scan_sitemap` | Sitemap.xml einlesen, alle URLs auflisten |

**Beispiel-Prompts nach Einbindung:**

```
"Crawle meine Website https://meinefirma.at (max. 20 Seiten) und 
analysiere alle Seiten auf Green Claims."

"Lies die Sitemap https://meinefirma.at/sitemap.xml und zeige 
mir alle URLs."

"Rufe https://meinefirma.at/ueber-uns ab und prüfe den Text 
auf Green Claims."
```

---

## Sicherheitshinweise

- Der MCP-Endpoint ist öffentlich erreichbar – für Produktionseinsatz `MCP_API_KEY` setzen
- Der Crawler sendet einen erkennbaren User-Agent (`GreenClaimMonitor/1.0`)
- Rate-Limiting ist eingebaut (500ms Pause zwischen Requests)
- Respektiert keine robots.txt – nur für eigene Websites verwenden
