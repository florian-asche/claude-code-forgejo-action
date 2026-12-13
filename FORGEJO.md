# Fork for Forgejo: review and hardening

Fork of [markwylde/claude-code-gitea-action](https://github.com/markwylde/claude-code-gitea-action) at `a07444b` (2026-06-11). Reviewed on 2026-12-13.

## Review result

No backdoor, malicious code or data exfiltration found. Reviewed: `action.yml`, all network calls (only the Forgejo/Forgejo API via `FORGEJO_API_URL`), `child_process`, lockfiles (all packages from registry.npmjs.org, no install scripts), scripts, `.github`, and the latest commits (small, plausible fixes). Not reviewed: the source of the npm dependencies themselves, typosquatting in detail, no runtime/network capture, no type check (no Node/Bun locally).

## Findings (fixed in branch `forgejo-hardening`)

| Finding                                                                                                                       | Risk                                                                                                        | Fix                                                                                                |
| ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| `local-git-ops-server.ts`: git commands as shell strings via `execSync` (commit message, branch, paths from the model/prompt) | Shell injection: prompt injection via PR/issue text can run arbitrary commands with the token on the runner | `execFileSync("git", [args])` without a shell, `--` before paths, `assertSafeRef` for branch names |
| `fetcher.ts`: `git hash-object "${path}"` via `execSync`                                                                      | Same, via file names                                                                                        | `execFileSync`                                                                                     |
| `action.yml`: `${{ inputs... }}` directly in `run:`                                                                           | Script injection via inputs/outputs                                                                         | Passed via `env:`                                                                                  |
| `anthropics/claude-code-base-action@v0.0.63` pinned by tag only                                                               | Tag can be moved; the action receives tokens and secrets                                                    | Pinned to commit SHA                                                                               |
| `bun install` runs install scripts                                                                                            | Supply chain                                                                                                | `--ignore-scripts --frozen-lockfile`                                                               |

## Still to keep in mind (intentionally unchanged)

- The checkout remote URL contains the Forgejo token (`git-config.ts`). Acceptable on short-lived runners, not on persistent hosts.
- `curl -fsSL https://claude.ai/install.sh | bash -s 1.0.117`: official source, fixed version, but no checksum. Alternative: preinstall the binary in the runner image and set `path_to_claude_code_executable`.
- The action exposes secrets (token, API key/OAuth token) to the model environment; prompt injection is the main risk. Keep `allowed_tools` minimal, trigger only for trusted authors (e.g. Renovate), use a token with minimal permissions.

## Usage in Forgejo

```yaml
- uses: https://github.com/florian-asche/claude-code-forgejo-action@<commit-sha>
  with:
    forgejo_token: ${{ secrets.FORGEJO_TOKEN }}
    claude_code_oauth_token: ${{ secrets.CLAUDE_CODE_OAUTH_TOKEN }}
    direct_prompt: "/helm-review-renovate-pr ${{ github.event.pull_request.html_url }}"
```

Always pin to a commit SHA of the fork, never a branch.
