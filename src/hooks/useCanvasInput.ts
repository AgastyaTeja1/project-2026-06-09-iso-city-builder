import { useCallback, useRef, useState } from 'react'
import { screenToWorld } from '@/utils/iso'
import { clamp } from '@/utils/iso'
import { useGameStore } from '@/store/gameStore'

interface InputState {
  hoverTile: { x: number; y: number } | null
  onMouseMove: (e: React.MouseEvent<HTMLCanvasElement>) => void
  onMouseDown: (e: React.MouseEvent<HTMLCanvasElement>) => void
  onMouseUp: (e: React.MouseEvent<HTMLCanvasElement>) => void
  onMouseLeave: () => void
  onWheel: (e: React.WheelEvent<HTMLCanvasElement>) => void
  onTouchStart: (e: React.TouchEvent<HTMLCanvasElement>) => void
  onTouchMove: (e: React.TouchEvent<HTMLCanvasElement>) => void
  onTouchEnd: (e: React.TouchEvent<HTMLCanvasElement>) => void
}

export function useCanvasInput(): InputState {
  const zoom = useGameStore((s) => s.zoom)
  const offsetX = useGameStore((s) => s.offsetX)
  const offsetY = useGameStore((s) => s.offsetY)
  const setZoom = useGameStore((s) => s.setZoom)
  const setOffset = useGameStore((s) => s.setOffset)
  const applyTool = useGameStore((s) => s.applyTool)
  const selectedTool = useGameStore((s) => s.selectedTool)

  const [hoverTile, setHoverTile] = useState<{ x: number; y: number } | null>(null)
  const isDragging = useRef(false)
  const isPlacing = useRef(false)
  const lastMouse = useRef({ x: 0, y: 0 })
  const lastTouches = useRef<{ x: number; y: number }[]>([])
  const lastPinchDist = useRef<number | null>(null)

  const getWorldTile = useCallback(
    (canvasX: number, canvasY: number) => {
      const wx = canvasX / zoom
      const wy = canvasY / zoom
      return screenToWorld(wx, wy, offsetX / zoom, offsetY / zoom)
    },
    [zoom, offsetX, offsetY]
  )

  const onMouseMove = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      const rect = e.currentTarget.getBoundingClientRect()
      const cx = e.clientX - rect.left
      const cy = e.clientY - rect.top

      if (isDragging.current && selectedTool === 'select') {
        const dx = cx - lastMouse.current.x
        const dy = cy - lastMouse.current.y
        setOffset(offsetX + dx, offsetY + dy)
        lastMouse.current = { x: cx, y: cy }
        return
      }

      if (isPlacing.current) {
        const wpos = getWorldTile(cx, cy)
        applyTool(wpos.x, wpos.y)
      }

      const wpos = getWorldTile(cx, cy)
      if (wpos.x >= 0 && wpos.y >= 0) {
        setHoverTile(wpos)
      } else {
        setHoverTile(null)
      }
      lastMouse.current = { x: cx, y: cy }
    },
    [offsetX, offsetY, selectedTool, setOffset, applyTool, getWorldTile]
  )

  const onMouseDown = useCallback(
    (e: React.MouseEvent<HTMLCanvasElement>) => {
      if (e.button === 1 || (e.button === 0 && selectedTool === 'select')) {
        isDragging.current = true
        lastMouse.current = {
          x: e.clientX - e.currentTarget.getBoundingClientRect().left,
          y: e.clientY - e.currentTarget.getBoundingClientRect().top,
        }
        return
      }
      if (e.button === 0) {
        isPlacing.current = true
        const rect = e.currentTarget.getBoundingClientRect()
        const cx = e.clientX - rect.left
        const cy = e.clientY - rect.top
        const wpos = getWorldTile(cx, cy)
        applyTool(wpos.x, wpos.y)
      }
    },
    [selectedTool, applyTool, getWorldTile]
  )

  const onMouseUp = useCallback(() => {
    isDragging.current = false
    isPlacing.current = false
  }, [])

  const onMouseLeave = useCallback(() => {
    isDragging.current = false
    isPlacing.current = false
    setHoverTile(null)
  }, [])

  const onWheel = useCallback(
    (e: React.WheelEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const delta = e.deltaY > 0 ? -0.1 : 0.1
      setZoom(clamp(zoom + delta, 0.4, 2.5))
    },
    [zoom, setZoom]
  )

  const onTouchStart = useCallback((e: React.TouchEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    lastTouches.current = Array.from(e.touches).map((t) => ({
      x: t.clientX - rect.left,
      y: t.clientY - rect.top,
    }))
    if (e.touches.length === 2) {
      const dx = lastTouches.current[1].x - lastTouches.current[0].x
      const dy = lastTouches.current[1].y - lastTouches.current[0].y
      lastPinchDist.current = Math.hypot(dx, dy)
    }
  }, [])

  const onTouchMove = useCallback(
    (e: React.TouchEvent<HTMLCanvasElement>) => {
      e.preventDefault()
      const rect = e.currentTarget.getBoundingClientRect()
      const touches = Array.from(e.touches).map((t) => ({
        x: t.clientX - rect.left,
        y: t.clientY - rect.top,
      }))

      if (e.touches.length === 2 && lastPinchDist.current !== null) {
        const dx = touches[1].x - touches[0].x
        const dy = touches[1].y - touches[0].y
        const dist = Math.hypot(dx, dy)
        const delta = (dist - lastPinchDist.current) * 0.005
        setZoom(clamp(zoom + delta, 0.4, 2.5))
        lastPinchDist.current = dist
        return
      }

      if (e.touches.length === 1 && lastTouches.current.length === 1) {
        const dx = touches[0].x - lastTouches.current[0].x
        const dy = touches[0].y - lastTouches.current[0].y
        setOffset(offsetX + dx, offsetY + dy)
      }

      lastTouches.current = touches
    },
    [zoom, offsetX, offsetY, setZoom, setOffset]
  )

  const onTouchEnd = useCallback(() => {
    lastPinchDist.current = null
    lastTouches.current = []
  }, [])

  return {
    hoverTile,
    onMouseMove,
    onMouseDown,
    onMouseUp,
    onMouseLeave,
    onWheel,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
  }
}
