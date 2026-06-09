import { useEffect, useRef, useCallback } from 'react'
import { useGameStore } from '@/store/gameStore'
import { useCanvasInput } from '@/hooks/useCanvasInput'
import { renderWorld, getInitialOffset } from '@/game/IsoRenderer'

export function GameCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const world = useGameStore((s) => s.world)
  const stats = useGameStore((s) => s.stats)
  const showZones = useGameStore((s) => s.showZones)
  const zoom = useGameStore((s) => s.zoom)
  const offsetX = useGameStore((s) => s.offsetX)
  const offsetY = useGameStore((s) => s.offsetY)
  const setOffset = useGameStore((s) => s.setOffset)

  const {
    hoverTile,
    onMouseMove,
    onMouseDown,
    onMouseUp,
    onMouseLeave,
    onWheel,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  } = useCanvasInput()

  // Set initial offset once canvas is mounted
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const { x, y } = getInitialOffset(canvas.width, canvas.height)
    setOffset(x, y)
  }, [setOffset])

  const resize = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    canvas.width = canvas.parentElement?.clientWidth ?? window.innerWidth
    canvas.height = canvas.parentElement?.clientHeight ?? window.innerHeight
  }, [])

  useEffect(() => {
    resize()
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [resize])

  // Render loop
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animId: number
    const frame = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      // Sky gradient
      const grad = ctx.createLinearGradient(0, 0, 0, canvas.height)
      const isNight = stats.timeOfDay < 6 || stats.timeOfDay >= 20
      if (isNight) {
        grad.addColorStop(0, '#0f0c29')
        grad.addColorStop(1, '#302b63')
      } else if (stats.timeOfDay < 8 || stats.timeOfDay >= 18) {
        grad.addColorStop(0, '#ff9a56')
        grad.addColorStop(1, '#ffcb77')
      } else {
        grad.addColorStop(0, '#0ea5e9')
        grad.addColorStop(1, '#7dd3fc')
      }
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      renderWorld(ctx, world, {
        offsetX,
        offsetY,
        zoom,
        hoverTile,
        showZones,
        stats,
      })

      animId = requestAnimationFrame(frame)
    }
    animId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(animId)
  }, [world, stats, zoom, offsetX, offsetY, hoverTile, showZones])

  return (
    <canvas
      ref={canvasRef}
      className="block w-full h-full cursor-crosshair touch-none"
      onMouseMove={onMouseMove}
      onMouseDown={onMouseDown}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseLeave}
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    />
  )
}
