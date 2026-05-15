import type { CardDefinition } from '@/types/game'

export const BASE_CARDS: CardDefinition[] = [
  {
    id: 'strike_1',
    name: 'Strike',
    type: 'attack',
    cost: 1,
    damage: 6,
    description: 'Deal 6 damage',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'heavy_strike',
    name: 'Heavy Strike',
    type: 'attack',
    cost: 2,
    damage: 12,
    description: 'Deal 12 damage',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'double_strike',
    name: 'Double Strike',
    type: 'attack',
    cost: 1,
    damage: 4,
    description: 'Deal 4 damage x2',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'wild_swing',
    name: 'Wild Swing',
    type: 'attack',
    cost: 1,
    damage: 10,
    description: 'Deal 8-12 damage',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'power_strike',
    name: 'Power Strike',
    type: 'attack',
    cost: 2,
    damage: 9,
    draw: 1,
    description: 'Deal 9 damage. Draw 1',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'block',
    name: 'Block',
    type: 'defend',
    cost: 1,
    block: 5,
    description: 'Gain 5 block',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'fortify',
    name: 'Fortify',
    type: 'defend',
    cost: 2,
    block: 10,
    description: 'Gain 10 block',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'shield_bash',
    name: 'Shield Bash',
    type: 'defend',
    cost: 1,
    block: 4,
    damage: 4,
    description: 'Gain 4 block. Deal 4 damage',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'turtle_up',
    name: 'Turtle Up',
    type: 'defend',
    cost: 2,
    block: 12,
    description: 'Gain 12 block',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'bandage',
    name: 'Bandage',
    type: 'heal',
    cost: 1,
    heal: 4,
    description: 'Heal 4 HP',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'med_kit',
    name: 'Med Kit',
    type: 'heal',
    cost: 2,
    heal: 8,
    description: 'Heal 8 HP',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'vampire_strike',
    name: 'Vampire Strike',
    type: 'heal',
    cost: 1,
    damage: 4,
    heal: 3,
    description: 'Deal 4 damage. Heal 3 HP',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'quick_think',
    name: 'Quick Think',
    type: 'draw',
    cost: 0,
    draw: 1,
    description: 'Draw 1 card',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'study',
    name: 'Study',
    type: 'draw',
    cost: 1,
    draw: 2,
    description: 'Draw 2 cards',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'scroll_knowledge',
    name: 'Scroll of Knowledge',
    type: 'draw',
    cost: 2,
    draw: 3,
    description: 'Draw 3 cards',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'adrenaline',
    name: 'Adrenaline',
    type: 'special',
    cost: 0,
    description: 'Gain 1 extra action this turn',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'double_edge',
    name: 'Double Edge',
    type: 'special',
    cost: 2,
    damage: 15,
    description: 'Deal 15 damage. Take 4 damage',
    rarity: 'rare',
    expansion: 'base',
  },
  {
    id: 'cleanse',
    name: 'Cleanse',
    type: 'special',
    cost: 1,
    description: 'Remove all block from enemy',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'berserk',
    name: 'Berserk',
    type: 'special',
    cost: 1,
    description: 'Lose 4 HP. Gain 2 extra actions next turn',
    rarity: 'rare',
    expansion: 'base',
  },
  {
    id: 'treasure_map',
    name: 'Treasure Map',
    type: 'special',
    cost: 1,
    description: 'Gain 5 gold',
    rarity: 'uncommon',
    expansion: 'base',
  },
]

export const STARTER_DECK_IDS = [
  'strike_1',
  'strike_1',
  'strike_1',
  'strike_1',
  'strike_1',
  'block',
  'block',
  'block',
  'block',
  'bandage',
]

export function getStarterDeck(): CardDefinition[] {
  const cardMap = new Map(BASE_CARDS.map((c) => [c.id, c]))
  return STARTER_DECK_IDS.map((id) => {
    const card = cardMap.get(id)
    if (!card) throw new Error(`Card not found: ${id}`)
    return { ...card, id: `${id}_${Math.random().toString(36).slice(2, 6)}` }
  })
}

export function getCardsByIds(ids: string[]): CardDefinition[] {
  const cardMap = new Map(BASE_CARDS.map((c) => [c.id, c]))
  return ids.map((id) => {
    const card = cardMap.get(id)
    if (!card) throw new Error(`Card not found: ${id}`)
    return { ...card }
  })
}

const EQUIPMENT_POOL: CardDefinition[] = BASE_CARDS.filter(
  (c) => c.rarity === 'uncommon' || c.rarity === 'rare'
)

export function getRandomEquipmentCards(count: number): CardDefinition[] {
  const shuffled = [...EQUIPMENT_POOL].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map((c) => ({
    ...c,
    id: `${c.id}_${Math.random().toString(36).slice(2, 6)}`,
  }))
}

export function getRandomBossCards(count: number): CardDefinition[] {
  const pool = BASE_CARDS.filter((c) => c.rarity !== 'boss')
  const shuffled = [...pool].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count).map((c) => ({
    ...c,
    id: `${c.id}_${Math.random().toString(36).slice(2, 6)}`,
  }))
}

export const CONSUMABLE_CARDS: CardDefinition[] = [
  {
    id: 'potion_heal',
    name: 'Healing Potion',
    type: 'heal',
    cost: 0,
    heal: 10,
    description: 'Heal 10 HP (1 use)',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'potion_strength',
    name: 'Strength Potion',
    type: 'special',
    cost: 0,
    damage: 8,
    description: 'Deal 8 damage (1 use)',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'potion_block',
    name: 'Barrier Potion',
    type: 'defend',
    cost: 0,
    block: 10,
    description: 'Gain 10 block (1 use)',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'potion_draw',
    name: 'Insight Potion',
    type: 'draw',
    cost: 0,
    draw: 3,
    description: 'Draw 3 cards (1 use)',
    rarity: 'common',
    expansion: 'base',
  },
  {
    id: 'potion_berserk',
    name: 'Berserk Potion',
    type: 'special',
    cost: 0,
    description: '+2 actions this turn (1 use)',
    rarity: 'uncommon',
    expansion: 'base',
  },
  {
    id: 'potion_gold',
    name: 'Golden Elixir',
    type: 'special',
    cost: 0,
    description: 'Gain 8 gold (1 use)',
    rarity: 'common',
    expansion: 'base',
  },
]
