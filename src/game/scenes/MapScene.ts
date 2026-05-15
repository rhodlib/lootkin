import Phaser from 'phaser'
import type { MapNode, CardDefinition, UpgradesState } from '@/types/game'
import { generateMap } from '../data/map'
import { getStarterDeck } from '../data/cards'
import { DEFAULT_UPGRADES, getUpgradeEffect } from '../data/upgrades'
import { gameBridge } from '../bridge'
import { audioManager } from '../systems/AudioManager'

interface MapSceneData {
  floor?: number
  deck?: CardDefinition[]
  hp?: number
  maxHp?: number
  gold?: number
  monstersKilled?: number
  upgrades?: UpgradesState
  currentRow?: number
}

const NODE_COLORS: Record<string, number> = {
  combat: 0xffffff,
  elite: 0xf97316,
  merchant: 0x22c55e,
  rest: 0x3b82f6,
  boss: 0xef4444,
}

const NODE_LABELS: Record<string, string> = {
  combat: '?',
  elite: '!',
  merchant: '$',
  rest: '+',
  boss: 'B',
}

export class MapScene extends Phaser.Scene {
  private nodes: MapNode[] = []
  private nodeSprites: Map<string, Phaser.GameObjects.Container> = new Map()
  private linesGraphics!: Phaser.GameObjects.Graphics
  private floorText!: Phaser.GameObjects.Text
  private statsText!: Phaser.GameObjects.Text
  private infoText!: Phaser.GameObjects.Text

  private floor = 1
  private deck: CardDefinition[] = []
  private hp = 80
  private maxHp = 80
  private gold = 10
  private monstersKilled = 0
  private upgrades: UpgradesState = DEFAULT_UPGRADES
  private actionBonus = 0
  private drawBonus = 0
  private currentRow = 0
  private totalRows = 6

  constructor() {
    super({ key: 'MapScene' })
  }

  init(data: MapSceneData): void {
    this.floor = data.floor ?? 1
    this.deck = data.deck ?? getStarterDeck()
    this.hp = data.hp ?? 80
    this.maxHp = data.maxHp ?? 80
    this.gold = data.gold ?? 10
    this.monstersKilled = data.monstersKilled ?? 0
    this.upgrades = data.upgrades ?? gameBridge.upgrades ?? DEFAULT_UPGRADES
    this.currentRow = data.currentRow ?? 0
    const effects = getUpgradeEffect(this.upgrades)
    this.actionBonus = effects.actionBonus
    this.drawBonus = effects.drawBonus
  }

  create(): void {
    this.cameras.main.fadeIn(300, 0, 0, 0)
    this.nodes = generateMap(this.floor)
    this.nodeSprites.clear()

    this.createUI()
    this.drawConnections()
    this.createNodes()
  }

  private createUI(): void {
    const cx = this.scale.width / 2

    this.floorText = this.add
      .text(cx, 16, `Floor ${this.floor}`, {
        fontSize: '28px',
        color: '#fbbf24',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0)

    this.add
      .text(cx, 48, `Progress: row ${this.currentRow + 1} / ${this.totalRows}`, {
        fontSize: '14px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 0)

    const rowLabelY = 120
    const spacingY = 90
    for (let i = 0; i < this.totalRows; i++) {
      const y = rowLabelY + i * spacingY
      const label = i === this.totalRows - 1 ? 'BOSS' : `${i + 1}`
      const color = i < this.currentRow ? '#475569' : i === this.currentRow ? '#fbbf24' : '#1e293b'
      this.add.text(20, y, label, {
        fontSize: i === this.totalRows - 1 ? '11px' : '13px',
        color,
        fontFamily: 'monospace',
        fontStyle: i === this.currentRow ? 'bold' : 'normal',
      }).setOrigin(0.5)
    }

    this.statsText = this.add
      .text(this.scale.width - 16, this.scale.height - 40, '', {
        fontSize: '13px',
        color: '#94a3b8',
        fontFamily: 'monospace',
        align: 'right',
      })
      .setOrigin(1, 1)

    this.statsText.setText(
      `HP: ${this.hp}/${this.maxHp}  Gold: ${this.gold}  Deck: ${this.deck.length}`
    )

    this.infoText = this.add
      .text(cx, this.scale.height - 20, 'Choose your path', {
        fontSize: '13px',
        color: '#64748b',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5, 1)

    this.createMuteButton()
  }

  private drawConnections(): void {
    this.linesGraphics = this.add.graphics()

    this.nodes.forEach((node) => {
      const nodeRow = this.getNodeRow(node)
      node.connections.forEach((targetId) => {
        const target = this.nodes.find((n) => n.id === targetId)
        if (!target) return
        const targetRow = this.getNodeRow(target)

        const isActive = nodeRow === this.currentRow || targetRow === this.currentRow
        const isCompleted = nodeRow < this.currentRow && targetRow < this.currentRow
        const isFuture = nodeRow > this.currentRow && targetRow > this.currentRow

        let thickness: number
        let color: number
        let alpha: number

        if (isActive) {
          thickness = 3
          color = 0xfbbf24
          alpha = 0.7
        } else if (isCompleted) {
          thickness = 2
          color = 0x475569
          alpha = 0.5
        } else if (isFuture) {
          thickness = 1
          color = 0x1e293b
          alpha = 0.3
        } else {
          thickness = 1
          color = 0x334155
          alpha = 0.4
        }

        this.linesGraphics.lineStyle(thickness, color, alpha)
        this.linesGraphics.beginPath()
        this.linesGraphics.moveTo(node.x, node.y)
        this.linesGraphics.lineTo(target.x, target.y)
        this.linesGraphics.strokePath()
      })
    })
  }

  private getNodeRow(node: MapNode): number {
    return Math.round((node.y - 120) / 90)
  }

  private createNodes(): void {
    this.nodes.forEach((node) => {
      const color = NODE_COLORS[node.type] ?? 0xffffff
      const label = NODE_LABELS[node.type] ?? '?'
      const nodeRow = this.getNodeRow(node)

      const container = this.add.container(node.x, node.y)

      const dot = this.add.graphics()
      const size = node.type === 'boss' ? 18 : 14

      if (nodeRow < this.currentRow) {
        dot.fillStyle(0x2d3748, 1)
        dot.fillCircle(0, 0, size)
        dot.lineStyle(2, 0x4a5568, 0.5)
        dot.strokeCircle(0, 0, size)
        container.setAlpha(0.35)
      } else if (nodeRow > this.currentRow) {
        dot.fillStyle(0x1a202c, 1)
        dot.fillCircle(0, 0, size)
        dot.lineStyle(1, 0x2d3748, 0.4)
        dot.strokeCircle(0, 0, size)
        container.setAlpha(0.5)
      } else {
        dot.fillStyle(color, 1)
        dot.fillCircle(0, 0, size)
        dot.lineStyle(2, 0xffffff, 0.4)
        dot.strokeCircle(0, 0, size)

        const glow = this.add.graphics()
        glow.fillStyle(color, 0.15)
        glow.fillCircle(0, 0, size + 6)
        container.add(glow)
        container.sendToBack(glow)
      }

      container.add(dot)

      const text = this.add.text(0, 0, label, {
        fontSize: node.type === 'boss' ? '16px' : '12px',
        color: nodeRow === this.currentRow ? '#ffffff' : '#4a5568',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      }).setOrigin(0.5)
      container.add(text)

      if (nodeRow === this.currentRow) {
        const hitArea = new Phaser.Geom.Circle(0, 0, size + 6)
        container.setInteractive(hitArea, Phaser.Geom.Circle.Contains)

        container.on('pointerover', () => {
          this.tweens.add({
            targets: container,
            scaleX: 1.3,
            scaleY: 1.3,
            duration: 100,
            ease: 'Power2',
          })
          this.showNodeInfo(node)
        })

        container.on('pointerout', () => {
          this.tweens.add({
            targets: container,
            scaleX: 1,
            scaleY: 1,
            duration: 100,
            ease: 'Power2',
          })
          this.infoText.setText('Choose your path')
        })

        container.on('pointerdown', () => {
          this.onNodeClick(node)
        })
      }

      this.tweens.add({
        targets: container,
        alpha: { from: 0, to: container.alpha },
        y: { from: node.y - 10, to: node.y },
        duration: 300,
        delay: (node.y / 800) * 200,
        ease: 'Power2',
      })

      this.nodeSprites.set(node.id, container)
    })
  }

  private showNodeInfo(node: MapNode): void {
    const labels: Record<string, string> = {
      combat: 'Combat',
      elite: 'Elite',
      merchant: 'Merchant',
      rest: 'Rest Site',
      boss: 'BOSS',
    }
    const monsterInfo =
      node.monster ? ` - ${node.monster.name} (${node.monster.hp} HP)` : ''
    this.infoText.setText(`${labels[node.type] ?? '?'}${monsterInfo}`)
  }

  private onNodeClick(node: MapNode): void {
    audioManager.playNodeSelect()
    const nextRow = this.currentRow + 1

    this.cameras.main.fadeOut(250, 0, 0, 0)
    this.time.delayedCall(250, () => {
      switch (node.type) {
        case 'combat':
        case 'elite':
        case 'boss':
          this.scene.start('CombatScene', {
            playerHp: this.hp,
            playerMaxHp: this.maxHp,
            deck: this.deck,
            floor: this.floor,
            gold: this.gold,
            monster: node.monster,
            monstersKilled: this.monstersKilled,
            isBoss: node.type === 'boss',
            nodeId: node.id,
            actionBonus: this.actionBonus,
            drawBonus: this.drawBonus,
            currentRow: nextRow,
          })
          break
        case 'merchant':
          this.scene.start('MerchantScene', {
            gold: this.gold,
            hp: this.hp,
            maxHp: this.maxHp,
            deck: this.deck,
            floor: this.floor,
            monstersKilled: this.monstersKilled,
            currentRow: nextRow,
          })
          break
        case 'rest':
          this.handleRest(node, nextRow)
          break
        default:
          this.scene.start('CombatScene', {
            playerHp: this.hp,
            playerMaxHp: this.maxHp,
            deck: this.deck,
            floor: this.floor,
            gold: this.gold,
            actionBonus: this.actionBonus,
            drawBonus: this.drawBonus,
            currentRow: nextRow,
          })
      }
    })
  }

  private handleRest(node: MapNode, nextRow: number): void {
    const healAmount = Math.floor(this.maxHp * 0.3)
    this.hp = Math.min(this.maxHp, this.hp + healAmount)
    this.currentRow = nextRow

    this.cameras.main.fadeIn(200)

    const cx = this.scale.width / 2
    const cy = this.scale.height / 2

    this.add
      .text(cx, cy - 30, 'REST', {
        fontSize: '36px',
        color: '#3b82f6',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)

    this.add
      .text(cx, cy + 10, `Healed +${healAmount} HP`, {
        fontSize: '20px',
        color: '#22c55e',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)

    const btn = this.add
      .text(cx, cy + 60, '[ CONTINUE ]', {
        fontSize: '20px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#3b82f6',
        padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    btn.on('pointerdown', () => {
      this.returnToMap()
    })
  }

  returnToMap(): void {
    this.cameras.main.fadeOut(200)
    this.time.delayedCall(200, () => {
      this.scene.restart({
        floor: this.floor,
        deck: this.deck,
        hp: this.hp,
        maxHp: this.maxHp,
        gold: this.gold,
        monstersKilled: this.monstersKilled,
        upgrades: this.upgrades,
        currentRow: this.currentRow,
      })
    })
  }

  private createMuteButton(): void {
    const btn = this.add.text(this.scale.width - 16, 8, audioManager.muted ? '[MUTED]' : '[SOUND]', {
      fontSize: '11px',
      color: '#64748b',
      fontFamily: 'monospace',
    }).setOrigin(1, 0).setInteractive({ useHandCursor: true })

    btn.on('pointerdown', () => {
      const m = audioManager.toggleMute()
      btn.setText(m ? '[MUTED]' : '[SOUND]')
    })
  }
}
