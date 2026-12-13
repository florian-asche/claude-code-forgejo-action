# Fork für Forgejo: Prüfung und Härtung

Fork von [markwylde/claude-code-gitea-action](https://github.com/markwylde/claude-code-gitea-action) (Stand `a07444b`, 2026-06-11). Geprüft am 2026-12-13.

## Ergebnis der Code-Prüfung
Keine Backdoor, kein Schadcode, kein Datenabfluss gefunden. Geprüft: `action.yml`, alle Netzwerkaufrufe (nur Forgejo/Gitea-API über `GITEA_API_URL`), `child_process`, Lockfiles (alle Pakete von registry.npmjs.org, keine Install-Skripte), Skripte, `.github`, die letzten Commits (kleine, plausible Fixes). Nicht geprüft: der Quellcode der npm-Abhängigkeiten selbst und Tippfehler-Pakete im Detail, kein Lauf mit Netzwerkmitschnitt, keine Typprüfung (kein Node/Bun lokal).

## Gefundene Schwachstellen (in Branch `forgejo-hardening` behoben)
| Fund | Risiko | Fix |
|---|---|---|
| `local-git-ops-server.ts`: Git-Befehle als Shell-String mit `execSync` (Commit-Message, Branch, Pfade vom Modell/Prompt) | Shell-Injection: Prompt-Injection über PR/Issue-Text kann beliebige Befehle mit Token auf dem Runner ausführen | `execFileSync("git", [args])` ohne Shell, `--` vor Pfaden, `assertSafeRef` für Branchnamen |
| `fetcher.ts`: `git hash-object "${path}"` per `execSync` | Dasselbe über Dateinamen | `execFileSync` |
| `action.yml`: `${{ inputs... }}` direkt in `run:` | Script-Injection über Inputs/Outputs | Übergabe per `env:` |
| `anthropics/claude-code-base-action@v0.0.63` nur per Tag | Tag kann verschoben werden; die Action bekommt Token und Secrets | auf Commit-SHA gepinnt |
| `bun install` führt Install-Skripte aus | Supply-Chain | `--ignore-scripts --frozen-lockfile` |

## Weiterhin zu beachten (bewusst nicht geändert)
- Remote-URL im Checkout enthält das Forgejo-Token (`git-config.ts`). Akzeptabel auf kurzlebigen Runnern, nicht auf dauerhaften Hosts.
- `curl -fsSL https://claude.ai/install.sh | bash -s 1.0.117`: offizielle Quelle, Version fest, aber ohne Prüfsumme. Alternative: Binary im Runner-Image vorinstallieren und `path_to_claude_code_executable` setzen.
- Die Action gibt Secrets (Token, API-Key/OAuth-Token) an das Modell-Umfeld weiter; Prompt-Injection ist das Hauptrisiko. Daher: `allowed_tools` knapp halten, Trigger nur für vertrauenswürdige Autoren (z. B. Renovate), Token mit minimalen Rechten.

## Nutzung in Forgejo
```yaml
- uses: https://github.com/florian-asche/claude-code-gitea-action@<commit-sha>
  with:
    gitea_token: ${{ secrets.FORGEJO_TOKEN }}
    claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
    direct_prompt: "/helm-review-renovate-pr ${{ github.event.pull_request.html_url }}"
```
Immer auf einen Commit-SHA des Forks pinnen, nicht auf einen Branch.
