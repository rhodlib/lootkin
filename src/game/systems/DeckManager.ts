import type { CardDefinition } from '@/types/game'

export class DeckManager {
  drawPile: CardDefinition[]
  hand: CardDefinition[]
  discardPile: CardDefinition[]
  private deck: CardDefinition[]

  constructor(deck: CardDefinition[]) {
    this.deck = [...deck]
    this.drawPile = []
    this.hand = []
    this.discardPile = []
  }

  shuffleDeck(): void {
    for (let i = this.deck.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]]
    }
    this.drawPile = [...this.deck]
  }

  drawCards(count: number): CardDefinition[] {
    const drawn: CardDefinition[] = []
    for (let i = 0; i < count; i++) {
      if (this.drawPile.length === 0) {
        this.reshuffleDiscard()
        if (this.drawPile.length === 0) break
      }
      const card = this.drawPile.pop()
      if (card) {
        this.hand.push(card)
        drawn.push(card)
      }
    }
    return drawn
  }

  playCard(handIndex: number): CardDefinition | null {
    if (handIndex < 0 || handIndex >= this.hand.length) return null
    const card = this.hand.splice(handIndex, 1)[0]
    this.discardPile.push(card)
    return card
  }

  discardHand(): void {
    this.discardPile.push(...this.hand)
    this.hand = []
  }

  discardCards(cards: CardDefinition[]): void {
    cards.forEach((card) => {
      const idx = this.hand.indexOf(card)
      if (idx !== -1) {
        this.hand.splice(idx, 1)
        this.discardPile.push(card)
      }
    })
  }

  reshuffleDiscard(): void {
    if (this.discardPile.length === 0) return
    for (let i = this.discardPile.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[this.discardPile[i], this.discardPile[j]] = [this.discardPile[j], this.discardPile[i]]
    }
    this.drawPile.push(...this.discardPile)
    this.discardPile = []
  }

  addCard(card: CardDefinition): void {
    this.deck.push(card)
  }

  removeCard(cardId: string): boolean {
    const idx = this.deck.findIndex((c) => c.id === cardId)
    if (idx !== -1) {
      this.deck.splice(idx, 1)
      return true
    }
    return false
  }

  getDeck(): CardDefinition[] {
    return [...this.deck]
  }

  getDeckSize(): number {
    return this.deck.length
  }
}
