import { motion } from 'framer-motion'
import { useGameStore } from '@/store/gameStore'
import type { ToolType } from '@/types/game'
import { BUILDING_DEFS } from '@/game/constants'
import { formatMoney } from '@/utils/iso'

interface ToolDef {
  tool: ToolType
  icon: string
  label: string
  cost?: number
  category: string
}

const TOOLS: ToolDef[] = [
  { tool: 'select', icon: '🖱', label: 'Pan', category: 'Navigation' },
  { tool: 'road', icon: '🛣', label: 'Road', cost: BUILDING_DEFS.road_h.cost, category: 'Infrastructure' },
  { tool: 'zone_residential', icon: '🏡', label: 'Res Zone', category: 'Zones' },
  { tool: 'zone_commercial', icon: '🏪', label: 'Com Zone', category: 'Zones' },
  { tool: 'zone_industrial', icon: '🏭', label: 'Ind Zone', category: 'Zones' },
  { tool: 'build_house_1', icon: '🏠', label: 'House', cost: BUILDING_DEFS.house_1.cost, category: 'Residential' },
  { tool: 'build_house_2', icon: '🏘', label: 'Big House', cost: BUILDING_DEFS.house_2.cost, category: 'Residential' },
  { tool: 'build_apartment', icon: '🏢', label: 'Apartment', cost: BUILDING_DEFS.apartment.cost, category: 'Residential' },
  { tool: 'build_skyscraper', icon: '🌆', label: 'Skyscraper', cost: BUILDING_DEFS.skyscraper.cost, category: 'Residential' },
  { tool: 'build_shop', icon: '🏪', label: 'Shop', cost: BUILDING_DEFS.shop.cost, category: 'Commercial' },
  { tool: 'build_office', icon: '🏦', label: 'Office', cost: BUILDING_DEFS.office.cost, category: 'Commercial' },
  { tool: 'build_mall', icon: '🛍', label: 'Mall', cost: BUILDING_DEFS.mall.cost, category: 'Commercial' },
  { tool: 'build_factory', icon: '🏭', label: 'Factory', cost: BUILDING_DEFS.factory.cost, category: 'Industrial' },
  { tool: 'build_warehouse', icon: '🏗', label: 'Warehouse', cost: BUILDING_DEFS.warehouse.cost, category: 'Industrial' },
  { tool: 'build_power_plant', icon: '⚡', label: 'Power Plant', cost: BUILDING_DEFS.power_plant.cost, category: 'Services' },
  { tool: 'build_park', icon: '🌳', label: 'Park', cost: BUILDING_DEFS.park.cost, category: 'Services' },
  { tool: 'build_tree', icon: '🌲', label: 'Tree', cost: BUILDING_DEFS.tree.cost, category: 'Services' },
  { tool: 'build_fire_station', icon: '🚒', label: 'Fire Station', cost: BUILDING_DEFS.fire_station.cost, category: 'Services' },
  { tool: 'build_police', icon: '🚔', label: 'Police', cost: BUILDING_DEFS.police.cost, category: 'Services' },
  { tool: 'build_hospital', icon: '🏥', label: 'Hospital', cost: BUILDING_DEFS.hospital.cost, category: 'Services' },
  { tool: 'bulldoze', icon: '🔨', label: 'Bulldoze', category: 'Actions' },
]

const CATEGORIES = ['Navigation', 'Infrastructure', 'Zones', 'Residential', 'Commercial', 'Industrial', 'Services', 'Actions']

export function Toolbar() {
  const selectedTool = useGameStore((s) => s.selectedTool)
  const setTool = useGameStore((s) => s.setTool)
  const money = useGameStore((s) => s.stats.money)

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 56,
        bottom: 0,
        width: 90,
        background: 'rgba(10,14,26,0.88)',
        backdropFilter: 'blur(16px)',
        borderRight: '1px solid rgba(255,255,255,0.08)',
        overflowY: 'auto',
        zIndex: 20,
        padding: '8px 6px',
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
      }}
    >
      {CATEGORIES.map((cat) => {
        const catTools = TOOLS.filter((t) => t.category === cat)
        if (!catTools.length) return null
        return (
          <div key={cat}>
            <div style={{ fontSize: 9, color: '#64748b', textTransform: 'uppercase', letterSpacing: 1, padding: '6px 2px 3px', fontWeight: 700 }}>
              {cat}
            </div>
            {catTools.map((t) => {
              const canAfford = t.cost == null || money >= t.cost
              const isSelected = selectedTool === t.tool
              return (
                <motion.button
                  key={t.tool}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setTool(t.tool)}
                  title={`${t.label}${t.cost ? ` — ${formatMoney(t.cost)}` : ''}`}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    width: '100%',
                    padding: '6px 4px',
                    marginBottom: 2,
                    borderRadius: 8,
                    border: `1px solid ${isSelected ? '#38bdf8' : 'transparent'}`,
                    background: isSelected
                      ? 'rgba(56,189,248,0.18)'
                      : 'rgba(255,255,255,0.04)',
                    cursor: 'pointer',
                    opacity: canAfford ? 1 : 0.45,
                    transition: 'all 0.12s',
                  }}
                >
                  <span style={{ fontSize: 20 }}>{t.icon}</span>
                  <span style={{ fontSize: 9, color: isSelected ? '#38bdf8' : '#94a3b8', marginTop: 2, textAlign: 'center', lineHeight: 1.2 }}>
                    {t.label}
                  </span>
                  {t.cost != null && (
                    <span style={{ fontSize: 8, color: canAfford ? '#4ade80' : '#f87171', fontWeight: 700 }}>
                      {formatMoney(t.cost)}
                    </span>
                  )}
                </motion.button>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
