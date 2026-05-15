import type { CardDefinition, MonsterDefinition, CombatState } from '@/types/game'
import { DeckManager } from './DeckManager'
import { TurnManager } from './TurnManager'

export interface CombatResult {
  playerWon: boolean
  goldEarned: number
  turnsPlayed: number
}

export class CombatSystem {
  playerHp: number
  playerMaxHp: number
  playerBlock: number
  monster: MonsterDefinition
  monsterCurrentHp: number
  monsterCurrentBlock: number
  deckManager: DeckManager
  turnManager: TurnManager
  floor: number
  gold: number
  goldEarned: number
  isOver: boolean
  private onUpdate: (() => void) | null

  constructor(
    playerHp: number,
    playerMaxHp: number,
    deck: CardDefinition[],
    monster: MonsterDefinition,
    floor: number,
    gold: number,
    onUpdate?: () => void
  ) {
    this.playerHp = playerHp
    this.playerMaxHp = playerMaxHp
    this.playerBlock = 0
    this.monster = monster
    this.monsterCurrentHp = monster.hp
    this.monsterCurrentBlock = 0
    this.deckManager = new DeckManager(deck)
    this.turnManager = new TurnManager()
    this.floor = floor
    this.gold = gold
    this.goldEarned = 0
    this.isOver = false
    this.onUpdate = onUpdate ?? null
  }

  init(): void {
    this.deckManager.shuffleDeck()
    this.deckManager.drawCards(5)
    this.turnManager.startTurn()
    this.notify()
  }

  canPlayCard(handIndex: number): boolean {
    if (handIndex < 0 || handIndex >= this.deckManager.hand.length) return false
    const card = this.deckManager.hand[handIndex]
    return this.turnManager.canPlayCard(card)
  }

  playCard(handIndex: number): boolean {
    if (this.isOver) return false
    const card = this.deckManager.hand[handIndex]
    if (!card) return false
    if (!this.turnManager.playCard(card)) return false

    this.deckManager.playCard(handIndex)
    this.applyCardEffect(card)
    this.notify()

    if (this.isMonsterDead()) {
      this.onMonsterDefeated()
      return true
    }

    return true
  }

  private applyCardEffect(card: CardDefinition): void {
    if (card.damage) {
      const damage = card.damage
      const remaining = Math.max(0, damage - this.monsterCurrentBlock)
      this.monsterCurrentBlock = Math.max(0, this.monsterCurrentBlock - damage)
      this.monsterCurrentHp = Math.max(0, this.monsterCurrentHp - remaining)
    }

    if (card.block) {
      this.playerBlock += card.block
    }

    if (card.heal) {
      this.playerHp = Math.min(this.playerMaxHp, this.playerHp + card.heal)
    }

    if (card.draw) {
      this.deckManager.drawCards(card.draw)
    }
  }

  endPlayerTurn(): void {
    if (this.isOver) return
    this.turnManager.endPlayerTurn()
    this.executeMonsterTurn()
  }

  private executeMonsterTurn(): void {
    const monsterDamage = this.monster.attack

    if (this.monster.block > 0) {
      this.monsterCurrentBlock += this.monster.block
    }

    const damageToPlayer = Math.max(0, monsterDamage - this.playerBlock)
    this.playerBlock = Math.max(0, this.playerBlock - monsterDamage)
    this.playerHp = Math.max(0, this.playerHp - damageToPlayer)

    this.playerBlock = 0

    this.turnManager.endMonsterTurn()

    if (this.isPlayerDead()) {
      this.isOver = true
      this.notify()
      return
    }

    this.deckManager.discardHand()
    this.deckManager.drawCards(5)
    this.turnManager.startTurn()
    this.notify()
  }

  private isMonsterDead(): boolean {
    return this.monsterCurrentHp <= 0
  }

  private isPlayerDead(): boolean {
    return this.playerHp <= 0
  }

  private onMonsterDefeated(): void {
    this.isOver = true
    this.goldEarned =
      this.monster.goldMin +
      Math.floor(Math.random() * (this.monster.goldMax - this.monster.goldMin + 1))
    this.gold += this.goldEarned
    this.notify()
  }

  private notify(): void {
    if (this.onUpdate) this.onUpdate()
  }

  getResult(): CombatResult {
    return {
      playerWon: !this.isPlayerDead() && this.isMonsterDead(),
      goldEarned: this.goldEarned,
      turnsPlayed: this.turnManager.turnNumber,
    }
  }

  getState(): CombatState {
    return {
      playerHp: this.playerHp,
      playerMaxHp: this.playerMaxHp,
      playerBlock: this.playerBlock,
      monster: this.monster,
      monsterCurrentHp: this.monsterCurrentHp,
      monsterCurrentBlock: this.monsterCurrentBlock,
      hand: [...this.deckManager.hand],
      drawPile: [...this.deckManager.drawPile],
      discardPile: [...this.deckManager.discardPile],
      actionsRemaining: this.turnManager.actionsRemaining,
      maxActions: this.turnManager.maxActions,
      turnPhase: this.turnManager.phase,
      turnNumber: this.turnManager.turnNumber,
      floor: this.floor,
      gold: this.gold,
    }
  }
}
