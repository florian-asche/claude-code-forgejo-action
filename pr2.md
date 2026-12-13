## Summary
Move all upstream workflows except `ci.yml` to `.github/workflows-disabled/`, so nothing else runs in this fork (release, sync, Claude, triage and version-bump workflows use secrets or write permissions). `ci.yml` (tests, prettier, typecheck) stays active.

To re-enable a workflow, move it back after reviewing it.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
