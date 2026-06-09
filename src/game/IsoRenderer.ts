import type { Tile, GameStats } from '@/types/game'
import { WORLD_SIZE, TILE_W, TILE_H } from './constants'
import { worldToScreen } from '@/utils/iso'
import { drawTile, drawZoneOverlay, drawSelectorHighlight, drawNightOverlay } from './SpriteDrawer'

export interface RenderOptions {
  offsetX: number
  offsetY: number
  zoom: number
  hoverTile: { x: number; y: number } | null
  showZones: boolean
  stats: GameStats
}

export function renderWorld(
  ctx: CanvasRenderingContext2D,
  world: Tile[][],
  opts: RenderOptions
): void {
  const { offsetX, offsetY, zoom, hoverTile, showZones, stats } = opts
  const { timeOfDay, season } = stats
  const isNight = timeOfDay < 6 || timeOfDay >= 20
  const nightAlpha = isNight
    ? timeOfDay >= 20
      ? (timeOfDay - 20) / 4 * 0.65
      : 0.65 - (timeOfDay / 6) * 0.65
    : 0

  ctx.save()
  ctx.setTransform(zoom, 0, 0, zoom, 0, 0)

  // Draw tiles in painter's order (top-left to bottom-right)
  for (let diag = 0; diag < WORLD_SIZE * 2 - 1; diag++) {
    for (let x = 0; x <= diag; x++) {
      const y = diag - x
      if (x >= WORLD_SIZE || y >= WORLD_SIZE) continue
      const tile = world[x]?.[y]
      if (!tile) continue

      const { x: sx, y: sy } = worldToScreen(x, y, offsetX / zoom, offsetY / zoom)

      const isHovered = hoverTile?.x === x && hoverTile?.y === y

      drawTile(ctx, tile.type, sx, sy, season, isNight, tile.hasPower, false)

      if (showZones && tile.zone !== 'none') {
        drawZoneOverlay(ctx, tile.zone, sx, sy)
      }

      if (isHovered) {
        drawSelectorHighlight(ctx, sx, sy)
      }
    }
  }

  ctx.restore()

  // Night overlay (drawn over everything, no zoom scaling)
  drawNightOverlay(ctx, ctx.canvas.width, ctx.canvas.height, nightAlpha)
}

export function getInitialOffset(canvasWidth: number, canvasHeight: number): { x: number; y: number } {
  const centerX = (canvasWidth / 2)
  const centerY = (canvasHeight / 4)
  const worldCenterX = (WORLD_SIZE / 2 - WORLD_SIZE / 2) * (TILE_W / 2)
  const worldCenterY = WORLD_SIZE * (TILE_H / 2)
  return {
    x: centerX - worldCenterX,
    y: centerY - worldCenterY + 100,
  }
}
