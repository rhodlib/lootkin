import type { CardDefinition, TurnPhase } from '@/types/game'

export interface TurnState {
  turnNumber: number
  phase: TurnPhase
  actionsRemaining: number
  maxActions: number
  actionsThisTurn: number
}

export class TurnManager {
  turnNumber: number
  phase: TurnPhase
  maxActions: number
  actionsRemaining: number
  actionsThisTurn: number

  constructor(maxActions: number = 3) {
    this.turnNumber = 1
    this.phase = 'draw'
    this.maxActions = maxActions
    this.actionsRemaining = maxActions
    this.actionsThisTurn = 0
  }

  startTurn(): void {
    this.phase = 'draw'
    setTimeout(() => {
      this.phase = 'play'
    }, 0)
    this.actionsRemaining = this.maxActions
    this.actionsThisTurn = 0
  }

  canPlayCard(card: CardDefinition): boolean {
    if (this.phase !== 'play') return false
    if (this.actionsRemaining < card.cost) return false
    return true
  }

  playCard(card: CardDefinition): boolean {
    if (!this.canPlayCard(card)) return false
    this.actionsRemaining -= card.cost
    this.actionsThisTurn += card.cost
    return true
  }

  endPlayerTurn(): void {
    this.phase = 'monster'
  }

  startMonsterTurn(): void {
    this.phase = 'monster'
  }

  endMonsterTurn(): void {
    this.turnNumber++
    this.phase = 'end'
  }

  reset(): void {
    this.turnNumber = 1
    this.phase = 'draw'
    this.actionsRemaining = this.maxActions
    this.actionsThisTurn = 0
  }

  getState(): TurnState {
    return {
      turnNumber: this.turnNumber,
      phase: this.phase,
      actionsRemaining: this.actionsRemaining,
      maxActions: this.maxActions,
      actionsThisTurn: this.actionsThisTurn,
    }
  }
}
