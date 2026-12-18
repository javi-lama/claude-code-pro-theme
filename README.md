# claude-code-pro-theme

Soft Pro: a near-dark Monokai theme for the Claude Code desktop app. Code font throughout, white prompts, pink headings, and the Monokai colors kept for code, diffs, links and status.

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
- Permission prompts, the message box and the layout of code blocks keep the app's look.

An unofficial theme, not affiliated with Anthropic or Monokai.
