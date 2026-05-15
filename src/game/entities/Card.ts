import Phaser from 'phaser'
import type { CardDefinition } from '@/types/game'

const CARD_WIDTH = 140
const CARD_HEIGHT = 190

const TYPE_COLORS: Record<string, number> = {
  attack: 0xef4444,
  defend: 0x3b82f6,
  heal: 0x22c55e,
  draw: 0xa855f7,
  special: 0xf59e0b,
}

const TYPE_COLORS_LIGHT: Record<string, number> = {
  attack: 0x7f1d1d,
  defend: 0x1e3a5f,
  heal: 0x14532d,
  draw: 0x3b0764,
  special: 0x451a03,
}

export class CardUI {
  scene: Phaser.Scene
  card: CardDefinition
  container: Phaser.GameObjects.Container
  private bg: Phaser.GameObjects.Graphics
  private nameText: Phaser.GameObjects.Text
  private descText: Phaser.GameObjects.Text
  private costText: Phaser.GameObjects.Text
  private costBg: Phaser.GameObjects.Graphics
  private typeLabel: Phaser.GameObjects.Text
  private iconSprite: Phaser.GameObjects.Image
  disabled: boolean
  private baseY: number
  private playClick: (() => void) | null = null
  private isHovered = false

  constructor(scene: Phaser.Scene, card: CardDefinition, x: number, y: number) {
    this.scene = scene
    this.card = card
    this.disabled = false
    this.baseY = y
    this.playClick = null

    this.container = scene.add.container(x, y)

    this.bg = scene.add.graphics()
    this.drawCardBg(false)
    this.container.add(this.bg)

    const color = TYPE_COLORS[card.type] ?? 0xffffff

    this.costBg = scene.add.graphics()
    this.costBg.fillStyle(color, 1)
    this.costBg.fillCircle(-CARD_WIDTH / 2 + 16, -CARD_HEIGHT / 2 + 16, 12)
    this.costBg.lineStyle(2, 0xffffff, 0.5)
    this.costBg.strokeCircle(-CARD_WIDTH / 2 + 16, -CARD_HEIGHT / 2 + 16, 12)
    this.container.add(this.costBg)

    this.costText = scene.add.text(-CARD_WIDTH / 2 + 16, -CARD_HEIGHT / 2 + 16, `${card.cost}`, {
      fontSize: '16px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5)
    this.container.add(this.costText)

    this.nameText = scene.add.text(0, -CARD_HEIGHT / 2 + 36, card.name, {
      fontSize: '13px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
      wordWrap: { width: CARD_WIDTH - 16 },
      align: 'center',
    }).setOrigin(0.5, 0.5)
    this.container.add(this.nameText)

    this.typeLabel = scene.add.text(0, 20, card.type.toUpperCase(), {
      fontSize: '9px',
      color: '#64748b',
      fontFamily: 'monospace',
    }).setOrigin(0.5, 0.5)
    this.container.add(this.typeLabel)

    const iconKey = `icon_${card.type}`
    this.iconSprite = scene.add.image(0, -52, this.scene.textures.exists(iconKey) ? iconKey : '__MISSING')
    this.iconSprite.setScale(1.2)
    this.container.add(this.iconSprite)

    this.descText = scene.add.text(0, 50, card.description, {
      fontSize: '10px',
      color: '#94a3b8',
      fontFamily: 'monospace',
      wordWrap: { width: CARD_WIDTH - 20 },
      align: 'center',
      lineSpacing: 4,
    }).setOrigin(0.5, 0.5)
    this.container.add(this.descText)

    const sep = scene.add.graphics()
    sep.lineStyle(1, 0x334155, 1)
    sep.beginPath()
    sep.moveTo(-CARD_WIDTH / 2 + 10, 10)
    sep.lineTo(CARD_WIDTH / 2 - 10, 10)
    sep.strokePath()
    this.container.add(sep)

    this.container.setSize(CARD_WIDTH, CARD_HEIGHT)
    const hitRect = new Phaser.Geom.Rectangle(
      -CARD_WIDTH / 2, -CARD_HEIGHT / 2,
      CARD_WIDTH, CARD_HEIGHT
    )
    this.container.setInteractive(hitRect, Phaser.Geom.Rectangle.Contains)

    this.container.on('pointerover', () => this.onHover())
    this.container.on('pointerout', () => this.onOut())
    this.container.on('pointerdown', () => this.onClick())
  }

  private onHover(): void {
    if (this.disabled) return
    this.isHovered = true
    this.scene.children.bringToTop(this.container)
    this.drawCardBg(true)

    this.scene.tweens.killTweensOf(this.container)
    this.scene.tweens.add({
      targets: this.container,
      y: this.baseY - 30,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 120,
      ease: 'Power2',
    })
  }

  private onOut(): void {
    if (this.disabled) return
    this.isHovered = false
    this.drawCardBg(false)

    this.scene.tweens.killTweensOf(this.container)
    this.scene.tweens.add({
      targets: this.container,
      y: this.baseY,
      scaleX: 1,
      scaleY: 1,
      duration: 120,
      ease: 'Power2',
    })
  }

  private onClick(): void {
    if (this.disabled) return
    if (this.playClick) this.playClick()
  }

  setDisabled(disabled: boolean): void {
    this.disabled = disabled
    if (!this.container || !this.container.scene) return
    this.container.setAlpha(disabled ? 0.4 : 1)
    if (disabled) {
      this.container.disableInteractive()
    } else {
      const hitRect = new Phaser.Geom.Rectangle(
        -CARD_WIDTH / 2, -CARD_HEIGHT / 2,
        CARD_WIDTH, CARD_HEIGHT
      )
      this.container.setInteractive(hitRect, Phaser.Geom.Rectangle.Contains)
    }
  }

  setOnClick(callback: () => void): void {
    this.playClick = callback
  }

  private drawCardBg(hovered: boolean): void {
    const color = TYPE_COLORS[this.card.type] ?? 0xffffff
    const lightColor = TYPE_COLORS_LIGHT[this.card.type] ?? 0x1e293b

    this.bg.clear()

    this.bg.fillStyle(lightColor, 1)
    this.bg.fillRoundedRect(
      -CARD_WIDTH / 2, -CARD_HEIGHT / 2,
      CARD_WIDTH, CARD_HEIGHT,
      8
    )

    this.bg.fillStyle(0x0f1729, 1)
    this.bg.fillRoundedRect(
      -CARD_WIDTH / 2 + 3, -CARD_HEIGHT / 2 + 3,
      CARD_WIDTH - 6, CARD_HEIGHT - 6,
      6
    )

    const borderWidth = hovered ? 3 : 2
    const borderColor = hovered ? 0xffffff : color
    this.bg.lineStyle(borderWidth, borderColor, hovered ? 1 : 0.8)
    this.bg.strokeRoundedRect(
      -CARD_WIDTH / 2, -CARD_HEIGHT / 2,
      CARD_WIDTH, CARD_HEIGHT,
      8
    )

    if (hovered) {
      this.bg.fillStyle(0xffffff, 0.05)
      this.bg.fillRoundedRect(
        -CARD_WIDTH / 2 + 4, -CARD_HEIGHT / 2 + 4,
        CARD_WIDTH - 8, CARD_HEIGHT - 8,
        5
      )
    }

    const accentY = -CARD_HEIGHT / 2 + 2
    this.bg.fillStyle(color, 0.8)
    this.bg.fillRoundedRect(
      -CARD_WIDTH / 2 + 10, accentY,
      CARD_WIDTH - 20, 3,
      1.5
    )
  }

  static getCardWidth(): number {
    return CARD_WIDTH
  }

  static getCardHeight(): number {
    return CARD_HEIGHT
  }
}
