import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'
import { TICK_MS } from '@/game/constants'

export function useGameLoop(): void {
  const tick = useGameStore((s) => s.tick)
  const speed = useGameStore((s) => s.speed)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
    if (speed === 'paused') return

    const ms = speed === 'fast' ? Math.floor(TICK_MS / 3) : TICK_MS
    intervalRef.current = setInterval(() => {
      tick()
    }, ms)

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
    }
  }, [tick, speed])
}
