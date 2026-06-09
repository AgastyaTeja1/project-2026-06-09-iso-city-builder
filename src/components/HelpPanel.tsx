import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export function HelpPanel() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        style={{
          position: 'absolute',
          top: 66,
          right: 16,
          width: 36,
          height: 36,
          borderRadius: '50%',
          border: '1px solid rgba(255,255,255,0.15)',
          background: 'rgba(10,14,26,0.85)',
          backdropFilter: 'blur(10px)',
          color: '#94a3b8',
          fontSize: 16,
          cursor: 'pointer',
          zIndex: 25,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        title="Help"
      >
        ?
      </button>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setOpen(false)}
              style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(0,0,0,0.6)',
                zIndex: 40,
                backdropFilter: 'blur(4px)',
              }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              style={{
                position: 'fixed',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%,-50%)',
                width: 400,
                maxHeight: '80vh',
                overflowY: 'auto',
                background: 'rgba(15,20,40,0.97)',
                border: '1px solid rgba(255,255,255,0.12)',
                borderRadius: 16,
                padding: 24,
                zIndex: 50,
                color: '#e2e8f0',
                boxShadow: '0 20px 60px rgba(0,0,0,0.6)',
              }}
            >
              <h2 style={{ margin: 0, marginBottom: 16, fontSize: 20, fontWeight: 800, background: 'linear-gradient(90deg,#38bdf8,#818cf8)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                🏙 How to Play
              </h2>

              <Section title="Getting Started">
                <Item>Start by laying roads using the 🛣 Road tool</Item>
                <Item>Place houses near roads to attract residents</Item>
                <Item>Build shops and offices to create jobs</Item>
                <Item>Build a ⚡ Power Plant to power your city</Item>
              </Section>

              <Section title="Controls">
                <Item>Left-click: Place selected building/road</Item>
                <Item>🖱 Pan: Click &amp; drag to scroll the map</Item>
                <Item>Mouse wheel: Zoom in/out</Item>
                <Item>Touch: Two-finger pinch to zoom, drag to pan</Item>
              </Section>

              <Section title="Game Tips">
                <Item>Roads connect buildings and enable population growth</Item>
                <Item>Parks and hospitals boost happiness significantly</Item>
                <Item>Factories reduce happiness nearby — place them away from homes</Item>
                <Item>Use ⏩ Fast mode to advance the economy quickly</Item>
                <Item>Save often with 💾 before trying expensive builds</Item>
              </Section>

              <Section title="Economy">
                <Item>Income = Population × Tax Rate × 10 per tick</Item>
                <Item>Expenses = Sum of all building upkeep costs</Item>
                <Item>Ensure income &gt; expenses to grow your treasury</Item>
              </Section>

              <button
                onClick={() => setOpen(false)}
                style={{
                  marginTop: 20,
                  width: '100%',
                  padding: '10px',
                  borderRadius: 10,
                  border: '1px solid rgba(56,189,248,0.4)',
                  background: 'rgba(56,189,248,0.1)',
                  color: '#38bdf8',
                  fontWeight: 700,
                  cursor: 'pointer',
                  fontSize: 14,
                }}
              >
                Got it!
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontSize: 12, fontWeight: 700, color: '#38bdf8', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 6 }}>
        {title}
      </div>
      <ul style={{ margin: 0, paddingLeft: 18, display: 'flex', flexDirection: 'column', gap: 4 }}>
        {children}
      </ul>
    </div>
  )
}

function Item({ children }: { children: React.ReactNode }) {
  return (
    <li style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5 }}>{children}</li>
  )
}
