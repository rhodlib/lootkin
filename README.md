# Lootkin

A **roguelike deckbuilding card game** built with Next.js and Phaser 4. Navigate a branching map, fight monsters in turn-based card combat, collect rewards, and ascend through floors to defeat the boss.

## Tech Stack

- **Next.js 16** — App Router, React 19, SSR pages (leaderboard)
- **Phaser 4** — Game engine (scenes, sprites, combat, map)
- **Supabase** — Auth (email + GitHub OAuth), profiles, runs, leaderboard
- **Zustand** — Client state management
- **Tailwind CSS v4** — UI styling
- **Web Audio API** — Procedural sound effects and background music

## How to Play

### Game Loop

1. **Map** — Start on a branching map with 6 rows of nodes. Each row offers combat, elite, merchant, or rest nodes. Click a node to advance.
2. **Combat** — Turn-based card fights. Play cards from your hand (attack, defend, heal, draw, special) to reduce the monster's HP to zero while surviving.
3. **Rewards** — After victory, pick a new card to add to your deck.
4. **Merchant** — Spend gold on single-use consumable items (potions).
5. **Rest** — Recover 30% of your max HP.
6. **Boss** — Floor 6 holds a boss. Defeat it to advance to the next floor.
7. **3 Floors** — Clear all three floors to win the run.

### Card Types

| Type | Color | Effect |
|---|---|---|
| Attack | Red | Deal damage to the monster |
| Defend | Blue | Gain block (absorbs incoming damage) |
| Heal | Green | Restore HP |
| Draw | Purple | Draw additional cards |
| Special | Orange | Unique effects (extra actions, self-damage, etc.) |

Each card has an **energy cost** (0–2). You have 3 actions per turn (upgradeable).

### Monster Scaling

Monsters get stronger on each floor:
- **Floor 1**: Slime, Rat King, Skeleton
- **Floor 2**: Dark Gnome, Shadow Wolf
- **Floor 3**: Orc Warrior, Fire Elemental, Dragon Whelp (boss)

Elite nodes contain monsters one tier higher. Bosses are always Dragon Whelp.

### Permanent Upgrades (Profile)

Spend **essence** (earned per run) on permanent upgrades:

| Upgrade | Effect | Max Level |
|---|---|---|
| Vitality | +10 max HP | 3 |
| Energy | +1 action per turn | 2 |
| Wealth | +5 starting gold | 3 |
| Recovery | +5 starting HP | 3 |
| Draw | +1 card on first draw | 2 |

### Scoring

Score = gold collected + monsters killed × 10 + cards added × 5 (boss bonus). Top 100 scores appear on the leaderboard.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment

Copy `.env.local.example` to `.env.local` and fill in your Supabase credentials:

```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Database

Run the migrations in `supabase/` against your Supabase project:
- `00001_schema.sql` — profiles, cards, monsters, runs, scores tables
- `00002_upgrades.sql` — upgrades JSONB column on profiles

## Controls

- **Mouse/touch**: Click or tap cards to play them
- **Hover**: Preview card effects and node info
- **End Turn**: Let the monster attack

## Current State — MVP

### Implemented
- Full game loop (boot → map → combat → reward → merchant → game over)
- 20 base cards + 6 consumables
- 8 monsters across 3 floors
- Branching map generation (6 rows per floor)
- Turn-based combat system (draw, play, monster, end phases)
- Deck management (draw/discard/shuffle)
- Upgrade system (5 permanent upgrades)
- Authentication (email + GitHub)
- Leaderboard
- Procedural pixel art (cards, monsters, UI)
- Procedural sound effects and background music
- Responsive scaling (FIT mode, all screen sizes)

### In Progress / Planned

- Sound toggle persists across scenes
- Better card balance and more card variety
- Animations for shuffling and drawing
- More monsters and elite variants per floor
- Interactive tutorial
- Mobile-friendly touch layout refinements
- Accessibility improvements
