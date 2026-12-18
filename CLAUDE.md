# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A Claude Code plugin that themes the desktop app. There is no build step and no dependency.

## Commands

```bash
claude plugin validate .   # manifests and hooks module, as the engine reads them
claude plugin test .       # runs every *.test.ts
```

The command has no single-test filter; the suite is one file, `hooks/register.test.ts`.

To see a change, install from this folder (`claude plugin marketplace add .`), then start a new desktop session. A plugin installed this way is read from the folder itself, so edits need no reinstall.

## Architecture

- `hooks/hooks.json` loads `hooks/register.ts`, which calls `$.theme.set(look)` once at `session.start`. Unloading the plugin removes the theme, so nothing has to clear it.
- `hooks/theme.ts` holds every design decision: `colors` (the app-wide palette) and `look.style` (fonts and colors of the conversation's rows).
- `hooks/make-colors.js` and `.d.ts` are generated files copied from Claude Code's `plugin-authoring` skill. Never edit them. Copy them again after a Claude Code update, then rerun the tests.

## Constraints

- The plugin is named `soft-pro-theme`, not after the repo: names starting with `claude-` are reserved and fail validation.
- The app silently ignores a palette whose `problems` has a line starting `Desktop won't paint`. A lighter `surface-3` triggers it. The first test guards this; other `problems` lines are contrast notes and still paint.
- A wrong color token or style paints nothing and raises no error, so check visual changes in the app.
- The design is approved: no message shapes or bubbles, white bold prompts, Monokai accents only on headings, code, diffs, links and status. The exact text colors are pinned through role stops 250 and 300.
