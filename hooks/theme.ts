import type { ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const PINK = '#ff6188'
const ORANGE = '#fc9867'
const YELLOW = '#ffd866'
const GREEN = '#a9dc76'
const CYAN = '#78dce8'
const PURPLE = '#ab9df2'
const GRAY = '#939293'
const WHITE = '#ffffff'
const LIGHT_CYAN = '#a5e8f0' // CYAN under the pointer
// YELLOW, faded, since full yellow was too much across the app. `contrast` below
// draws it halfway to white, so this is deeper than the sand that shows.
const SAND = '#c7b57c'

// PINK is under 3:1 on the app's lightest surface, so the app refuses it as a
// heading color and draws plain text. This is the same hue, light enough to paint.
const HEADING_PINK = '#ff98ac'

// Stops 250 and 300 are the ones dark mode draws text with. Pinning them keeps
// the exact hue, which makeColors would otherwise shift.
const role = (color: string) => ({ seed: color, stops: { 250: color, 300: color } })

export const { theme: colors, problems } = makeColors({
  label: 'Soft Pro',
  only: 'dark',
  roles: {
    accent: role(CYAN),
    danger: role(PINK),
    success: role(GREEN),
    warning: role(ORANGE),
    pro: role(PURPLE),
  },
  dark: {
    gray: {
      anchors: {
        'surface-0': '#2d2a2e',
        'surface-1': '#312e32',
        'surface-2': '#363337',
        'surface-3': '#383539', // any lighter and the app may refuse the theme
        'text-primary': WHITE,
        'text-secondary': '#c1c0c0',
        'text-muted': GRAY,
      },
      // Single stops, since an anchor would also tint the grays around it.
      // 0 and 100: the main button and its hover. Borders, dividers and the second
      // button are faint tints of 0. Text is 50, so it stays white.
      // 200: text-secondary, which is quotes, tool rows and other secondary text.
      stops: { 0: CYAN, 100: LIGHT_CYAN, 200: SAND },
    },
    git: {
      added: GREEN,
      removed: PINK,
      modified: YELLOW,
      merged: PURPLE,
      closed: PINK,
      conflicting: ORANGE,
      draft: GRAY,
    },
  },
  codeTheme: { dark: 'monokai' },
  // Draws box outlines, such as task lists, file changes and decisions, at 55% of
  // stop 0 instead of 10%. It also lightens secondary text a little.
  contrast: 'more',
})

// Only Heading names a color. A `color` on any other rule also repaints the links,
// slash commands and accents inside that row, so their white comes from the palette.
export const look: ThemeSetArgs = {
  colors,
  style: {
    Text: { fontFamily: ['code'], fontSize: 13, lineHeight: 22 },
    Heading: { fontFamily: ['code'], fontSize: 15, lineHeight: 24, fontWeight: 'bold', color: HEADING_PINK },
    UserMessage: {
      fontWeight: 'bold',
      backgroundColor: 'transparent',
      radius: 0,
      padding: 0,
      shadow: 'none',
    },
    ToolUse: { fontFamily: ['code'] },
  },
}
