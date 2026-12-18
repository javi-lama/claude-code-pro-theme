# claude-code-pro-theme

Soft Pro: a near-dark Monokai theme for the Claude Code desktop app. Code font in the conversation, white prompts and replies, pink headings, and the Monokai colors kept for code blocks, diffs, links, slash commands and status.

It sets the theme once when a session starts. It adds no animation, no background work and no tokens.

## Install

```bash
claude plugin marketplace add javi-lama/claude-code-pro-theme
claude plugin install soft-pro-theme@soft-pro-theme
```

Then start a new session in the desktop app.

## Turn it off and on

```bash
claude plugin disable soft-pro-theme@soft-pro-theme
claude plugin enable soft-pro-theme@soft-pro-theme
```

Start a new session to see the change.

## Limits

- Dark mode only. Terminal sessions keep their own colors.
- The app decides which code font it uses, and where messages sit.
- Questions, permission prompts and the message box take the theme's colors but keep the app's font.
- The short progress notes Claude writes between steps are white but keep the app's font. The app does not let a theme style them.
- Table headers, bold text, list markers and inline code stay white, and code blocks keep the app's layout.
- Main buttons are white across the app. Boxes, such as task lists, file changes and decisions, have a light gray outline. Usage rings share that base color, so it cannot be set alone.
- Usage rings go green, yellow from 75% and red from 90%. Switches and checkboxes share the green.
- Replies have a gray line down the left. Tool rows and progress notes do not.
- A theme cannot widen prompts. Set Transcript width to Wide in the app's appearance settings instead.
- Quotes are a soft sand, and so are tool rows, question descriptions and other secondary text, which share one color.

An unofficial theme, not affiliated with Anthropic or Monokai.
