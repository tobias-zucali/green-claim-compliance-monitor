# Green Claim Compliance Monitor

## Projektübersicht
Tool zur GCD-Compliance-Prüfung öffentlicher Inhalte.
Zwei Komponenten: Claude.ai Projekt (Template) + Node.js MCP Connector.

## Wichtige Konventionen
- Alle Prompt-Änderungen → `claude-projekt/system-prompt.md`
- Wissensbasis-Dokumente → `claude-projekt/wissensbasis/`
- MCP-Server-Code → `mcp-connector/src/`
- Nach Änderungen an `system-prompt.md`: Hinweis geben, dass Claude.ai manuell aktualisiert werden muss

## Repo-Struktur
```
green-claim-directive-crawler/
├── .claude/CLAUDE.md               ← diese Datei
├── claude-projekt/
│   ├── system-prompt.md            → Claude.ai Projektanweisungen
│   └── wissensbasis/
│       ├── gcd-zusammenfassung.md
│       ├── begriffe-synonyme.md
│       ├── risiko-matrix.md
│       └── pruef-checkliste.md
├── mcp-connector/
│   ├── src/
│   │   ├── server.js
│   │   └── crawler.js
│   ├── package.json
│   ├── .env.example
│   └── DEPLOY.md
├── beispiel-analyse/
│   ├── beispiel-input.txt
│   └── beispiel-output.md
├── ANLEITUNG.md
└── README.md
```

## Aktueller Stand
- [x] System-Prompt v1 fertig
- [x] Wissensbasis-Dokumente fertig
- [x] MCP Connector: server.js fertig
- [x] MCP Connector: crawler.js fertig
- [ ] Deploy auf Railway
- [ ] URL in Claude.ai Connectors eintragen

## Deployment MCP Connector
```bash
cd mcp-connector
npm install
railway up   # oder: node src/server.js für lokalen Test
```
Aktuelle URL: https://[projekt].railway.app/mcp  ← nach Deploy eintragen

## Sync-Konvention Repo → Claude.ai
| Änderung im Repo | Aktion in Claude.ai |
|---|---|
| system-prompt.md geändert | Projektanweisungen manuell ersetzen |
| Wissensbasis-Dok. geändert | Altes Dok. löschen, neues hochladen |
| MCP Connector geändert | `railway up` → neue Version live |

Versionsnummer im System-Prompt (`<!-- v1.0 -->`) zeigt ob Claude.ai aktuell ist.
