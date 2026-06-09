import { motion } from 'framer-motion'
import { useGameStore } from '@/store/gameStore'
import { formatMoney, formatPopulation } from '@/utils/iso'

const SEASON_ICONS: Record<string, string> = {
  spring: '🌸',
  summer: '☀️',
  autumn: '🍂',
  winter: '❄️',
}

export function StatusBar() {
  const stats = useGameStore((s) => s.stats)
  const speed = useGameStore((s) => s.speed)
  const setSpeed = useGameStore((s) => s.setSpeed)
  const saveGame = useGameStore((s) => s.saveGame)
  const newGame = useGameStore((s) => s.newGame)
  const showZones = useGameStore((s) => s.showZones)
  const toggleZones = useGameStore((s) => s.toggleZones)

  const netIncome = stats.incomePerTick - stats.expensePerTick
  const powerOk = stats.power >= stats.powerUsage
  const happinessEmoji =
    stats.happiness >= 75 ? '😄' : stats.happiness >= 50 ? '😐' : stats.happiness >= 25 ? '😟' : '😡'
  const hour = stats.timeOfDay.toString().padStart(2, '0') + ':00'

  return (
    <div
      className="status-bar"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: 56,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '0 12px',
        background: 'rgba(10,14,26,0.85)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(255,255,255,0.1)',
        zIndex: 20,
        flexWrap: 'wrap',
      }}
    >
      {/* Logo */}
      <div style={{ fontWeight: 800, fontSize: 16, background: 'linear-gradient(90deg,#38bdf8,#818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginRight: 8 }}>
        🏙 IsoCityBuilder
      </div>

      <StatChip icon="👥" label={formatPopulation(stats.population)} title="Population" />
      <StatChip
        icon="💰"
        label={formatMoney(stats.money)}
        title="Treasury"
        color={stats.money < 0 ? '#ef4444' : undefined}
      />
      <StatChip
        icon={netIncome >= 0 ? '📈' : '📉'}
        label={`${netIncome >= 0 ? '+' : ''}${formatMoney(netIncome)}/tick`}
        title="Net income"
        color={netIncome >= 0 ? '#4ade80' : '#f87171'}
      />
      <StatChip icon={happinessEmoji} label={`${stats.happiness}%`} title="Happiness" />
      <StatChip
        icon="⚡"
        label={`${stats.power}/${stats.powerUsage}`}
        title="Power supply/usage"
        color={powerOk ? '#4ade80' : '#ef4444'}
      />
      <StatChip
        icon={SEASON_ICONS[stats.season]}
        label={`Day ${stats.day} ${hour}`}
        title={`Season: ${stats.season}`}
      />

      <div style={{ flex: 1 }} />

      {/* Controls */}
      <button
        onClick={toggleZones}
        style={btnStyle(showZones)}
        title="Toggle zone overlay"
      >
        🗺 Zones
      </button>

      <div style={{ display: 'flex', gap: 4 }}>
        {(['paused', 'normal', 'fast'] as const).map((s) => (
          <motion.button
            key={s}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSpeed(s)}
            style={{
              ...btnStyle(speed === s),
              fontSize: 12,
            }}
          >
            {s === 'paused' ? '⏸' : s === 'normal' ? '▶' : '⏩'}
          </motion.button>
        ))}
      </div>

      <button onClick={saveGame} style={btnStyle(false)} title="Save game">
        💾
      </button>
      <button
        onClick={() => { if (confirm('Start a new city? Progress will be lost.')) newGame() }}
        style={btnStyle(false)}
        title="New game"
      >
        🏗
      </button>
    </div>
  )
}

function StatChip({ icon, label, title, color }: { icon: string; label: string; title: string; color?: string }) {
  return (
    <div
      title={title}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        padding: '4px 10px',
        background: 'rgba(255,255,255,0.07)',
        borderRadius: 8,
        border: '1px solid rgba(255,255,255,0.1)',
        fontSize: 13,
        fontWeight: 600,
        color: color ?? '#e2e8f0',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  )
}

function btnStyle(active: boolean): React.CSSProperties {
  return {
    padding: '4px 10px',
    borderRadius: 8,
    border: `1px solid ${active ? '#38bdf8' : 'rgba(255,255,255,0.15)'}`,
    background: active ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.07)',
    color: active ? '#38bdf8' : '#e2e8f0',
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
    transition: 'all 0.15s',
  }
}
