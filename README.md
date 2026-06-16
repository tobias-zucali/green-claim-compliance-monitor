# Green Claim Compliance Monitor

Tool zur Prüfung öffentlicher Inhalte auf Aussagen, die unter die **EU Green Claims Directive (GCD)** fallen – mit strukturiertem Report, Risikobewertung und konkreten Prüfhinweisen.

## Schnellstart

→ **[ANLEITUNG.md](ANLEITUNG.md)** – Setup in 15 Minuten, kein Code nötig

## Struktur

``` text
├── claude-projekt/          # Claude.ai Template (Stufe 1)
│   ├── system-prompt.md     # → In Claude.ai Projektanweisungen einfügen
│   └── wissensbasis/        # → In Claude.ai hochladen (4 Dateien)
├── mcp-connector/           # Node.js Crawler (Stufe 2, optional)
│   ├── src/server.js
│   ├── src/crawler.js
│   └── DEPLOY.md
├── beispiel-analyse/        # Beispiel-Input und erwarteter Output
└── .claude/CLAUDE.md        # Kontext für Claude Code
```

## Ausbaustufen

| | Stufe 1 | Stufe 2 |
|---|---|---|
| **Was** | Claude.ai Projekt | + Node.js MCP Connector |
| **Installation** | Keine | Node.js + Hosting |
| **Webscan** | Manuell | Vollautomatisch |
| **Kosten** | Claude.ai Pro | + ~$5–10/Mo Hosting |

## Lizenz

MIT
