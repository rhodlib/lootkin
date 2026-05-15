import Phaser from 'phaser'
import type { CardDefinition } from '@/types/game'
import { getRandomEquipmentCards, getRandomBossCards } from '../data/cards'
import { audioManager } from '../systems/AudioManager'

interface RewardSceneData {
  goldEarned: number
  deck: CardDefinition[]
  hp: number
  maxHp: number
  floor: number
  gold: number
  monstersKilled: number
  isBoss: boolean
  actionBonus?: number
  drawBonus?: number
  upgrades?: Record<string, number>
  currentRow?: number
}

export class RewardScene extends Phaser.Scene {
  private sceneData!: RewardSceneData
  private rewardCards: CardDefinition[] = []
  private selectedCards: Set<number> = new Set()
  private cardContainers: Phaser.GameObjects.Container[] = []
  private maxSelect = 1
  private confirmBtn!: Phaser.GameObjects.Text
  private selectionText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'RewardScene' })
  }

  init(data: RewardSceneData): void {
    this.sceneData = data
    this.selectedCards = new Set()
    this.cardContainers = []
  }

  create(): void {
    this.cameras.main.fadeIn(300, 0, 0, 0)

    this.rewardCards = this.sceneData.isBoss
      ? getRandomBossCards(4)
      : getRandomEquipmentCards(3)

    this.maxSelect = this.sceneData.isBoss ? 2 : 1

    this.createUI()
    this.createCardOptions()
    this.createConfirmButton()
  }

  private createUI(): void {
    const cx = this.scale.width / 2

    this.add
      .text(cx, 30, this.sceneData.isBoss ? 'BOSS REWARDS' : 'REWARDS', {
        fontSize: '32px',
        color: this.sceneData.isBoss ? '#ef4444' : '#22c55e',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)

    this.add
      .text(cx, 75, `Gold earned: ${this.sceneData.goldEarned}`, {
        fontSize: '18px',
        color: '#fbbf24',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 0)

    this.add
      .text(20, 30, `HP: ${this.sceneData.hp}/${this.sceneData.maxHp}`, {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })

    this.add
      .text(20, 50, `Gold: ${this.sceneData.gold}`, {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })

    this.add
      .text(20, 70, `Deck: ${this.sceneData.deck.length}/20`, {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })

    this.selectionText = this.add
      .text(cx, 110, this.sceneData.isBoss
        ? 'Choose up to 2 cards to add to your deck'
        : 'Choose 1 card to add to your deck', {
        fontSize: '14px',
        color: '#cbd5e1',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 0)

    this.add.text(this.scale.width - 16, 8, audioManager.muted ? '[MUTED]' : '[SOUND]', {
      fontSize: '11px',
      color: '#64748b',
      fontFamily: 'monospace',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).on('pointerdown', function (this: Phaser.GameObjects.Text) {
      const m = audioManager.toggleMute()
      this.setText(m ? '[MUTED]' : '[SOUND]')
    })
  }

  private createCardOptions(): void {
    const count = this.rewardCards.length
    const cardWidth = 140
    const gap = 16
    const totalWidth = count * cardWidth + (count - 1) * gap
    const startX = (this.scale.width - totalWidth) / 2 + cardWidth / 2
    const y = 200

    this.rewardCards.forEach((card, index) => {
      const x = startX + index * (cardWidth + gap)
      const container = this.add.container(x, y)

      const bg = this.add.graphics()
      const color = this.getTypeColor(card.type)
      bg.fillStyle(0x1e293b, 1)
      bg.fillRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      bg.lineStyle(2, color, 1)
      bg.strokeRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      container.add(bg)

      const nameText = this.add.text(0, -105, card.name, {
        fontSize: '12px',
        color: '#ffffff',
        fontFamily: 'monospace',
        wordWrap: { width: cardWidth - 12 },
        align: 'center',
      }).setOrigin(0.5, 0)
      container.add(nameText)

      const descText = this.add.text(0, -40, card.description, {
        fontSize: '10px',
        color: '#cbd5e1',
        fontFamily: 'monospace',
        wordWrap: { width: cardWidth - 16 },
        align: 'center',
      }).setOrigin(0.5, 0)
      container.add(descText)

      const costText = this.add.text(-cardWidth / 2 + 18, -110, `${card.cost}`, {
        fontSize: '14px',
        color: '#ffffff',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5)
      container.add(costText)

      const rarityColor = card.rarity === 'rare' ? '#fbbf24' : '#94a3b8'
      const rarityText = this.add.text(0, 40, card.rarity.toUpperCase(), {
        fontSize: '9px',
        color: rarityColor,
        fontFamily: 'monospace',
      }).setOrigin(0.5)
      container.add(rarityText)

      container.setSize(cardWidth, 180)
      container.setInteractive(
        new Phaser.Geom.Rectangle(-cardWidth / 2, -120, cardWidth, 180),
        Phaser.Geom.Rectangle.Contains
      )

      const selectionOverlay = this.add.graphics()
      selectionOverlay.setVisible(false)
      container.add(selectionOverlay)

      container.on('pointerdown', () => {
        this.toggleCardSelection(index, container, bg, selectionOverlay, cardWidth)
      })

      container.on('pointerover', () => {
        if (!this.selectedCards.has(index)) {
          this.tweens.add({
            targets: container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 100,
          })
        }
      })

      container.on('pointerout', () => {
        if (!this.selectedCards.has(index)) {
          this.tweens.add({
            targets: container,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
          })
        }
      })

      this.cardContainers.push(container)
    })
  }

  private toggleCardSelection(
    index: number,
    container: Phaser.GameObjects.Container,
    bg: Phaser.GameObjects.Graphics,
    overlay: Phaser.GameObjects.Graphics,
    cardWidth: number
  ): void {
    if (this.selectedCards.has(index)) {
      this.selectedCards.delete(index)
      bg.clear()
      const color = this.getTypeColor(this.rewardCards[index].type)
      bg.fillStyle(0x1e293b, 1)
      bg.fillRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      bg.lineStyle(2, color, 1)
      bg.strokeRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      overlay.setVisible(false)
      container.setScale(1)
    } else if (this.selectedCards.size < this.maxSelect) {
      audioManager.playClick()
      this.selectedCards.add(index)
      bg.clear()
      const color = this.getTypeColor(this.rewardCards[index].type)
      bg.fillStyle(0x1e293b, 1)
      bg.fillRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      bg.lineStyle(3, 0x22c55e, 1)
      bg.strokeRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      overlay.clear()
      overlay.fillStyle(0x22c55e, 0.15)
      overlay.fillRoundedRect(-cardWidth / 2, -120, cardWidth, 180, 8)
      overlay.setVisible(true)
      container.setScale(1.05)
    }

    this.selectionText.setText(
      `Selected: ${this.selectedCards.size}/${this.maxSelect}` +
        (this.selectedCards.size === this.maxSelect ? ' (max)' : '')
    )
  }

  private createConfirmButton(): void {
    this.confirmBtn = this.add
      .text(this.scale.width / 2, this.scale.height - 40, '[ CONTINUE ]', {
        fontSize: '22px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#3b82f6',
        padding: { x: 24, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    this.confirmBtn.on('pointerover', () => this.confirmBtn.setColor('#fbbf24'))
    this.confirmBtn.on('pointerout', () => this.confirmBtn.setColor('#ffffff'))

    this.confirmBtn.on('pointerdown', () => {
      audioManager.playClick()
      this.confirmSelection()
    })
  }

  private confirmSelection(): void {
    const newCards: CardDefinition[] = []
    this.selectedCards.forEach((index) => {
      const card = { ...this.rewardCards[index] }
      newCards.push(card)
    })

    const updatedDeck = [...this.sceneData.deck, ...newCards]
    if (updatedDeck.length > 20) {
      updatedDeck.splice(20)
    }

    const goldTotal = this.sceneData.gold + this.sceneData.goldEarned

    if (this.sceneData.isBoss) {
      const newFloor = this.sceneData.floor + 1

      if (newFloor > 3) {
        this.scene.start('GameOverScene', {
          won: true,
          score: goldTotal + this.sceneData.monstersKilled * 10 + newCards.length * 5,
          floor: this.sceneData.floor,
          monstersKilled: this.sceneData.monstersKilled,
          gold: goldTotal,
          deckSize: updatedDeck.length,
        })
        return
      }

      this.scene.start('MapScene', {
        floor: newFloor,
        deck: updatedDeck,
        hp: this.sceneData.hp,
        maxHp: this.sceneData.maxHp,
        gold: goldTotal,
        monstersKilled: this.sceneData.monstersKilled,
        currentRow: 0,
      })
    } else {
      const updatedMonsKilled = this.sceneData.monstersKilled + 1
      this.scene.start('MapScene', {
        floor: this.sceneData.floor,
        deck: updatedDeck,
        hp: this.sceneData.hp,
        maxHp: this.sceneData.maxHp,
        gold: goldTotal,
        monstersKilled: updatedMonsKilled,
        currentRow: this.sceneData.currentRow ?? 0,
      })
    }
  }

  private getTypeColor(type: string): number {
    const colors: Record<string, number> = {
      attack: 0xef4444,
      defend: 0x3b82f6,
      heal: 0x22c55e,
      draw: 0xa855f7,
      special: 0xf59e0b,
    }
    return colors[type] ?? 0xffffff
  }
}
