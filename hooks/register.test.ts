import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { checkColors } from './make-colors.js'
import { colors, look, problems } from './theme'

type Rgb = readonly [number, number, number]

const rgb = (color: string): Rgb => {
  const n = Number.parseInt(color.slice(1), 16)

  return [n >> 16, (n >> 8) & 255, n & 255]
}

const luminance = (color: Rgb) => {
  const [r, g, b] = color.map(value => {
    const s = value / 255

    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const contrast = (text: Rgb, ground: Rgb) => (luminance(text) + 0.05) / (luminance(ground) + 0.05)

const ratio = (a: Rgb, b: Rgb) => Math.max(contrast(a, b), contrast(b, a))

const mix = (ground: Rgb, ink: Rgb, alpha: number): Rgb => [
  ground[0] + (ink[0] - ground[0]) * alpha,
  ground[1] + (ink[1] - ground[1]) * alpha,
  ground[2] + (ink[2] - ground[2]) * alpha,
]

// The palette's color for a name, or a mid gray that fails every contrast check.
const paint = (mode: 'light' | 'dark', name: string) => rgb(colors.inputs[mode]?.[name] ?? '#808080')

// The grays each mode draws its four surfaces with, and the ink of its washes.
const MODES = {
  light: { surfaces: ['gray-20', 'gray-10', 'gray-0'], ink: 'gray-900', hover: 0.05, text: 'gray-900' },
  dark: { surfaces: ['gray-900', 'gray-850', 'gray-830', 'gray-800'], ink: 'gray-0', hover: 0.075, text: 'gray-50' },
} as const

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('the app accepts the palette', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  expect(checkColors(colors).filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
})

test('the look holds on screens with no session, in either mode', () => {
  // The app keeps the colors after a session is left, but forces a mode for 2 seconds
  // only. A look with one mode, or one that names a mode, then falls back to the app's
  // own colors on the New session screen.
  expect(Object.keys(colors.inputs.light ?? {}).length > 0).toBe(true)
  expect(Object.keys(colors.inputs.light ?? {}).sort()).toEqual(Object.keys(colors.inputs.dark ?? {}).sort())
  expect(look.overrideColorScheme).toBeUndefined()
  expect(Object.keys(colors.codeTheme ?? {}).sort()).toEqual(['dark', 'light'])
})

test('light mode words stay readable on every surface', () => {
  const words = {
    'gray-900': 7, // text-primary
    'gray-600': 3.6, // placeholders. Secondary text is darker, see the sand test
    'gray-400': 4.5, // text-muted
    'role-accent-600': 4.5, // links
    'role-danger-600': 4.5,
    'role-success-600': 4.5,
    'role-warning-600': 4.5,
    'role-pro-600': 4.5,
  }

  for (const [name, least] of Object.entries(words)) {
    for (const surface of MODES.light.surfaces) {
      expect(`${name} on ${surface}: ${ratio(paint('light', name), paint('light', surface)) >= least}`).toBe(
        `${name} on ${surface}: true`,
      )
    }
  }
})

test('light mode keeps the roles of dark mode', () => {
  const light = colors.inputs.light ?? {}

  // Rings: green, yellow, then red. Links are cyan, not the fill's green.
  expect(light['role-accent-fill']).toBe('#269d69')
  expect(light['role-warning-fill']).toBe('#e8a91c')
  expect(light['role-danger-fill']).toBe('#cc2d60')
  expect(light['role-accent-600']).toBe('#00769d')
  expect(light['text-user-message']).toBe('#d11f57')
})

test('light mode code has pink keywords and green strings, as dark mode does', () => {
  // One Light has purple keywords and faint comments.
  expect(colors.codeTheme).toEqual({ light: 'pierre-light', dark: 'monokai' })
})

test('sand still reads as a color in light mode', () => {
  // Under `contrast: 'more'` the app draws secondary text halfway to text-primary. That
  // is white in dark mode but near-black in light mode, which hides a muted sand.
  const shown = mix(paint('light', 'gray-600'), paint('light', 'gray-900'), 0.5)

  expect(Math.max(...shown) - Math.min(...shown) >= 50).toBe(true)
  expect(ratio(shown, paint('light', 'gray-20')) >= 4.5).toBe(true)
})

test('replies, prompts and questions share one white', () => {
  // gray-50 is the palette's text-primary in dark mode.
  expect(colors.inputs.dark?.['gray-50']).toBe('#ffffff')
})

test('quotes draw in a soft sand', () => {
  // gray-200 is the palette's text-secondary in dark mode, which quotes use. The app draws it
  // halfway to white under `contrast: 'more'`, so this is deeper than what shows.
  expect(colors.inputs.dark?.['gray-200']).toBe('#c7b57c')
})

test('the ring base and main button are white, with readable dark text', () => {
  // In dark mode the button is gray-0, or gray-100 under the pointer, with
  // gray-900 text. The unfilled part of a usage ring, borders and the second
  // button are tints of gray-0, so they cannot have a color of their own.
  const dark = colors.inputs.dark ?? {}
  const label = rgb(dark['gray-900'] ?? '#ffffff')

  expect(dark['gray-0']).toBe('#ffffff')
  expect(dark['gray-100']).toBe('#e6e6e6')
  expect(contrast(rgb(dark['gray-0'] ?? '#000000'), label) >= 4.5).toBe(true)
  expect(contrast(rgb(dark['gray-100'] ?? '#000000'), label) >= 4.5).toBe(true)
})

test('usage rings and meters go green, yellow, then red', () => {
  // The app picks the fill by level: accent under 75%, warning from 75%, danger from 90%.
  const dark = colors.inputs.dark ?? {}

  expect(dark['role-accent-fill']).toBe('#a9dc76')
  expect(dark['role-warning-fill']).toBe('#ffd866')
  expect(dark['role-danger-fill']).toBe('#ff6188')
})

test('links and accents stay cyan under the green fill', () => {
  expect(colors.inputs.dark?.['role-accent-250']).toBe('#78dce8')
  expect(colors.inputs.dark?.['role-accent-300']).toBe('#78dce8')
})

test('words on a colored fill stay readable, also under the pointer', () => {
  for (const mode of ['light', 'dark'] as const) {
    for (const name of ['accent', 'warning', 'danger']) {
      for (const fill of [`role-${name}-fill`, `role-${name}-fill-hover`]) {
        expect(`${mode} ${fill}: ${ratio(paint(mode, `role-${name}-on`), paint(mode, fill)) >= 4.5}`).toBe(
          `${mode} ${fill}: true`,
        )
      }
    }
  }
})

test('replies have a line down their left side, and prompts have none', () => {
  const reply = [look.style?.AssistantMessage].flat()[0]
  const shadow = reply?.shadow

  // A shadow with no blur, moved left, is the one way to draw a single side.
  expect(typeof shadow === 'object' && (shadow.x ?? 0) < 0 && !shadow.y && !shadow.blur).toBe(true)
  expect((reply?.paddingLeft ?? 0) > 0).toBe(true)
  expect([look.style?.UserMessage].flat()[0]?.shadow).toBe('none')
})

test('the line beside replies shows in both modes', () => {
  const shadow = [look.style?.AssistantMessage].flat()[0]?.shadow
  const line = rgb(typeof shadow === 'object' ? shadow.color : '#808080')

  expect(ratio(line, paint('light', 'gray-10')) >= 2.5).toBe(true)
  expect(ratio(line, paint('dark', 'gray-850')) >= 2.5).toBe(true)
})

test('boxes ask for the stronger border', () => {
  // Without it the app draws box outlines at 10% of gray-0, which barely shows.
  expect(colors.contrast).toBe('more')
})

test('no row sets a color, which would repaint its links and slash commands', () => {
  const { Text, UserMessage, AssistantMessage, ToolUse } = look.style ?? {}
  const rules = [Text, UserMessage, AssistantMessage, ToolUse].flat()

  expect(rules.filter(rule => rule !== undefined && 'color' in rule)).toEqual([])
})

test('the app paints the heading color in both modes', () => {
  // A raw color would be the same in both modes, and the app refuses it in one. The
  // app lays three washes over each surface: the prompt bubble (5%), the hover, and 10%
  // of the reply's text color. It then draws headings as plain text if their color is
  // under 3:1 on any of them. The least here leaves a little room for rounding.
  expect(look.style?.Heading?.color).toBe('text-user-message')

  for (const mode of ['light', 'dark'] as const) {
    const { surfaces, ink, hover, text } = MODES[mode]
    const heading = paint(mode, 'text-user-message')

    for (const surface of surfaces) {
      const bubble = mix(paint(mode, surface), paint(mode, ink), 0.05)
      const ground = mix(mix(bubble, paint(mode, ink), hover), paint(mode, text), 0.1)

      expect(`${mode} ${surface}: ${ratio(heading, ground) >= 3.05}`).toBe(`${mode} ${surface}: true`)
    }
  }
})

test('the heading color stays off prompts', () => {
  // `text-user-message` also colors a prompt whose rule has no background of its own.
  const prompts = [look.style?.UserMessage].flat()

  expect(prompts.every(rule => rule?.backgroundColor !== undefined)).toBe(true)
})

test('words are no smaller than the app\'s own, and headings are larger', () => {
  // The app draws body text at 14 and prose at 15.
  const { Text, Heading } = look.style ?? {}

  expect((Text?.fontSize ?? 0) >= 15).toBe(true)
  expect((Heading?.fontSize ?? 0) > (Text?.fontSize ?? 0)).toBe(true)
})

test('a session start sets the look once', async ($, on) => {
  const sets: ThemeSetArgs[] = []
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('theme.set', (_, e) => {
    sets.push(e)

    return { value: { isDrawn: true, requestId: 'theme' } }
  })

  await $.session.start(START)

  expect(sets.length).toBe(1)
  expect(sets[0]?.style).toEqual(look.style)
  expect(sets[0]?.colors).toEqual(colors)
})
