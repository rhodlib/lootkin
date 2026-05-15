import type { UpgradesState } from '@/types/game'
import { DEFAULT_UPGRADES } from './data/upgrades'

export const gameBridge = {
  upgrades: DEFAULT_UPGRADES as UpgradesState,
}
