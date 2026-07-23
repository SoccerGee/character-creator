// @vitest-environment jsdom
import { describe, it, expect, vi } from 'vitest'
import { composeToken } from '../src/mini/token.js'

describe('composeToken', () => {
  it('clips a circle, strokes the ring, and returns a PNG data URL', () => {
    const calls = []
    const fakeCtx = new Proxy({}, {
      get: (_t, prop) => (...args) => { calls.push(prop); return undefined },
    })
    const out = { width: 0, height: 0, getContext: () => fakeCtx, toDataURL: () => 'data:image/png;base64,AAAA' }
    vi.spyOn(document, 'createElement').mockReturnValue(out)

    const url = composeToken({ width: 300, height: 300 }, 256)
    expect(url.startsWith('data:image/png')).toBe(true)
    expect(calls).toContain('arc')       // circular clip path
    expect(calls).toContain('stroke')    // the ring
  })
})
