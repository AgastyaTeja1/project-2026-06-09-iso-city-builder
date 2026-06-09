# 🏙 Iso City Builder

![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.3-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Canvas API](https://img.shields.io/badge/Canvas_API-2D-E44D26?style=for-the-badge)
![Tests](https://img.shields.io/badge/Tests-55%20passing-22C55E?style=for-the-badge)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-9333EA?style=for-the-badge)

> **Zone districts, lay roads, manage your budget, and grow your city from a tiny village to a thriving metropolis — all rendered in a beautiful isometric perspective.**

---

## Problem Statement

City-builder games combine creative expression with systems thinking — you design a living city while managing the invisible economics that make it breathe. But existing games are either desktop-only, require installation, or lock away the best mechanics behind paywalls.

Iso City Builder brings the full city-builder experience to the browser with zero installation. Every mechanic that matters — zoning, road connectivity, power grids, happiness simulation, economic balance, day/night cycles — runs entirely client-side using the Canvas 2D API. No server, no database, no loading screens.

The isometric projection (a classic 2:1 diamond grid) creates instant visual depth from simple 2D drawing primitives. Buildings are drawn procedurally using geometric shapes and color theory rather than external sprite sheets, making the entire renderer self-contained and dependency-free beyond React.

---

## Features

- 🗺 **32×32 isometric world** — Hand-crafted procedural starting landscape with natural water bodies and scattered trees
- 🏗 **20+ building types** — Houses, apartments, skyscrapers, shops, offices, malls, factories, parks, hospitals, and more
- 🛣 **Smart road system** — Roads auto-connect with correct corner/T/cross tile shapes as you paint them
- ⚡ **Power grid simulation** — Build power plants to supply electricity; blackouts reduce happiness and freeze growth
- 👥 **Population simulation** — Residents fill homes based on road access, happiness, and power availability
- 💰 **Budget & economy** — Tax income funds city services; upkeep costs must stay below revenue to avoid deficits
- 😊 **Happiness system** — Parks, hospitals, and police boost mood; factories and power plants reduce it nearby
- 🌅 **Day/night cycle** — Sky gradient shifts through sunrise, noon, sunset, and night; buildings light up after dark
- 🍂 **Four seasons** — Spring, summer, autumn, and winter affect grass and foliage colors
- 💾 **Auto-save/load** — Game state persists in localStorage; resume your city between sessions
- 🗺 **Live mini-map** — Color-coded overhead view of the entire world in real-time
- ⏩ **Speed controls** — Pause, normal, and fast-forward simulation speeds
- 📱 **Mobile/touch support** — Two-finger pinch to zoom, drag to pan, tap to build
- 🎯 **Zone overlay toggle** — Visualize residential/commercial/industrial zones with color tinting

---

## Tech Stack

| Technology | Purpose | Why chosen |
|---|---|---|
| React 18 | UI shell (toolbar, status bar, overlays) | Declarative UI for reactive game state |
| TypeScript 5.5 strict | All source code | Type safety across the entire game engine |
| Canvas 2D API | Isometric game world renderer | Zero dependencies, maximum control over drawing |
| Vite 5 | Build tool & dev server | Sub-second HMR, instant build, native ESM |
| Zustand 4 | Global game state | Minimal boilerplate, works perfectly with Canvas rendering |
| Framer Motion 11 | UI animations (toolbar, modals, toasts) | Smooth enter/exit animations with minimal setup |
| Vitest 2 | Test runner | Vite-native, Jest-compatible API |
| Docker + nginx | Production container | Single-command deployment, serves static build |

---

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        React App                            │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────┐  │
│  │StatusBar │  │ Toolbar  │  │EventLog  │  │ MiniMap   │  │
│  └──────────┘  └──────────┘  └──────────┘  └───────────┘  │
│                       ↕ Zustand Store                       │
│  ┌──────────────────────────────────────────────────────┐   │
│  │                   GameCanvas                         │   │
│  │          (Canvas 2D — 60fps RAF loop)                │   │
│  └──────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
                          ↕
┌─────────────────────────────────────────────────────────────┐
│                      Game Engine                            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │ IsoRenderer  │  │  Simulator   │  │   SpriteDrawer   │  │
│  │  (painter's  │  │  (tick loop  │  │  (Canvas 2D      │  │
│  │   sort algo) │  │   economy)   │  │   procedural)    │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│  ┌──────────────┐  ┌──────────────┐                        │
│  │    World     │  │  constants   │                        │
│  │  (immutable  │  │ (BuildingDef │                        │
│  │   Tile[][])  │  │  catalog)    │                        │
│  └──────────────┘  └──────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

**Data flow:**
1. User interacts with Canvas → `useCanvasInput` hook
2. Hook calls `store.applyTool(x, y)`
3. Store computes new immutable `Tile[][]` world state
4. Canvas RAF loop reads world from store, calls `renderWorld()`
5. `IsoRenderer` iterates tiles in painter's order (diagonal scan)
6. `SpriteDrawer` draws each tile procedurally with Canvas 2D primitives
7. `useGameLoop` hook fires `store.tick()` on interval
8. `Simulator.tick()` updates populations, economy, power

---

## Project Structure

```
iso-city-builder/
├── src/
│   ├── main.tsx              # React entry point
│   ├── App.tsx               # Root layout — positions all panels
│   ├── types/
│   │   └── game.ts           # All TypeScript interfaces (Tile, GameStats, ToolType…)
│   ├── game/
│   │   ├── constants.ts      # WORLD_SIZE, TILE_W/H, BUILDING_DEFS catalog
│   │   ├── World.ts          # Pure functions — createWorld, setTile, computeRoadType
│   │   ├── Simulator.ts      # tick() — economy, population growth, power, events
│   │   ├── IsoRenderer.ts    # renderWorld() — painter's sort, calls SpriteDrawer
│   │   └── SpriteDrawer.ts   # drawTile() — all Canvas 2D drawing primitives
│   ├── store/
│   │   └── gameStore.ts      # Zustand store — applyTool, tick, save/load, speed
│   ├── hooks/
│   │   ├── useGameLoop.ts    # setInterval-based simulation tick
│   │   └── useCanvasInput.ts # Mouse/touch input — hover, click, pan, pinch-zoom
│   ├── components/
│   │   ├── GameCanvas.tsx    # Canvas element + RAF render loop
│   │   ├── StatusBar.tsx     # Top HUD — money, population, happiness, season
│   │   ├── Toolbar.tsx       # Left panel — all buildable tools with costs
│   │   ├── MiniMap.tsx       # Bottom-left mini-map using secondary Canvas
│   │   ├── EventLog.tsx      # Bottom-right animated notification toasts
│   │   └── HelpPanel.tsx     # Modal help guide with game instructions
│   └── utils/
│       └── iso.ts            # worldToScreen, screenToWorld, formatMoney, clamp, lerp
├── tests/
│   ├── iso.test.ts           # 19 tests — coordinate transforms, formatters, math utils
│   ├── world.test.ts         # 16 tests — tile CRUD, road logic, population aggregates
│   ├── simulator.test.ts     # 8 tests — tick mechanics, power, economy, seasons
│   └── constants.test.ts     # 12 tests — BuildingDef integrity, constant validation
├── Dockerfile                # Multi-stage: deps → builder → nginx:alpine runner
├── docker-compose.yml        # Production: port 8080 → nginx
├── docker-compose.dev.yml    # Development: port 5173 → Vite HMR
├── nginx.conf                # Gzip, cache headers, SPA fallback
├── vite.config.ts            # Vite + React plugin + Vitest config
├── tsconfig.json             # Strict TypeScript, path aliases (@/*)
└── .env.example              # Documented environment variables
```

---

## Quick Start (Docker)

```bash
# 1. Clone
git clone https://github.com/AgastyaTeja1/project-2026-06-09-iso-city-builder.git
cd project-2026-06-09-iso-city-builder

# 2. Configure environment (optional — no required vars)
cp .env.example .env

# 3. Launch production build
docker-compose up -d

# 4. Open in browser
open http://localhost:8080
```

---

## Local Dev Setup

### Prerequisites
- Node.js 20+ (`node --version`)
- npm 9+

### Install

```bash
npm install
```

### Run dev server (hot reload)

```bash
npm run dev
# → http://localhost:5173
```

### Build for production

```bash
npm run build
# → dist/
```

### Run tests

```bash
npm test
# 55 tests, ~1.3s
```

### Lint

```bash
npm run lint
```

---

## Environment Variables

| Variable | Required | Default | Description | Example |
|---|---|---|---|---|
| `VITE_APP_TITLE` | No | `Iso City Builder` | Browser tab title | `"My City"` |
| `VITE_ANALYTICS_URL` | No | (empty) | Umami/Plausible analytics endpoint | `https://analytics.example.com` |

No server-side secrets required — the game runs entirely in the browser.

---

## API Documentation

This is a fully client-side application with no HTTP API. The "API" is the Zustand store interface:

### Store Actions

| Action | Parameters | Description |
|---|---|---|
| `setTool(tool)` | `ToolType` | Change the active build tool |
| `applyTool(x, y)` | `number, number` | Place/remove tile at world coordinates |
| `tick()` | — | Advance simulation by one step |
| `setSpeed(speed)` | `'paused' \| 'normal' \| 'fast'` | Control simulation speed |
| `toggleZones()` | — | Show/hide zone color overlay |
| `setZoom(zoom)` | `number` | Set camera zoom (clamped 0.4–2.5) |
| `setOffset(x, y)` | `number, number` | Set camera pan offset in pixels |
| `saveGame()` | — | Persist state to localStorage |
| `loadGame()` | — | Restore state from localStorage |
| `newGame()` | — | Reset world and stats |
| `dismissEvent(id)` | `string` | Remove notification by ID |

### Coordinate System

```
World (tile) → Screen (canvas pixel):
  screenX = (worldX - worldY) × (TILE_W / 2) + offsetX
  screenY = (worldX + worldY) × (TILE_H / 2) + offsetY

Screen → World (inverse):
  wx = (rx / halfW + ry / halfH) / 2
  wy = (ry / halfH - rx / halfW) / 2
  → floor both to get tile coords
```

---

## Database Schema

No database — game state is stored in localStorage as a single JSON key.

```
Key: "iso-city-save"

{
  version: 1,
  timestamp: number,          // Unix ms
  stats: {
    population: number,
    money: number,
    happiness: number,        // 0–100
    power: number,            // total generated
    powerUsage: number,       // total consumed
    taxRate: number,          // 0.0–1.0
    incomePerTick: number,
    expensePerTick: number,
    day: number,
    season: "spring"|"summer"|"autumn"|"winter",
    timeOfDay: number         // 0–23
  },
  world: Tile[][]             // 32×32 — ~35 KB typical
}
```

**Tile shape:**
```
{
  type: TileType,             // "grass" | "house_1" | "road_h" | …
  zone: ZoneType,             // "none" | "residential" | "commercial" | "industrial"
  elevation: number,          // reserved for future terrain height
  hasRoad: boolean,
  hasPower: boolean,
  happiness: number,          // 0–100
  population: number,
  lastUpdated: number         // timestamp of last mutation
}
```

---

## Deployment Guide

### Railway (recommended)

```bash
railway login
railway new
railway up
# Railway auto-detects Dockerfile
```

### Fly.io

```bash
fly launch        # uses Dockerfile automatically
fly deploy
```

### DigitalOcean App Platform

1. Connect GitHub repo
2. Select "Dockerfile" as build method
3. Set port to 80
4. Deploy

### VPS (nginx + Docker)

```bash
# On server
git clone <repo>
cd iso-city-builder
docker-compose up -d
# Runs on :8080 — point nginx reverse proxy there
```

### Static hosting (Netlify / Vercel / GitHub Pages)

Since this is a pure SPA:

```bash
npm run build
# Upload dist/ to Netlify Drop, or:
npx netlify-cli deploy --prod --dir=dist
```

---

## Design System

### Colors

| Token | Value | Usage |
|---|---|---|
| Background | `#0a0e1a` | Page background, deep space feel |
| Panel | `rgba(10,14,26,0.85)` | Frosted glass panels |
| Accent Blue | `#38bdf8` | Selected tools, highlights, sky |
| Accent Purple | `#818cf8` | Gradient accents, logo |
| Success | `#4ade80` | Positive income, happy stats |
| Warning | `#fbbf24` | Budget warnings |
| Danger | `#ef4444` | Power outage, bankruptcy |
| Muted | `#64748b` | Labels, roads, secondary text |

### Typography

System font stack (`'Segoe UI', system-ui, sans-serif`) — no web font load. Toolbar labels at 9px uppercase with `letter-spacing: 1` for compact legibility.

### Design Trends Implemented

1. **Glassmorphism** — `backdrop-filter: blur(12-16px)` + `rgba(10,14,26,0.85-0.88)` on every panel; borders at `rgba(255,255,255,0.08-0.15)`

2. **Gradient accents** — Logo uses `linear-gradient(90deg, #38bdf8, #818cf8)` with `WebkitBackgroundClip: text`; active states use gradient borders

3. **Motion UI** — Framer Motion on toolbar buttons (`whileHover: scale 1.04`, `whileTap: scale 0.95`); `AnimatePresence` for event log toasts; help modal scales in/out

4. **Micro-interactions** — Tool buttons show affordance dimming when money < cost; speed buttons animate on press; event toasts slide in from right

5. **Dark mode** — Entire UI is native dark mode; no light mode needed for a city sim

---

## Performance

- **Canvas RAF loop** — `requestAnimationFrame` drives rendering; no React re-renders in the game loop
- **Painter's sort** — Tiles rendered diagonal-by-diagonal (correct isometric ordering) in a single loop pass O(n²) where n=32
- **Immutable state** — `setTile` returns a new `Tile[][]` without mutating, enabling Zustand selectors and preventing stale closures
- **Selective subscriptions** — Components subscribe only to the slice they need via Zustand selectors (e.g., `s.stats.money`)
- **Bundle size** — 292 KB JS (95 KB gzip) — small for a full game engine

---

## Security

- No external API calls — fully offline after load
- No user input reaches any server
- `nginx.conf` sets `X-Frame-Options`, `X-Content-Type-Options`, `X-XSS-Protection`
- localStorage save is parsed with try/catch; corrupted saves are silently discarded
- No eval, no innerHTML, no XSS vectors

---

## Known Limitations

- **Road auto-zoning not implemented** — Zoning tiles manually doesn't trigger building auto-spawn (SimCity style); you must place buildings directly
- **No undo** — Once a tile is placed or bulldozed, it cannot be undone (save before experimenting)
- **No city connectivity graph** — Happiness bonus from services is proximity-based (radius), not graph-connected distance
- **No fire/crime simulation** — Fire stations and police provide flat happiness boosts rather than simulating actual incidents
- **No traffic simulation** — Roads exist for population connectivity checks only, not traffic flow
- **32×32 world is fixed** — World size is set at compile time; no dynamic expansion

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Follow TypeScript strict mode — no `any`, no `@ts-ignore`
4. Add tests for new game logic in `tests/`
5. Ensure `npm run build` and `npm test` pass with 0 errors
6. Submit a PR with a clear description of what changed and why

**Coding standards:**
- Functional components and hooks only (no class components)
- Pure functions for game engine (no side effects in `World.ts`, `Simulator.ts`)
- Zustand actions are the only place that mutates global state
- Canvas drawing functions never read from store — all data passed as parameters

---

## License

MIT © 2026 — Free to use, modify, and distribute.
