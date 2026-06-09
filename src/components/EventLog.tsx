import { AnimatePresence, motion } from 'framer-motion'
import { useGameStore } from '@/store/gameStore'

const TYPE_COLORS: Record<string, string> = {
  info: 'rgba(56,189,248,0.15)',
  warning: 'rgba(251,191,36,0.15)',
  success: 'rgba(74,222,128,0.15)',
  danger: 'rgba(239,68,68,0.15)',
}

const TYPE_BORDERS: Record<string, string> = {
  info: '#38bdf8',
  warning: '#fbbf24',
  success: '#4ade80',
  danger: '#ef4444',
}

export function EventLog() {
  const events = useGameStore((s) => s.events)
  const dismissEvent = useGameStore((s) => s.dismissEvent)

  const visible = events.slice(-5)

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        width: 280,
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        zIndex: 30,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {visible.map((ev) => (
          <motion.div
            key={ev.id}
            initial={{ opacity: 0, x: 40, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 40, scale: 0.9 }}
            transition={{ duration: 0.25 }}
            style={{
              padding: '8px 12px',
              borderRadius: 10,
              border: `1px solid ${TYPE_BORDERS[ev.type]}`,
              background: TYPE_COLORS[ev.type],
              backdropFilter: 'blur(12px)',
              fontSize: 12,
              color: '#e2e8f0',
              lineHeight: 1.4,
              pointerEvents: 'all',
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
            }}
            onClick={() => dismissEvent(ev.id)}
          >
            {ev.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
