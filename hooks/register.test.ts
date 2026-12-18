import type { ThemeSetArgs } from 'claude-code'
import { expect, test } from 'claude-code/testing'

import { checkColors } from './make-colors.js'
import { colors, look, problems } from './theme'

const START = { cwd: '/', surface: 'desktop', isInteractive: true } as const

test('the app accepts the palette', () => {
  expect(problems.filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
  expect(checkColors(colors).filter(line => line.startsWith("Desktop won't paint"))).toEqual([])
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
