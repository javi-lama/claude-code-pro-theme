import type { ThemeColors, ThemeSetArgs } from 'claude-code'

import { makeColors } from './make-colors.js'

const PINK = '#ff6188'
const ORANGE = '#fc9867'
const YELLOW = '#ffd866'
const GREEN = '#a9dc76'
const CYAN = '#78dce8'
const PURPLE = '#ab9df2'
const GRAY = '#939293'
const WHITE = '#ffffff'
const LIGHT_GRAY = '#e6e6e6' // WHITE under the pointer
// YELLOW, faded, since full yellow was too much across the app. `contrast` below
// draws it halfway to white, so this is deeper than the sand that shows.
const SAND = '#c7b57c'

// PINK is under 3:1 on the app's lightest surface, so the app refuses it as a
// heading color and draws plain text. This is the same hue, light enough to paint.
const HEADING_PINK = '#ff98ac'

// The same hues for light mode, where the bright ones would not read as text. The
// plain names color fills, such as usage rings. The INK ones color words.
const LIGHT = {
  PINK: '#cc2d60',
  YELLOW: '#e8a91c',
  GREEN: '#269d69',
  CYAN: '#1c8ca8',
  INK: '#29242a',
  INK_HOVER: '#4a444b', // INK under the pointer
  HEADING: '#d11f57', // any brighter and the app draws headings as plain text
  PINK_INK: '#c8265b',
  ORANGE_INK: '#b94c0a',
  YELLOW_INK: '#8a6400',
  GREEN_INK: '#137e47',
  CYAN_INK: '#00769d',
  PURPLE_INK: '#7058be',
  GRAY_INK: '#6a6568',
  // `contrast` below draws secondary text halfway to INK, so this is far brighter than
  // the brown sand that shows. Placeholders and muted words draw it as it is.
  SAND_INK: '#a66f00',
} as const

// Stops 250 and 300 are the ones dark mode draws text with. Pinning them keeps
// the exact hue, which makeColors would otherwise shift.
const role = (color: string) => ({ seed: color, stops: { 250: color, 300: color } })

// Light mode draws text with stop 600.
const lightRole = (color: string) => ({ seed: color, stops: { 600: color } })

// Both modes are given and neither is forced. The app keeps these colors on screens with
// no session, such as New session, but lets go of a forced mode 2 seconds after a session
// is left. A dark-only look therefore turned into the app's own light one there.
const { theme, problems } = makeColors({
  label: 'Soft Pro',
  light: {
    roles: {
      accent: {
        seed: LIGHT.CYAN,
        stops: { 400: LIGHT.GREEN, 450: LIGHT.CYAN, 600: LIGHT.CYAN_INK },
        fillShade: 400,
      },
      danger: { seed: LIGHT.PINK, stops: { 450: LIGHT.PINK, 600: LIGHT.PINK_INK }, fillShade: 450 },
      success: lightRole(LIGHT.GREEN_INK),
      warning: { seed: LIGHT.YELLOW, stops: { 200: LIGHT.YELLOW, 600: LIGHT.ORANGE_INK }, fillShade: 200 },
      pro: lightRole(LIGHT.PURPLE_INK),
    },
    gray: {
      anchors: {
        'surface-0': '#f7f1ef',
        'surface-1': '#fbf6f4',
        'surface-2': '#fefbfa',
        'surface-3': '#fefbfa',
        'text-primary': LIGHT.INK,
        'text-secondary': '#5b565a',
        'text-muted': LIGHT.GRAY_INK,
      },
      // 750 is the main button under the pointer, and 600 is text-secondary.
      stops: { 600: LIGHT.SAND_INK, 750: LIGHT.INK_HOVER },
    },
    git: {
      added: LIGHT.GREEN_INK,
      removed: LIGHT.PINK_INK,
      modified: LIGHT.YELLOW_INK,
      merged: LIGHT.PURPLE_INK,
      closed: LIGHT.PINK_INK,
      conflicting: LIGHT.ORANGE_INK,
      draft: LIGHT.GRAY_INK,
    },
  },
  dark: {
    // Each role also has a fill, which usage rings and meters use: accent, then warning
    // from 75% and danger from 90%. `fillShade` names the fill's stop. Links use 250 and
    // 300, so they stay cyan.
    roles: {
      accent: { seed: CYAN, stops: { 250: CYAN, 300: CYAN, 400: GREEN, 450: CYAN }, fillShade: 400 },
      danger: { seed: PINK, stops: { 250: PINK, 300: PINK }, fillShade: 300 },
      success: role(GREEN),
      warning: { seed: ORANGE, stops: { 200: YELLOW, 250: ORANGE, 300: ORANGE }, fillShade: 200 },
      pro: role(PURPLE),
    },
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
      // 0 and 100: the main button and its hover. The unfilled part of usage rings,
      // borders, dividers and the second button are tints of 0, so a color here shows
      // behind the ring's green, yellow and red. Text is 50.
      // 200: text-secondary, which is quotes, tool rows and other secondary text.
      stops: { 0: WHITE, 100: LIGHT_GRAY, 200: SAND },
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
  // The app has no light Monokai. Pierre Light is the nearest: pink keywords, green strings,
  // purple functions and cyan numbers.
  codeTheme: { light: 'pierre-light', dark: 'monokai' },
  // Draws box outlines, such as task lists, file changes and decisions, at 55% of
  // stop 0 instead of 10%. It also lightens secondary text a little.
  contrast: 'more',
})

// `text-user-message` is the one name a rule can use that has its own color in each mode
// and that nothing else draws with. Prompts skip it because their rule sets a background.
export const colors: ThemeColors = {
  ...theme,
  inputs: {
    light: { ...theme.inputs.light, 'text-user-message': LIGHT.HEADING },
    dark: { ...theme.inputs.dark, 'text-user-message': HEADING_PINK },
  },
}

export { problems }

// Only Heading names a color. A `color` on any other rule also repaints the links,
// slash commands and accents inside that row, so their white comes from the palette.
export const look: ThemeSetArgs = {
  colors,
  style: {
    Text: { fontFamily: ['code'], fontSize: 15, lineHeight: 24 },
    Heading: { fontFamily: ['code'], fontSize: 17, lineHeight: 26, fontWeight: 'bold', color: 'text-user-message' },
    UserMessage: {
      fontWeight: 'bold',
      backgroundColor: 'transparent',
      radius: 0,
      padding: 0,
      shadow: 'none',
    },
    // The line down the left of a reply. `borderWidth` draws all four sides, so this is a
    // shadow with no blur that shows only to the left. The app draws no line beside
    // tool rows or the short notes between steps.
    AssistantMessage: {
      radius: 0,
      padding: 0,
      paddingLeft: 14,
      shadow: { x: -2, color: GRAY },
    },
    ToolUse: { fontFamily: ['code'] },
  },
}
