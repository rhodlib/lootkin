import Phaser from 'phaser'
import type { CardDefinition } from '@/types/game'
import { CONSUMABLE_CARDS } from '../data/cards'
import { audioManager } from '../systems/AudioManager'

interface MerchantSceneData {
  gold: number
  hp: number
  maxHp: number
  deck: CardDefinition[]
  floor: number
  monstersKilled?: number
  currentRow?: number
}

interface ShopItem {
  card: CardDefinition
  price: number
  sold: boolean
}

export class MerchantScene extends Phaser.Scene {
  private sceneData!: MerchantSceneData
  private shopItems: ShopItem[] = []
  private itemContainers: Phaser.GameObjects.Container[] = []
  private goldText!: Phaser.GameObjects.Text
  private continueBtn!: Phaser.GameObjects.Text
  private feedbackText!: Phaser.GameObjects.Text

  constructor() {
    super({ key: 'MerchantScene' })
  }

  init(data: MerchantSceneData): void {
    this.sceneData = data
    this.shopItems = []
    this.itemContainers = []
  }

  create(): void {
    this.cameras.main.fadeIn(300, 0, 0, 0)

    this.generateShop()
    this.createUI()
    this.createShopItems()
    this.createContinueButton()
  }

  private generateShop(): void {
    const shuffled = [...CONSUMABLE_CARDS].sort(() => Math.random() - 0.5)
    const count = Math.min(4, shuffled.length)

    for (let i = 0; i < count; i++) {
      const card = {
        ...shuffled[i],
        id: `${shuffled[i].id}_${Math.random().toString(36).slice(2, 6)}`,
      }
      const basePrice = card.rarity === 'uncommon' ? 6 : 3
      this.shopItems.push({
        card,
        price: basePrice + Math.floor(Math.random() * 3),
        sold: false,
      })
    }
  }

  private createUI(): void {
    const cx = this.scale.width / 2

    this.add
      .text(cx, 30, 'MERCHANT', {
        fontSize: '32px',
        color: '#22c55e',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)

    this.add
      .text(cx, 70, 'Single-use items for sale', {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 0)

    this.add
      .text(20, 30, `HP: ${this.sceneData.hp}/${this.sceneData.maxHp}`, {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })

    this.goldText = this.add
      .text(20, 52, `Gold: ${this.sceneData.gold}`, {
        fontSize: '14px',
        color: '#fbbf24',
        fontFamily: 'monospace',
      })

    this.feedbackText = this.add
      .text(cx, 100, 'Click an item to buy', {
        fontSize: '13px',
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

  private createShopItems(): void {
    const count = this.shopItems.length
    const itemWidth = 160
    const gap = 20
    const totalWidth = count * itemWidth + (count - 1) * gap
    const startX = (this.scale.width - totalWidth) / 2 + itemWidth / 2
    const y = 180

    this.shopItems.forEach((item, index) => {
      const x = startX + index * (itemWidth + gap)
      const container = this.add.container(x, y)

      const bg = this.add.graphics()
      bg.fillStyle(0x1e293b, 1)
      bg.fillRoundedRect(-itemWidth / 2, -90, itemWidth, 220, 8)
      bg.lineStyle(2, 0x22c55e, 0.5)
      bg.strokeRoundedRect(-itemWidth / 2, -90, itemWidth, 220, 8)
      container.add(bg)

      const color = this.getTypeColor(item.card.type)
      const typeBar = this.add.graphics()
      typeBar.fillStyle(color, 0.2)
      typeBar.fillRoundedRect(-itemWidth / 2, -90, itemWidth, 4, 2)
      container.add(typeBar)

      const nameText = this.add.text(0, -75, item.card.name, {
        fontSize: '13px',
        color: '#ffffff',
        fontFamily: 'monospace',
        wordWrap: { width: itemWidth - 16 },
        align: 'center',
        fontStyle: 'bold',
      }).setOrigin(0.5, 0)
      container.add(nameText)

      const descText = this.add.text(0, -30, item.card.description, {
        fontSize: '10px',
        color: '#cbd5e1',
        fontFamily: 'monospace',
        wordWrap: { width: itemWidth - 16 },
        align: 'center',
      }).setOrigin(0.5, 0)
      container.add(descText)

      const priceBg = this.add.graphics()
      priceBg.fillStyle(0x1a1a2e, 1)
      priceBg.fillRoundedRect(-30, 30, 60, 24, 4)
      priceBg.lineStyle(1, 0xfbbf24, 0.8)
      priceBg.strokeRoundedRect(-30, 30, 60, 24, 4)
      container.add(priceBg)

      const priceText = this.add.text(0, 42, `${item.price} g`, {
        fontSize: '13px',
        color: '#fbbf24',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5)
      container.add(priceText)

      container.setSize(itemWidth, 220)
      container.setInteractive(
        new Phaser.Geom.Rectangle(-itemWidth / 2, -90, itemWidth, 220),
        Phaser.Geom.Rectangle.Contains
      )

      const soldOverlay = this.add.graphics()
      soldOverlay.setVisible(false)
      container.add(soldOverlay)

      container.on('pointerdown', () => {
        this.buyItem(index, container, bg, soldOverlay, itemWidth, priceText)
      })

      container.on('pointerover', () => {
        if (!item.sold) {
          this.tweens.add({
            targets: container,
            scaleX: 1.05,
            scaleY: 1.05,
            duration: 100,
          })
        }
      })

      container.on('pointerout', () => {
        if (!item.sold) {
          this.tweens.add({
            targets: container,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
          })
        }
      })

      this.itemContainers.push(container)
    })
  }

  private buyItem(
    index: number,
    container: Phaser.GameObjects.Container,
    bg: Phaser.GameObjects.Graphics,
    overlay: Phaser.GameObjects.Graphics,
    itemWidth: number,
    priceText: Phaser.GameObjects.Text
  ): void {
    const item = this.shopItems[index]
    if (item.sold) return
    if (this.sceneData.gold < item.price) {
      this.feedbackText.setText('Not enough gold!')
      this.feedbackText.setColor('#ef4444')
      return
    }

    item.sold = true
    this.sceneData.gold -= item.price
    this.sceneData.deck.push(item.card)
    audioManager.playBuy()

    this.goldText.setText(`Gold: ${this.sceneData.gold}`)

    bg.clear()
    bg.fillStyle(0x1e293b, 0.5)
    bg.fillRoundedRect(-itemWidth / 2, -90, itemWidth, 220, 8)
    bg.lineStyle(2, 0x64748b, 0.5)
    bg.strokeRoundedRect(-itemWidth / 2, -90, itemWidth, 220, 8)

    overlay.clear()
    overlay.fillStyle(0x000000, 0.4)
    overlay.fillRoundedRect(-itemWidth / 2, -90, itemWidth, 220, 8)
    overlay.setVisible(true)

    const soldText = this.add.text(0, 80, 'SOLD', {
      fontSize: '14px',
      color: '#22c55e',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5)
    container.add(soldText)

    container.disableInteractive()

    this.feedbackText.setText(`Bought ${item.card.name}!`)
    this.feedbackText.setColor('#22c55e')
  }

  private createContinueButton(): void {
    this.continueBtn = this.add
      .text(this.scale.width / 2, this.scale.height - 40, '[ LEAVE SHOP ]', {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#475569',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    this.continueBtn.on('pointerover', () => this.continueBtn.setColor('#fbbf24'))
    this.continueBtn.on('pointerout', () => this.continueBtn.setColor('#ffffff'))

    this.continueBtn.on('pointerdown', () => {
      audioManager.playClick()
      this.cameras.main.fadeOut(250)
      this.time.delayedCall(250, () => {
        this.scene.start('MapScene', {
          floor: this.sceneData.floor,
          deck: this.sceneData.deck,
          hp: this.sceneData.hp,
          maxHp: this.sceneData.maxHp,
          gold: this.sceneData.gold,
          monstersKilled: this.sceneData.monstersKilled ?? 0,
          currentRow: this.sceneData.currentRow ?? 0,
        })
      })
    })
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
