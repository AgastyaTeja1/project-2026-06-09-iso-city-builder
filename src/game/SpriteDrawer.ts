import type { TileType } from '@/types/game'
import { TILE_W, TILE_H, TILE_DEPTH, SEASON_COLORS } from './constants'

type Season = 'spring' | 'summer' | 'autumn' | 'winter'

// Draw the diamond-shaped ground tile
function drawGround(ctx: CanvasRenderingContext2D, sx: number, sy: number, fill: string): void {
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2)
  ctx.lineTo(sx, sy + TILE_H)
  ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2)
  ctx.closePath()
  ctx.fillStyle = fill
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.15)'
  ctx.lineWidth = 0.5
  ctx.stroke()
}

// Draw a box on top of the ground tile (for buildings)
function drawBox(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  height: number,
  topColor: string,
  leftColor: string,
  rightColor: string
): void {
  const tx = sx
  const ty = sy - height

  // Top face
  ctx.beginPath()
  ctx.moveTo(tx, ty)
  ctx.lineTo(tx + TILE_W / 2, ty + TILE_H / 2)
  ctx.lineTo(tx, ty + TILE_H)
  ctx.lineTo(tx - TILE_W / 2, ty + TILE_H / 2)
  ctx.closePath()
  ctx.fillStyle = topColor
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.2)'
  ctx.lineWidth = 0.5
  ctx.stroke()

  // Left face
  ctx.beginPath()
  ctx.moveTo(tx - TILE_W / 2, ty + TILE_H / 2)
  ctx.lineTo(tx, ty + TILE_H)
  ctx.lineTo(tx, ty + TILE_H + height)
  ctx.lineTo(tx - TILE_W / 2, ty + TILE_H / 2 + height)
  ctx.closePath()
  ctx.fillStyle = leftColor
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.3)'
  ctx.lineWidth = 0.5
  ctx.stroke()

  // Right face
  ctx.beginPath()
  ctx.moveTo(tx, ty + TILE_H)
  ctx.lineTo(tx + TILE_W / 2, ty + TILE_H / 2)
  ctx.lineTo(tx + TILE_W / 2, ty + TILE_H / 2 + height)
  ctx.lineTo(tx, ty + TILE_H + height)
  ctx.closePath()
  ctx.fillStyle = rightColor
  ctx.fill()
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'
  ctx.lineWidth = 0.5
  ctx.stroke()
}

// Draw windows on the right face of a box
function drawWindows(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  height: number,
  rows: number,
  cols: number,
  lit: boolean
): void {
  const winColor = lit ? '#fef08a' : '#1e293b'
  const baseX = sx
  const baseY = sy + TILE_H - height
  const faceW = TILE_W / 2
  const faceH = height

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const t = (r + 0.3) / rows
      const t2 = (r + 0.7) / rows
      const u = (c + 0.3) / cols
      const u2 = (c + 0.7) / cols

      const x1 = baseX + u * (faceW / 2) - t * (faceW / 2) + faceW / 4 - faceW / 4
      const y1 = baseY + t * faceH + r * 0

      ctx.beginPath()
      ctx.rect(
        baseX + u * faceW * 0.5 - faceW * 0.25,
        baseY + t * faceH,
        (u2 - u) * faceW * 0.5,
        (t2 - t) * faceH
      )
      ctx.fillStyle = Math.random() < 0.2 && !lit ? '#374151' : winColor
      ctx.fill()
      void x1
      void y1
    }
  }
}

export function drawTile(
  ctx: CanvasRenderingContext2D,
  type: TileType,
  sx: number,
  sy: number,
  season: Season,
  isNight: boolean,
  hasPower: boolean,
  highlighted: boolean
): void {
  const colors = SEASON_COLORS[season]
  const grassColor = colors.grass
  const treeColor = colors.tree
  const lit = isNight && hasPower

  if (highlighted) {
    ctx.save()
    ctx.globalAlpha = 0.6
  }

  switch (type) {
    case 'grass':
      drawGround(ctx, sx, sy, grassColor)
      break

    case 'water': {
      const waterHue = isNight ? '#1e3a5f' : '#38bdf8'
      drawGround(ctx, sx, sy, waterHue)
      // Water shimmer
      ctx.beginPath()
      ctx.moveTo(sx - 8, sy + TILE_H / 2 + 2)
      ctx.lineTo(sx + 8, sy + TILE_H / 2 + 4)
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'
      ctx.lineWidth = 1.5
      ctx.stroke()
      break
    }

    case 'sand':
      drawGround(ctx, sx, sy, '#fde68a')
      break

    case 'tree': {
      drawGround(ctx, sx, sy, grassColor)
      // Trunk
      ctx.fillStyle = '#78350f'
      ctx.fillRect(sx - 3, sy + TILE_H / 2 - 10, 6, 16)
      // Canopy
      ctx.beginPath()
      ctx.arc(sx, sy + TILE_H / 2 - 12, 12, 0, Math.PI * 2)
      ctx.fillStyle = treeColor
      ctx.fill()
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'
      ctx.lineWidth = 0.5
      ctx.stroke()
      break
    }

    case 'road_h':
    case 'road_v':
    case 'road_cross':
    case 'road_t_n':
    case 'road_t_s':
    case 'road_t_e':
    case 'road_t_w':
    case 'road_corner_ne':
    case 'road_corner_nw':
    case 'road_corner_se':
    case 'road_corner_sw':
      drawGround(ctx, sx, sy, '#475569')
      // Road markings
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1
      ctx.setLineDash([4, 6])
      ctx.beginPath()
      ctx.moveTo(sx - 10, sy + TILE_H / 2)
      ctx.lineTo(sx + 10, sy + TILE_H / 2)
      ctx.stroke()
      ctx.setLineDash([])
      break

    case 'house_1': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 22, '#fed7aa', '#ea580c', '#c2410c')
      // Roof triangle indicator
      ctx.fillStyle = '#9f1239'
      ctx.beginPath()
      ctx.moveTo(sx, sy - 22)
      ctx.lineTo(sx - 14, sy - 10)
      ctx.lineTo(sx + 14, sy - 10)
      ctx.closePath()
      ctx.fill()
      // Window
      ctx.fillStyle = lit ? '#fef08a' : '#1e293b'
      ctx.fillRect(sx - 6, sy - 20, 8, 6)
      break
    }

    case 'house_2': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 28, '#bfdbfe', '#2563eb', '#1d4ed8')
      ctx.fillStyle = '#7c3aed'
      ctx.beginPath()
      ctx.moveTo(sx, sy - 28)
      ctx.lineTo(sx - 16, sy - 14)
      ctx.lineTo(sx + 16, sy - 14)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = lit ? '#fef08a' : '#1e293b'
      ctx.fillRect(sx - 8, sy - 26, 8, 6)
      ctx.fillRect(sx + 2, sy - 26, 8, 6)
      break
    }

    case 'apartment': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 50, '#e2e8f0', '#64748b', '#475569')
      drawWindows(ctx, sx, sy, 50, 5, 3, lit)
      break
    }

    case 'skyscraper': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 90, '#bae6fd', '#0284c7', '#0369a1')
      drawWindows(ctx, sx, sy, 90, 10, 4, lit)
      // Antenna
      ctx.strokeStyle = '#94a3b8'
      ctx.lineWidth = 1.5
      ctx.beginPath()
      ctx.moveTo(sx, sy - 90)
      ctx.lineTo(sx, sy - 110)
      ctx.stroke()
      if (lit) {
        ctx.fillStyle = '#ef4444'
        ctx.beginPath()
        ctx.arc(sx, sy - 110, 3, 0, Math.PI * 2)
        ctx.fill()
      }
      break
    }

    case 'shop': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 24, '#fef3c7', '#d97706', '#b45309')
      // Shop sign
      ctx.fillStyle = '#f59e0b'
      ctx.fillRect(sx - 10, sy - 28, 20, 6)
      ctx.fillStyle = '#1c1917'
      ctx.font = '5px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('SHOP', sx, sy - 23)
      // Window
      ctx.fillStyle = lit ? '#fef08a' : '#1e293b'
      ctx.fillRect(sx - 8, sy - 18, 16, 10)
      break
    }

    case 'office': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 55, '#d1fae5', '#059669', '#047857')
      drawWindows(ctx, sx, sy, 55, 6, 3, lit)
      break
    }

    case 'mall': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 40, '#fce7f3', '#db2777', '#be185d')
      drawWindows(ctx, sx, sy, 40, 3, 5, lit)
      ctx.fillStyle = '#f9a8d4'
      ctx.font = 'bold 6px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('MALL', sx, sy - 42)
      break
    }

    case 'factory': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 35, '#d1d5db', '#4b5563', '#374151')
      // Chimney
      ctx.fillStyle = '#6b7280'
      ctx.fillRect(sx - 8, sy - 55, 10, 25)
      ctx.fillRect(sx + 4, sy - 50, 8, 20)
      // Smoke
      ctx.beginPath()
      ctx.arc(sx - 3, sy - 57, 5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(100,100,100,0.4)'
      ctx.fill()
      break
    }

    case 'warehouse': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 25, '#e5e7eb', '#6b7280', '#4b5563')
      // Garage door lines
      ctx.strokeStyle = '#374151'
      ctx.lineWidth = 1
      for (let i = 0; i < 4; i++) {
        ctx.beginPath()
        ctx.moveTo(sx - 8, sy - 8 + i * 4)
        ctx.lineTo(sx + 8, sy - 8 + i * 4)
        ctx.stroke()
      }
      break
    }

    case 'park': {
      drawGround(ctx, sx, sy, '#86efac')
      // Fountain
      ctx.beginPath()
      ctx.arc(sx, sy + TILE_H / 2, 8, 0, Math.PI * 2)
      ctx.fillStyle = '#7dd3fc'
      ctx.fill()
      // Bench indicators
      ctx.fillStyle = '#92400e'
      ctx.fillRect(sx - 14, sy + TILE_H / 2 - 2, 8, 4)
      ctx.fillRect(sx + 6, sy + TILE_H / 2 - 2, 8, 4)
      break
    }

    case 'fire_station': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 30, '#fee2e2', '#dc2626', '#b91c1c')
      ctx.fillStyle = '#ef4444'
      ctx.font = 'bold 7px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('🚒', sx, sy - 32)
      break
    }

    case 'police': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 30, '#dbeafe', '#2563eb', '#1d4ed8')
      ctx.font = 'bold 7px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('🚔', sx, sy - 32)
      break
    }

    case 'hospital': {
      drawGround(ctx, sx, sy, grassColor)
      drawBox(ctx, sx, sy, 45, '#f0fdf4', '#16a34a', '#15803d')
      // Cross symbol
      ctx.fillStyle = '#dc2626'
      ctx.fillRect(sx - 2, sy - 55, 5, 18)
      ctx.fillRect(sx - 8, sy - 50, 17, 5)
      break
    }

    case 'power_plant': {
      drawGround(ctx, sx, sy, '#374151')
      drawBox(ctx, sx, sy, 40, '#fef9c3', '#ca8a04', '#a16207')
      // Lightning bolt
      ctx.fillStyle = '#fbbf24'
      ctx.font = 'bold 14px sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText('⚡', sx, sy - 42)
      // Cooling towers
      ctx.fillStyle = '#e5e7eb'
      ctx.beginPath()
      ctx.ellipse(sx - 10, sy - 44, 5, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(sx + 10, sy - 44, 5, 10, 0, 0, Math.PI * 2)
      ctx.fill()
      break
    }

    default:
      drawGround(ctx, sx, sy, grassColor)
  }

  if (highlighted) {
    ctx.restore()
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2)
    ctx.lineTo(sx, sy + TILE_H)
    ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2)
    ctx.closePath()
    ctx.strokeStyle = '#38bdf8'
    ctx.lineWidth = 2
    ctx.stroke()
  }
}

export function drawZoneOverlay(
  ctx: CanvasRenderingContext2D,
  zone: string,
  sx: number,
  sy: number
): void {
  if (zone === 'none') return
  const colors: Record<string, string> = {
    residential: 'rgba(34,197,94,0.25)',
    commercial: 'rgba(59,130,246,0.25)',
    industrial: 'rgba(234,179,8,0.25)',
  }
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2)
  ctx.lineTo(sx, sy + TILE_H)
  ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2)
  ctx.closePath()
  ctx.fillStyle = colors[zone] ?? 'transparent'
  ctx.fill()
  ctx.strokeStyle = colors[zone]?.replace('0.25', '0.8') ?? 'transparent'
  ctx.lineWidth = 1
  ctx.stroke()
}

export function drawSelectorHighlight(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number
): void {
  ctx.beginPath()
  ctx.moveTo(sx, sy)
  ctx.lineTo(sx + TILE_W / 2, sy + TILE_H / 2)
  ctx.lineTo(sx, sy + TILE_H)
  ctx.lineTo(sx - TILE_W / 2, sy + TILE_H / 2)
  ctx.closePath()
  ctx.strokeStyle = '#38bdf8'
  ctx.lineWidth = 2.5
  ctx.setLineDash([4, 4])
  ctx.stroke()
  ctx.setLineDash([])
  ctx.fillStyle = 'rgba(56,189,248,0.15)'
  ctx.fill()
}

export function drawNightOverlay(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  alpha: number
): void {
  if (alpha <= 0) return
  ctx.fillStyle = `rgba(10,20,50,${alpha})`
  ctx.fillRect(0, 0, width, height)
}

// Draw simple depth indicator
export const TILE_DEPTH_EXPORT = TILE_DEPTH
