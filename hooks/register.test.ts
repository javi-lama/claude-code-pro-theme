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

const wash = ([r, g, b]: Rgb, alpha: number): Rgb => [
  r + (255 - r) * alpha,
  g + (255 - g) * alpha,
  b + (255 - b) * alpha,
]

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('the app accepts the palette', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  expect(checkColors(colors).filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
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

test('the main button is cyan with readable dark text', () => {
  // In dark mode the button is gray-0, or gray-100 under the pointer, with
  // gray-900 text. Borders and the second button are faint tints of gray-0.
  const dark = colors.inputs.dark ?? {}
  const label = rgb(dark['gray-900'] ?? '#ffffff')

  expect(dark['gray-0']).toBe('#78dce8')
  expect(contrast(rgb(dark['gray-0'] ?? '#000000'), label) >= 4.5).toBe(true)
  expect(contrast(rgb(dark['gray-100'] ?? '#000000'), label) >= 4.5).toBe(true)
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

test('the app paints the heading color', () => {
  // gray-800 is surface-3, the lightest surface. The app lays its 7.5% hover
  // wash and a 10% wash of the text over it, then refuses a color under 3:1.
  const lightest = rgb(colors.inputs.dark?.['gray-800'] ?? '#ffffff')
  const ground = wash(wash(lightest, 0.075), 0.1)

  expect(contrast(rgb(look.style?.Heading?.color ?? '#000000'), ground) >= 3).toBe(true)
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
  expect(sets[0]?.colors?.inputs.light).toBeUndefined()
})
