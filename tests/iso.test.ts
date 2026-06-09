import { describe, it, expect } from 'vitest'
import { worldToScreen, screenToWorld, formatMoney, formatPopulation, clamp, lerp } from '../src/utils/iso'
import { TILE_W, TILE_H } from '../src/game/constants'

describe('worldToScreen', () => {
  it('converts origin to offset', () => {
    const { x, y } = worldToScreen(0, 0, 100, 200)
    expect(x).toBe(100)
    expect(y).toBe(200)
  })

  it('converts (1,0) correctly', () => {
    const { x, y } = worldToScreen(1, 0, 0, 0)
    expect(x).toBe(TILE_W / 2)
    expect(y).toBe(TILE_H / 2)
  })

  it('converts (0,1) correctly', () => {
    const { x, y } = worldToScreen(0, 1, 0, 0)
    expect(x).toBe(-TILE_W / 2)
    expect(y).toBe(TILE_H / 2)
  })

  it('converts (1,1) to center-bottom', () => {
    const { x, y } = worldToScreen(1, 1, 0, 0)
    expect(x).toBe(0)
    expect(y).toBe(TILE_H)
  })
})

describe('screenToWorld', () => {
  it('round-trips origin', () => {
    const { x, y } = screenToWorld(0, 0, 0, 0)
    expect(x).toBe(0)
    expect(y).toBe(0)
  })

  it('round-trips (2,3) within rounding error', () => {
    const screen = worldToScreen(2, 3, 0, 0)
    // screenToWorld on the center of the tile
    const cx = screen.x
    const cy = screen.y + TILE_H / 2
    const world = screenToWorld(cx, cy, 0, 0)
    expect(world.x).toBe(2)
    expect(world.y).toBe(3)
  })
})

describe('formatMoney', () => {
  it('formats millions', () => expect(formatMoney(1_500_000)).toBe('$1.5M'))
  it('formats thousands', () => expect(formatMoney(5_000)).toBe('$5.0K'))
  it('formats small', () => expect(formatMoney(500)).toBe('$500'))
  it('formats negative', () => expect(formatMoney(-2_000)).toBe('$-2.0K'))
})

describe('formatPopulation', () => {
  it('formats millions', () => expect(formatPopulation(2_000_000)).toBe('2.0M'))
  it('formats thousands', () => expect(formatPopulation(10_000)).toBe('10.0K'))
  it('formats small', () => expect(formatPopulation(42)).toBe('42'))
})

describe('clamp', () => {
  it('clamps to min', () => expect(clamp(-5, 0, 10)).toBe(0))
  it('clamps to max', () => expect(clamp(15, 0, 10)).toBe(10))
  it('passes through middle', () => expect(clamp(5, 0, 10)).toBe(5))
})

describe('lerp', () => {
  it('returns a at t=0', () => expect(lerp(0, 100, 0)).toBe(0))
  it('returns b at t=1', () => expect(lerp(0, 100, 1)).toBe(100))
  it('returns midpoint at t=0.5', () => expect(lerp(0, 100, 0.5)).toBe(50))
})
