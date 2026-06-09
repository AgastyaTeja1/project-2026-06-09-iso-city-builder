import { useEffect } from 'react'
import { GameCanvas } from '@/components/GameCanvas'
import { StatusBar } from '@/components/StatusBar'
import { Toolbar } from '@/components/Toolbar'
import { EventLog } from '@/components/EventLog'
import { MiniMap } from '@/components/MiniMap'
import { HelpPanel } from '@/components/HelpPanel'
import { useGameLoop } from '@/hooks/useGameLoop'
import { useGameStore } from '@/store/gameStore'

export function App() {
  const loadGame = useGameStore((s) => s.loadGame)
  const setOffset = useGameStore((s) => s.setOffset)

  useGameLoop()

  useEffect(() => {
    loadGame()
    setOffset(window.innerWidth / 2, window.innerHeight / 4 + 60)
  }, [loadGame, setOffset])

  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden', background: '#0a0e1a' }}>
      <StatusBar />
      <Toolbar />
      <div
        style={{
          position: 'absolute',
          top: 56,
          left: 90,
          right: 0,
          bottom: 0,
          overflow: 'hidden',
        }}
      >
        <GameCanvas />
      </div>
      <MiniMap />
      <EventLog />
      <HelpPanel />
    </div>
  )
}
