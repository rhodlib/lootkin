'use client'

import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import type { PlayerProfile, RunState } from '@/types/game'
import type { UpgradesState } from '@/types/game'
import { DEFAULT_UPGRADES } from '@/game/data/upgrades'

interface GameStore {
  session: Session | null
  profile: PlayerProfile | null
  setSession: (session: Session | null) => void
  setProfile: (profile: PlayerProfile | null) => void

  upgrades: UpgradesState
  setUpgrades: (upgrades: UpgradesState) => void
  upgradeLevel: (id: keyof UpgradesState) => void

  run: RunState | null
  startRun: () => void
  endRun: () => void
  updateRun: (partial: Partial<RunState>) => void
}

const defaultRunState: RunState = {
  hp: 80,
  maxHp: 80,
  gold: 10,
  deck: [],
  floor: 1,
  monstersKilled: 0,
  goldCollected: 0,
  essence: 0,
}

export const useGameStore = create<GameStore>((set) => ({
  session: null,
  profile: null,
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),

  upgrades: DEFAULT_UPGRADES,
  setUpgrades: (upgrades) => set({ upgrades }),
  upgradeLevel: (id) =>
    set((state) => ({
      upgrades: { ...state.upgrades, [id]: state.upgrades[id] + 1 },
    })),

  run: null,
  startRun: () => set({ run: { ...defaultRunState } }),
  endRun: () => set({ run: null }),
  updateRun: (partial) =>
    set((state) => ({
      run: state.run ? { ...state.run, ...partial } : null,
    })),
}))
