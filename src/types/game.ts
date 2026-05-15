export type CardType = 'attack' | 'defend' | 'heal' | 'draw' | 'special'
export type Rarity = 'common' | 'uncommon' | 'rare' | 'boss'
export type NodeType = 'combat' | 'elite' | 'merchant' | 'rest' | 'boss'
export type SceneKey = 'BootScene' | 'MapScene' | 'CombatScene' | 'RewardScene' | 'MerchantScene' | 'GameOverScene'
export type TurnPhase = 'draw' | 'play' | 'monster' | 'end'

export interface CardDefinition {
  id: string
  name: string
  type: CardType
  cost: number
  damage?: number
  block?: number
  heal?: number
  draw?: number
  description: string
  rarity: Rarity
  expansion: string
}

export interface MonsterDefinition {
  id: string
  name: string
  hp: number
  attack: number
  block: number
  goldMin: number
  goldMax: number
  floorLevel: number
  isBoss: boolean
  expansion: string
}

export interface MapNode {
  id: string
  type: NodeType
  x: number
  y: number
  connections: string[]
  visited: boolean
  monster?: MonsterDefinition
}

export interface CombatState {
  playerHp: number
  playerMaxHp: number
  playerBlock: number
  monster: MonsterDefinition
  monsterCurrentHp: number
  monsterCurrentBlock: number
  hand: CardDefinition[]
  drawPile: CardDefinition[]
  discardPile: CardDefinition[]
  actionsRemaining: number
  maxActions: number
  turnPhase: TurnPhase
  turnNumber: number
  floor: number
  gold: number
}

export interface RunState {
  hp: number
  maxHp: number
  gold: number
  deck: CardDefinition[]
  floor: number
  monstersKilled: number
  goldCollected: number
  essence: number
}

export interface PlayerProfile {
  id: string
  displayName: string
  essence: number
}

export interface PermanentUpgrade {
  id: string
  name: string
  description: string
  cost: number[]
  maxLevel: number
  effect: Record<string, number>
}

export interface UpgradesState {
  vitality: number
  energy: number
  wealth: number
  recovery: number
  draw: number
}

export type UpgradeId = keyof UpgradesState
