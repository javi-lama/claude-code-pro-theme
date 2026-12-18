import type { Register } from 'claude-code'

import { colors, look } from './theme'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.theme.set(look)
    } catch (error) {
      // Older builds refuse `style`: keep the colors.
      $.ui.log(String(error))
      await $.theme.set({ colors })
    }

    return next(e)
  })
}
