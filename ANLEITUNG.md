# Green Claim Compliance Monitor – Anleitung

**Zeitaufwand Setup: ca. 15 Minuten**
Kein technisches Know-how erforderlich für Stufe 1.

---

## Was ist das?

Ein vorkonfiguriertes Claude.ai Projekt, das Ihre öffentlichen Inhalte – Website-Texte, Dokumente, Social-Media-Posts – auf Aussagen prüft, die unter die EU Green Claims Directive (GCD) fallen. Sie erhalten einen strukturierten Report mit Quelle, Textstelle, Risikostufe und konkretem Prüfhinweis.

---

## Stufe 1: Claude.ai Projekt einrichten (15 Min, kein Code)

### Schritt 1 – Neues Projekt anlegen

1. Öffnen Sie [claude.ai](https://claude.ai) und melden Sie sich an (Pro-Abo erforderlich)
2. Klicken Sie links auf **„Projekte"** → **„Neues Projekt"**
3. Name: `Green Claim Compliance Monitor`

### Schritt 2 – System-Prompt einfügen

1. Im Projekt: **„Projektanweisungen"** → **„Bearbeiten"**
2. Öffnen Sie die Datei [`claude-projekt/system-prompt.md`](claude-projekt/system-prompt.md)
3. Gesamten Inhalt kopieren und in das Textfeld einfügen
4. **Wichtig:** Am Ende Ihr Unternehmensprofil anpassen:

   ```
   - Unternehmensname: Ihre GmbH
   - Website: https://ihrefirma.at
   - Instagram: @ihrehandle
   - LinkedIn: company/ihre-firma
   - Facebook: IhreSeitenname
   ```

5. **„Speichern"** klicken

### Schritt 3 – Wissensbasis hochladen

1. Im Projekt: **„Wissen"** → **„Dateien hinzufügen"**
2. Alle 4 Dateien aus dem Ordner `claude-projekt/wissensbasis/` hochladen:
   - `gcd-zusammenfassung.md`
   - `begriffe-synonyme.md`
   - `risiko-matrix.md`
   - `pruef-checkliste.md`

### Schritt 4 – Testen

1. Öffnen Sie [`beispiel-analyse/beispiel-input.txt`](beispiel-analyse/beispiel-input.txt)
2. Kopieren Sie den Inhalt und fügen Sie ihn in das Chat-Fenster ein
3. Vergleichen Sie das Ergebnis mit [`beispiel-analyse/beispiel-output.md`](beispiel-analyse/beispiel-output.md)

Das Projekt ist jetzt einsatzbereit.

---

## So nutzen Sie das Projekt

### Option A: Text direkt einfügen

```
Analysiere diesen Text auf Green Claims:

[Ihren Text hier einfügen]
```

### Option B: Dokument hochladen

Laden Sie eine PDF-, DOCX- oder TXT-Datei hoch und schreiben Sie:

```
Analysiere dieses Dokument auf Green Claims.
```

### Option C: Social-Media-Export analysieren

**Instagram-Export anfordern:**
Einstellungen → Datenschutz → Deine Aktivitäten → Informationen herunterladen → Format: JSON

**Facebook-Export:**
Einstellungen → Deine Facebook-Informationen → Deine Informationen herunterladen → JSON

**LinkedIn-Export:**
Einstellungen → Datenschutz → Deine Daten herunterladen → „Größeres Datenarchiv"

Dann: Export-ZIP entpacken, relevante JSON-Dateien hochladen und schreiben:

```
Das ist mein Instagram-Datenexport. Analysiere alle Posts 
auf Green Claims.
```

### Option D: Website über Claude-Websuche

```
Besuche meine Website https://ihrefirma.at und analysiere 
die Startseite, die Über-uns-Seite und die Produktseiten 
auf Green Claims.
```

---

## Stufe 2: MCP Connector für automatisches Crawling (optional)

Wenn Sie regelmäßig ganze Websites scannen möchten, ohne Texte manuell zu kopieren, können Sie den Node.js MCP Connector deployen.

→ Anleitung: [`mcp-connector/DEPLOY.md`](mcp-connector/DEPLOY.md)

**Voraussetzungen:**

- Node.js 20+
- Ein Hosting-Account (Railway, Render o.ä.)
- Ca. 30 Minuten Einrichtungszeit

---

## Häufige Fragen

**Wie oft sollte ich meine Inhalte prüfen?**
Mindestens jährlich, bei jeder wesentlichen Änderung der Kommunikation, und wenn sich Nachweise (Zertifikate etc.) ändern.

**Was tue ich mit einem 🔴-Treffer?**
Entweder den Nachweis beschaffen (Zertifikat, THG-Bilanz, etc.) oder die Aussage anpassen/entfernen. Bei Unsicherheit: Rechtsberatung durch GCD-Spezialisten einholen.

**Kann ich das Projekt mit Kolleg:innen teilen?**
Ja: In Claude.ai Projekten können mehrere Nutzer desselben Teams zusammenarbeiten (Team-Plan erforderlich).

**Was ist der Unterschied zur rechtlichen Beratung?**
Dieses Tool hilft Ihnen dabei, Stellen zu identifizieren, die geprüft werden müssen. Es ersetzt keine juristische Beratung durch einen Rechtsanwalt.

---

## Updates erhalten

Wenn Sie das Projekt als GitHub-Repo erhalten haben:

```bash
git pull origin main
```

Anschließend geänderte Dateien manuell in Claude.ai aktualisieren (siehe Sync-Tabelle in [`.claude/CLAUDE.md`](.claude/CLAUDE.md)).
