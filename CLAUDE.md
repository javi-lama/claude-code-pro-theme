# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

A Claude Code plugin that themes the desktop app. There is no build step and no dependency.

## Role

Act as an expert Claude Code developer with over 10 years of experience building Claude Code plugins, performing in the top 1%.

## Instructions

- Load the `plugin-authoring` skill and read its `look.md` before changing anything in `hooks/`.
- Find why a color is missing before changing it. The app drops a bad color without an error.
- Write the failing test first, then the fix. Run both commands below before saying it works.
- Say what the plugin API cannot change. Do not fake it with a `ui.render` redraw of messages or questions.
- The app's window cannot be captured by Claude. Ask the user to check colors in a new session, and never report them as seen.

## Commands

```bash
claude plugin validate .   # manifests and hooks module, as the engine reads them
claude plugin test .       # runs every *.test.ts
```

The command has no single-test filter; the suite is one file, `hooks/register.test.ts`.

To see a change, install from this folder (`claude plugin marketplace add .`), then start a new desktop session. Do not rely on `/reload-plugins`: the app accepted the theme after a reload but the open session stayed plain. A plugin installed this way is read from the folder itself, so edits need no reinstall.

## Architecture

- `hooks/hooks.json` loads `hooks/register.ts`, which calls `$.theme.set(look)` once at `session.start`. Unloading the plugin removes the theme, so nothing has to clear it.
- `hooks/theme.ts` holds every design decision: `colors` (the app-wide palette) and `look.style` (fonts, and the heading color).
- `hooks/make-colors.js` and `.d.ts` are generated files copied from Claude Code's `plugin-authoring` skill. Never edit them. Copy them again after a Claude Code update, then rerun the tests.

## Constraints

- The plugin is named `soft-pro-theme`, not after the repo: names starting with `claude-` are reserved and fail validation.
- Never set `color` on `Text`, `UserMessage`, `AssistantMessage` or `ToolUse`. The app then paints every link, slash command and accent in that row with the same color. Change the palette's `text-primary` instead.
- The app drops a heading color under 3:1 on its lightest surface plus its hover washes. Monokai's `#ff6188` fails, so headings use a lighter pink. A test guards this.
- The app silently ignores a palette whose `problems` has a line starting `Desktop won't paint`. A lighter `surface-3` triggers it. The first test guards this; other `problems` lines are contrast notes and still paint.
- Questions, permission prompts and the message box take the palette's colors but never `style`, so their font is the app's. Inline code has no color of its own either.
- The short progress notes between steps never take `style`, so they keep the app's font and size. They are `thinking` blocks whose signature says `narration`, and the app draws them without its `data-engine-styled` mark, which every `Text` and `AssistantMessage` rule needs. They raise no `AssistantMessage` hook either. Only the palette reaches them, so they are white. Checked in app 19.39161.0; look again after an app update.
- Usage rings and meters use each role's fill, not its text stops: accent (green), warning from 75% (yellow), danger from 90% (pink). The app picks the level. Switches, checkboxes and focus rings share the accent fill, so they are green too. Accent stop 450 stays cyan because the app also tints selections and accent backgrounds with it.
- A ring's unfilled part is `border-strong`, gray stop 0 at 70%, and the palette has no name for it alone. Stop 0 is white because cyan there blurred the ring's levels; any other color also repaints main buttons, box outlines, dividers and switch knobs.
- The line beside a reply is an `AssistantMessage` shadow with no blur, moved left: `borderWidth` draws all four sides, and a `fill` drawing counts as behind the words. Tool rows and progress notes get no line.
- Message text is 15 and headings 17. The app draws body text at 14 and prose at 15, and 13 was too small for the user. `ToolUse` takes no `fontSize`, so tool rows keep the app's size.
- No setting reaches a prompt's width. The app caps it at 85% of the transcript and narrows 2 and 3 line prompts to even out their lines. The person's own Transcript width setting (768, 960 or 1280 px) is the only way to widen it.
- The design is approved: no message shapes or bubbles, white bold prompts, white replies with a gray line down the left, Monokai accents on headings, quotes and secondary text (soft sand, since full yellow was rejected as too much), code blocks, diffs, links, slash commands and status. The exact text colors are pinned through role stops 250 and 300.
- Quotes have no color of their own: they use `text-secondary` (gray stop 200, sand, which the app draws halfway to white under `contrast: 'more'`), shared with tool rows, question descriptions and the app's other secondary text. Table headers, bold text, list markers and inline code copy the reply's white, and no plugin setting reaches them.
- Decision boxes have no style of their own. Their main button is gray stop 0 (white; hover is stop 100), their second button is a faint tint of it, and their outline is stop 0 at 55% (10% without `contrast: 'more'`). Task lists and file-change boxes share that outline, as do dividers and table lines. Their text and icons only use `text-primary` and `text-secondary`, and their font is the app's. Never set stop 50 to a color: it is the white text.
