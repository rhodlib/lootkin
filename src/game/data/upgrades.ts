import type { PermanentUpgrade, UpgradeId, UpgradesState } from '@/types/game'

export const UPGRADES: Record<UpgradeId, PermanentUpgrade> = {
  vitality: {
    id: 'vitality',
    name: 'Vitality',
    description: '+10 max HP',
    cost: [5, 10, 15],
    maxLevel: 3,
    effect: { maxHpBonus: 10 },
  },
  energy: {
    id: 'energy',
    name: 'Energy',
    description: '+1 action per turn',
    cost: [15, 25],
    maxLevel: 2,
    effect: { actionBonus: 1 },
  },
  wealth: {
    id: 'wealth',
    name: 'Wealth',
    description: '+5 starting gold',
    cost: [3, 6, 9],
    maxLevel: 3,
    effect: { goldBonus: 5 },
  },
  recovery: {
    id: 'recovery',
    name: 'Recovery',
    description: '+5 starting HP',
    cost: [4, 8, 12],
    maxLevel: 3,
    effect: { startingHpBonus: 5 },
  },
  draw: {
    id: 'draw',
    name: 'Draw',
    description: '+1 card on first draw',
    cost: [10, 18],
    maxLevel: 2,
    effect: { drawBonus: 1 },
  },
}

export function getUpgradeCost(upgradeId: UpgradeId, currentLevel: number): number | null {
  const upgrade = UPGRADES[upgradeId]
  if (!upgrade) return null
  if (currentLevel >= upgrade.maxLevel) return null
  return upgrade.cost[currentLevel] ?? null
}

export function getUpgradeEffect(upgrades: UpgradesState): {
  maxHpBonus: number
  actionBonus: number
  goldBonus: number
  startingHpBonus: number
  drawBonus: number
} {
  return {
    maxHpBonus: upgrades.vitality * 10,
    actionBonus: upgrades.energy * 1,
    goldBonus: upgrades.wealth * 5,
    startingHpBonus: upgrades.recovery * 5,
    drawBonus: upgrades.draw * 1,
  }
}

export const DEFAULT_UPGRADES: UpgradesState = {
  vitality: 0,
  energy: 0,
  wealth: 0,
  recovery: 0,
  draw: 0,
}

export function calculateEssenceEarned(
  floor: number,
  monstersKilled: number,
  goldCollected: number,
  won: boolean
): number {
  let essence = 0
  essence += floor * 5
  essence += monstersKilled * 2
  essence += Math.floor(goldCollected / 3)
  if (won) essence += 20
  return Math.max(1, essence)
}
