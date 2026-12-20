# `.claude/` — Claude Code configuration

Everything in here is project-scoped and shared with the team. Claude Code reads it when a
session starts in this repository.

| Path | Committed | Purpose |
|---|---|---|
| `settings.json` | yes | Team-wide settings. Applies to everyone. |
| `settings.local.json` | **no** (gitignored) | Personal overrides: machine-specific paths and personal preferences. |

Settings load in order **user → project → local**, so `settings.local.json` overrides
`settings.json`, which overrides your personal `~/.claude/settings.json`.

## Where the rules actually live

Not here, and not in `CLAUDE.md` either. **[`AGENTS.md`](../AGENTS.md) at the repository
root is the single source of truth** for every AI agent. [`CLAUDE.md`](../CLAUDE.md) is a
thin file whose first line, `@AGENTS.md`, imports it.

| Layer | File | Holds |
|---|---|---|
| Rules | `AGENTS.md` | Everything an agent must know or do. **Edit this one.** |
| Adapter | `CLAUDE.md` | The `@AGENTS.md` import, plus Claude-only notes |
| Configuration | `.claude/settings.json` | How the tool behaves, not what it should do |

## Current settings

`attribution.commit` and `attribution.pr` are empty strings, which removes the
`Co-Authored-By` trailer from commits and the "Generated with Claude Code" line from pull
request descriptions. The history should read as the team's work.

## Permissions

**`deny` keeps `.env` files out of reach.** Claude Code's Read tool refuses `.env` and
`.env.local` at any depth. This backs the secrets rule with a setting rather than only a
sentence. It covers the Read tool, not a shell command such as `cat`, so the rule in
`AGENTS.md` still applies; `.env.example` stays readable, because it holds no secrets.

**`deny` also blocks the git commands that lose work for good**: force pushes, which rewrite
shared history, and `reset --hard`, `clean`, `checkout --`, `restore` and `stash drop` or
`clear`, which throw away uncommitted changes. Wrong code can be reverted; these cannot. Each
rule is written for both Bash and PowerShell. A rule matches the command as written, so it
stops the usual slip, not a determined workaround such as `git -C . push --force`.

**`ask` puts the guardrails behind your approval**: `.claude/settings.json`, `tools/ci/` and
`.github/workflows/`. These decide what counts as passing, so a change to them should never
be a quiet side effect of making a failing check go green. Claude can still propose the edit;
you approve it.

There is no `allow` list. With auto mode, commands that only read run without a prompt
anyway, and an allow rule would skip auto mode's own check. Add personal allowances to
`settings.local.json`, not here.

## Stop hook

`hooks.Stop` runs `python3 tools/ci/check.py --stop-hook` whenever Claude tries to finish.
If the build or tests fail, Claude gets the output and has to fix it before it can stop. The
hook skips the run when nothing changed since the last pass, and gives up after three failed
tries in a session, so Claude reports a problem it cannot fix instead of looping. See
[`tools/ci/check.py`](../tools/ci/check.py).
