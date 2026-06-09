import { useEffect, useRef } from 'react'
import { useGameStore } from '@/store/gameStore'
import { WORLD_SIZE } from '@/game/constants'

const MINI_SCALE = 4

const TILE_COLOR: Record<string, string> = {
  grass: '#4ade80',
  water: '#38bdf8',
  sand: '#fde68a',
  tree: '#16a34a',
  road_h: '#64748b',
  road_v: '#64748b',
  road_cross: '#64748b',
  road_t_n: '#64748b',
  road_t_s: '#64748b',
  road_t_e: '#64748b',
  road_t_w: '#64748b',
  road_corner_ne: '#64748b',
  road_corner_nw: '#64748b',
  road_corner_se: '#64748b',
  road_corner_sw: '#64748b',
  house_1: '#f97316',
  house_2: '#3b82f6',
  apartment: '#8b5cf6',
  skyscraper: '#06b6d4',
  shop: '#f59e0b',
  office: '#10b981',
  mall: '#ec4899',
  factory: '#6b7280',
  warehouse: '#9ca3af',
  park: '#22c55e',
  fire_station: '#dc2626',
  police: '#2563eb',
  hospital: '#16a34a',
  power_plant: '#eab308',
}

export function MiniMap() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const world = useGameStore((s) => s.world)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)

    for (let x = 0; x < WORLD_SIZE; x++) {
      for (let y = 0; y < WORLD_SIZE; y++) {
        const tile = world[x]?.[y]
        if (!tile) continue
        ctx.fillStyle = TILE_COLOR[tile.type] ?? '#4ade80'
        ctx.fillRect(x * MINI_SCALE, y * MINI_SCALE, MINI_SCALE, MINI_SCALE)
      }
    }
  }, [world])

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        left: 96,
        borderRadius: 10,
        overflow: 'hidden',
        border: '1px solid rgba(255,255,255,0.15)',
        background: 'rgba(10,14,26,0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 20,
        boxShadow: '0 4px 20px rgba(0,0,0,0.4)',
      }}
    >
      <div style={{ padding: '4px 8px', fontSize: 10, color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: 1, borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        Mini Map
      </div>
      <canvas
        ref={canvasRef}
        width={WORLD_SIZE * MINI_SCALE}
        height={WORLD_SIZE * MINI_SCALE}
        style={{ display: 'block' }}
      />
    </div>
  )
}
