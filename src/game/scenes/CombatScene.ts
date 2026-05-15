import Phaser from 'phaser'
import type { CardDefinition, MonsterDefinition } from '@/types/game'
import { CombatSystem } from '../systems/CombatSystem'
import { CardUI } from '../entities/Card'
import { getStarterDeck } from '../data/cards'
import { getMonsterForFloor } from '../data/monsters'
import { getMonsterSprite } from '../data/monsterSprites'
import { audioManager } from '../systems/AudioManager'

interface CombatSceneData {
  playerHp: number
  playerMaxHp: number
  deck: CardDefinition[]
  floor: number
  gold: number
  monster?: MonsterDefinition
  monstersKilled?: number
  isBoss?: boolean
  nodeId?: string
  actionBonus?: number
  drawBonus?: number
  currentRow?: number
}

const L = {
  MONSTER_NAME_Y: 14,
  MONSTER_HP_BAR_Y: 38,
  MONSTER_HP_TEXT_Y: 54,
  MONSTER_BLOCK_Y: 68,
  MONSTER_INTENT_Y: 82,
  MONSTER_SPRITE_CY: 140,
  LOG_Y: 210,
  PLAYER_STATS_Y: 310,
  PLAYER_HP_BAR_Y: 310,
  PLAYER_HP_TEXT_Y: 326,
  PLAYER_BLOCK_Y: 340,
  ACTIONS_Y: 310,
  GOLD_Y: 326,
  DECK_STATS_Y: 340,
  CARDS_Y: 470,
  END_TURN_Y: 700,
  MONSTER_HP_BAR_W: 220,
  PLAYER_HP_BAR_W: 300,
}

export class CombatScene extends Phaser.Scene {
  private combat!: CombatSystem
  private cardUIs: CardUI[] = []
  private monsterSprite!: Phaser.GameObjects.Image
  private monsterSpriteDef!: { sheet: string; frame: number; scale: number; tint?: number }
  private monsterNameText!: Phaser.GameObjects.Text
  private monsterHpBar!: Phaser.GameObjects.Graphics
  private monsterHpText!: Phaser.GameObjects.Text
  private monsterBlockText!: Phaser.GameObjects.Text
  private monsterIntentText!: Phaser.GameObjects.Text

  private playerHpText!: Phaser.GameObjects.Text
  private playerBlockText!: Phaser.GameObjects.Text
  private playerHpBar!: Phaser.GameObjects.Graphics
  private actionsText!: Phaser.GameObjects.Text
  private goldText!: Phaser.GameObjects.Text
  private deckCountText!: Phaser.GameObjects.Text
  private discardCountText!: Phaser.GameObjects.Text
  private floorText!: Phaser.GameObjects.Text
  private turnText!: Phaser.GameObjects.Text
  private logText!: Phaser.GameObjects.Text
  private endTurnBtn!: Phaser.GameObjects.Text
  private logMessages: string[] = []

  private monstersKilled = 0
  private isBoss = false
  private _nodeId: string | null = null
  private actionBonus = 0
  private currentRow = 0

  constructor() {
    super({ key: 'CombatScene' })
  }

  init(data: CombatSceneData): void {
    const deck = data.deck ?? getStarterDeck()
    const monster = data.monster ?? getMonsterForFloor(data.floor ?? 1)!
    const floor = data.floor ?? 1
    const gold = data.gold ?? 0

    this.monstersKilled = data.monstersKilled ?? 0
    this.isBoss = data.isBoss ?? false
    this._nodeId = data.nodeId ?? null
    this.actionBonus = data.actionBonus ?? 0
    this.currentRow = data.currentRow ?? 0

    this.combat = new CombatSystem(
      data.playerHp ?? 80,
      data.playerMaxHp ?? 80,
      deck,
      monster,
      floor,
      gold,
      () => this.syncUI()
    )

    this.combat.turnManager.maxActions = 3 + this.actionBonus
    this.combat.turnManager.actionsRemaining = 3 + this.actionBonus
  }

  create(): void {
    this.cameras.main.fadeIn(200, 0, 0, 0)
    this.logMessages = []

    this.createTopBar()
    this.createMonsterUI()
    this.createLog()
    this.createPlayerStats()
    this.createEndTurnButton()

    this.combat.init()
    this.syncUI()
    this.addLog('Combat started!')
    audioManager.playCombatStart()
    this.createMuteButton()
  }

  private createTopBar(): void {
    this.floorText = this.add.text(this.scale.width - 16, 8, '', {
      fontSize: '13px',
      color: '#94a3b8',
      fontFamily: 'monospace',
    }).setOrigin(1, 0)

    this.turnText = this.add.text(16, 8, '', {
      fontSize: '13px',
      color: '#94a3b8',
      fontFamily: 'monospace',
    })
  }

  private createMonsterUI(): void {
    const cx = this.scale.width / 2

    this.monsterNameText = this.add.text(cx, L.MONSTER_NAME_Y, '', {
      fontSize: '22px',
      color: '#ffffff',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5, 0)

    this.monsterHpBar = this.add.graphics()
    this.monsterHpText = this.add.text(cx, L.MONSTER_HP_TEXT_Y, '', {
      fontSize: '12px',
      color: '#fca5a5',
      fontFamily: 'monospace',
    }).setOrigin(0.5, 0)

    this.monsterBlockText = this.add.text(cx - 140, L.MONSTER_BLOCK_Y, '', {
      fontSize: '11px',
      color: '#93c5fd',
      fontFamily: 'monospace',
    }).setOrigin(0, 0)

    this.monsterIntentText = this.add.text(cx + 140, L.MONSTER_BLOCK_Y, '', {
      fontSize: '11px',
      color: '#fbbf24',
      fontFamily: 'monospace',
    }).setOrigin(1, 0)

    this.monsterSprite = this.add.image(cx, L.MONSTER_SPRITE_CY, '__MISSING')
    this.updateMonsterSprite()
  }

  private updateMonsterSprite(): void {
    const monsterId = this.combat.monster.id
    const def = getMonsterSprite(monsterId, this.isBoss)

    const sheetKey = def.sheet
    if (this.textures.exists(sheetKey)) {
      const frames = this.textures.get(sheetKey).getFrameNames()
      const frameName = `${def.frame}`
      if (frames.includes(frameName)) {
        this.monsterSprite.setTexture(sheetKey, frameName)
      }
    }

    this.monsterSpriteDef = def
    this.monsterSprite.setScale(def.scale * (this.isBoss ? 1.3 : 1))

    if (def.tint !== undefined) {
      this.monsterSprite.setTint(def.tint)
    } else {
      this.monsterSprite.clearTint()
    }
  }

  private createLog(): void {
    this.logText = this.add.text(20, L.LOG_Y, '', {
      fontSize: '10px',
      color: '#64748b',
      fontFamily: 'monospace',
      wordWrap: { width: 280 },
      lineSpacing: 2,
    })
  }

  private createPlayerStats(): void {
    const cx = this.scale.width / 2

    const panelW = 300
    const panelGap = 24
    const leftX = cx - panelW - panelGap / 2
    const rightX = cx + panelGap / 2

    const leftPanel = this.add.graphics()
    leftPanel.fillStyle(0x0f1729, 0.6)
    leftPanel.fillRoundedRect(leftX, L.PLAYER_STATS_Y - 4, panelW, 64, 6)
    leftPanel.lineStyle(1, 0x1e293b, 0.8)
    leftPanel.strokeRoundedRect(leftX, L.PLAYER_STATS_Y - 4, panelW, 64, 6)

    const rightPanel = this.add.graphics()
    rightPanel.fillStyle(0x0f1729, 0.6)
    rightPanel.fillRoundedRect(rightX, L.PLAYER_STATS_Y - 4, panelW, 64, 6)
    rightPanel.lineStyle(1, 0x1e293b, 0.8)
    rightPanel.strokeRoundedRect(rightX, L.PLAYER_STATS_Y - 4, panelW, 64, 6)

    this.playerHpBar = this.add.graphics()

    this.playerHpText = this.add.text(leftX + 10, L.PLAYER_HP_TEXT_Y, '', {
      fontSize: '13px',
      color: '#ffffff',
      fontFamily: 'monospace',
    })

    this.playerBlockText = this.add.text(leftX + 10, L.PLAYER_BLOCK_Y, '', {
      fontSize: '12px',
      color: '#93c5fd',
      fontFamily: 'monospace',
    })

    this.actionsText = this.add.text(rightX + 10, L.ACTIONS_Y, '', {
      fontSize: '13px',
      color: '#fbbf24',
      fontFamily: 'monospace',
    })

    this.goldText = this.add.text(rightX + 10, L.GOLD_Y, '', {
      fontSize: '13px',
      color: '#fbbf24',
      fontFamily: 'monospace',
    })

    this.deckCountText = this.add.text(rightX + 10, L.DECK_STATS_Y, '', {
      fontSize: '11px',
      color: '#64748b',
      fontFamily: 'monospace',
    })

    this.discardCountText = this.add.text(rightX + 10, L.DECK_STATS_Y + 16, '', {
      fontSize: '11px',
      color: '#64748b',
      fontFamily: 'monospace',
    })
  }

  private createEndTurnButton(): void {
    this.endTurnBtn = this.add
      .text(this.scale.width - 16, L.END_TURN_Y, '[ END TURN ]', {
        fontSize: '16px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#475569',
        padding: { x: 14, y: 8 },
      })
      .setOrigin(1, 0)
      .setInteractive({ useHandCursor: true })

    this.endTurnBtn.on('pointerover', () => this.endTurnBtn.setColor('#fbbf24'))
    this.endTurnBtn.on('pointerout', () => this.endTurnBtn.setColor('#ffffff'))
    this.endTurnBtn.on('pointerdown', () => {
      if (this.combat.turnManager.phase === 'play' && !this.combat.isOver) {
        this.endPlayerTurn()
      }
    })
  }

  private createCardUI(): void {
    this.cardUIs.forEach((c) => c.container.destroy())
    this.cardUIs = []

    const hand = this.combat.deckManager.hand
    const count = hand.length
    if (count === 0) return

    const cardWidth = CardUI.getCardWidth()
    const gap = 10
    const totalWidth = count * cardWidth + (count - 1) * gap
    const startX = (this.scale.width - totalWidth) / 2 + cardWidth / 2

    for (let i = 0; i < count; i++) {
      const x = startX + i * (cardWidth + gap)
      const cardUI = new CardUI(this, hand[i], x, L.CARDS_Y)

      const idx = i
      cardUI.setOnClick(() => this.playCard(idx))

      cardUI.container.setAlpha(0)
      cardUI.container.setScale(0.85)
      this.tweens.add({
        targets: cardUI.container,
        alpha: 1,
        scaleX: 1,
        scaleY: 1,
        y: { from: L.CARDS_Y + 40, to: L.CARDS_Y },
        duration: 250,
        delay: i * 50,
        ease: 'Back.easeOut',
      })

      this.cardUIs.push(cardUI)
    }

    this.updateCardStates()
  }

  private updateCardStates(): void {
    const state = this.combat.getState()
    this.cardUIs.forEach((cardUI, i) => {
      const handCard = this.combat.deckManager.hand[i]
      if (!handCard) {
        cardUI.setDisabled(true)
        return
      }
      const canPlay = state.turnPhase === 'play' && state.actionsRemaining >= handCard.cost && !this.combat.isOver
      cardUI.setDisabled(!canPlay)
    })
  }

  private playCard(handIndex: number): void {
    if (this.combat.isOver || this.combat.turnManager.phase !== 'play') return
    const card = this.combat.deckManager.hand[handIndex]
    if (!card || this.combat.turnManager.actionsRemaining < card.cost) return

    this.cardUIs.forEach((c) => c.setDisabled(true))

    const cardUI = this.cardUIs[handIndex]
    if (cardUI) {
      this.tweens.add({
        targets: cardUI.container,
        x: this.scale.width / 2,
        y: L.MONSTER_SPRITE_CY,
        scaleX: 0.4,
        scaleY: 0.4,
        alpha: 0.3,
        duration: 200,
        ease: 'Power2',
        onComplete: () => cardUI.container.setVisible(false),
      })
    }

    this.time.delayedCall(150, () => {
      this.combat.playCard(handIndex)
      this.addLog(`Played ${card.name}`)
      this.showCardEffects(card)
      this.flashMonster(card)
      if (card.type === 'attack' || card.damage) audioManager.playCardAttack()
      else if (card.type === 'defend') audioManager.playCardDefend()
      else if (card.type === 'heal') audioManager.playCardHeal()
      else if (card.type === 'draw') audioManager.playCardDraw()
      else audioManager.playClick()
      this.createCardUI()
      if (this.combat.isOver) this.onCombatEnd()
    })
  }

  private showCardEffects(card: CardDefinition): void {
    const cx = this.scale.width / 2

    if (card.damage) {
      const num = this.add.text(
        cx + Phaser.Math.Between(-40, 40),
        L.MONSTER_SPRITE_CY - 40,
        `-${card.damage}`,
        { fontSize: '30px', color: '#ef4444', fontFamily: 'monospace', fontStyle: 'bold' }
      ).setOrigin(0.5)

      this.tweens.add({
        targets: num, y: L.MONSTER_SPRITE_CY - 110, alpha: 0,
        duration: 900, ease: 'Power2',
        onComplete: () => num.destroy(),
      })
    }

    if (card.block) {
      const num = this.add.text(
        this.scale.width / 2 - 140, L.PLAYER_BLOCK_Y + 20,
        `+${card.block} block`,
        { fontSize: '16px', color: '#93c5fd', fontFamily: 'monospace', fontStyle: 'bold' }
      )
      this.tweens.add({
        targets: num, y: L.PLAYER_BLOCK_Y, alpha: 0,
        duration: 700, delay: 200, ease: 'Power2',
        onComplete: () => num.destroy(),
      })
    }

    if (card.heal) {
      const num = this.add.text(
        this.scale.width / 2 - 140, L.PLAYER_HP_TEXT_Y + 20,
        `+${card.heal} HP`,
        { fontSize: '16px', color: '#4ade80', fontFamily: 'monospace', fontStyle: 'bold' }
      )
      this.tweens.add({
        targets: num, y: L.PLAYER_HP_TEXT_Y, alpha: 0,
        duration: 700, delay: 200, ease: 'Power2',
        onComplete: () => num.destroy(),
      })
    }
  }

  private flashMonster(card: CardDefinition): void {
    if (!card.damage) return
    this.tweens.add({
      targets: this.monsterSprite,
      alpha: 0.3,
      duration: 50,
      yoyo: true,
      repeat: 2,
    })
  }

  private endPlayerTurn(): void {
    this.cardUIs.forEach((c) => {
      this.tweens.add({
        targets: c.container, alpha: 0, y: L.CARDS_Y + 50,
        duration: 200, ease: 'Power2',
      })
    })

    this.time.delayedCall(200, () => {
      this.combat.endPlayerTurn()
      this.addLog('Player turn ended')

      if (this.combat.isOver) {
        this.onCombatEnd()
        return
      }

      this.time.delayedCall(400, () => {
        this.showMonsterAttack()
        this.time.delayedCall(100, () => {
          this.syncUI()
          this.createCardUI()
          if (this.combat.isOver) this.onCombatEnd()
        })
      })
    })
  }

  private showMonsterAttack(): void {
    audioManager.playMonsterAttack()
    const monster = this.combat.monster
    this.addLog(`Monster attacks for ${monster.attack} damage!`)

    const cx = this.scale.width / 2
    const my = L.MONSTER_SPRITE_CY

    const num = this.add.text(cx + Phaser.Math.Between(-20, 20), my + 30,
      `-${monster.attack}`,
      { fontSize: '22px', color: '#f87171', fontFamily: 'monospace', fontStyle: 'bold' }
    ).setOrigin(0.5)

    this.tweens.add({
      targets: num, y: my + 80, alpha: 0,
      duration: 800, ease: 'Power2',
      onComplete: () => num.destroy(),
    })

    this.tweens.add({
      targets: this.monsterSprite,
      scaleX: { from: 1.05, to: 1 },
      scaleY: { from: 0.95, to: 1 },
      duration: 80,
      yoyo: true,
      repeat: 3,
      ease: 'Power1',
    })
  }

  private onCombatEnd(): void {
    const result = this.combat.getResult()
    if (result.playerWon) {
      audioManager.playVictory()
      this.addLog(`Victory! +${result.goldEarned} gold`)
      this.showCombatResult(true, result.goldEarned)
    } else {
      audioManager.playDefeat()
      this.addLog('You died...')
      this.showCombatResult(false, 0)
    }
  }

  private showCombatResult(won: boolean, goldEarned: number): void {
    this.endTurnBtn.removeInteractive()

    const cx = this.scale.width / 2
    const cy = this.scale.height / 2 - 20

    const resultText = this.add.text(cx, cy - 40, won ? 'VICTORY' : 'DEFEATED', {
      fontSize: '48px',
      color: won ? '#22c55e' : '#ef4444',
      fontFamily: 'monospace',
      fontStyle: 'bold',
    }).setOrigin(0.5).setAlpha(0).setScale(0.5)

    const goldText = won
      ? this.add.text(cx, cy + 10, `+${goldEarned} gold`, {
          fontSize: '22px', color: '#fbbf24', fontFamily: 'monospace',
        }).setOrigin(0.5).setAlpha(0)
      : null

    const continueText = this.add
      .text(cx, cy + 60, '[ CONTINUE ]', {
        fontSize: '20px', color: '#ffffff', fontFamily: 'monospace',
        backgroundColor: '#3b82f6', padding: { x: 20, y: 10 },
      })
      .setOrigin(0.5).setInteractive({ useHandCursor: true }).setAlpha(0)

    this.tweens.add({ targets: resultText, alpha: 1, scaleX: 1, scaleY: 1, duration: 400, delay: 300, ease: 'Back.easeOut' })
    if (goldText) this.tweens.add({ targets: goldText, alpha: 1, duration: 400, delay: 500 })
    this.tweens.add({ targets: continueText, alpha: 1, duration: 300, delay: 700 })

    continueText.on('pointerover', () => continueText.setColor('#fbbf24'))
    continueText.on('pointerout', () => continueText.setColor('#ffffff'))
    continueText.on('pointerdown', () => {
      this.cameras.main.fadeOut(300)
      this.time.delayedCall(300, () => {
        if (won) {
          this.scene.start('RewardScene', {
            goldEarned,
            deck: this.combat.deckManager.getDeck(),
            hp: this.combat.playerHp,
            maxHp: this.combat.playerMaxHp,
            floor: this.combat.floor,
            gold: this.combat.gold + goldEarned,
            monstersKilled: this.monstersKilled + 1,
            isBoss: this.isBoss,
            currentRow: this.currentRow,
          })
        } else {
          this.scene.start('GameOverScene', {
            won: false,
            score: this.combat.gold + this.monstersKilled * 10,
            floor: this.combat.floor,
            monstersKilled: this.monstersKilled,
            gold: this.combat.gold,
            deckSize: this.combat.deckManager.getDeckSize(),
          })
        }
      })
    })
  }

  private syncUI(): void {
    const state = this.combat.getState()
    const cx = this.scale.width / 2

    this.floorText.setText(`Floor ${state.floor}`)
    this.turnText.setText(`Turn ${state.turnNumber}`)

    this.monsterNameText.setText(state.monster.name + (this.isBoss ? ' [BOSS]' : ''))
    this.drawHpBar(this.monsterHpBar, cx - L.MONSTER_HP_BAR_W / 2, L.MONSTER_HP_BAR_Y, L.MONSTER_HP_BAR_W, 10, state.monsterCurrentHp, state.monster.hp, 0xef4444)
    this.monsterHpText.setText(`${state.monsterCurrentHp}/${state.monster.hp}`)

    this.monsterBlockText.setText(state.monsterCurrentBlock > 0 ? `Block: ${state.monsterCurrentBlock}` : '')
    this.monsterIntentText.setText(`ATK: ${state.monster.attack}`)

    this.playerHpText.setText(`HP: ${state.playerHp}/${state.playerMaxHp}`)
    this.drawHpBar(this.playerHpBar, cx - L.PLAYER_HP_BAR_W / 2 - 140, L.PLAYER_HP_BAR_Y, L.PLAYER_HP_BAR_W, 12, state.playerHp, state.playerMaxHp, 0x22c55e)
    this.playerBlockText.setText(state.playerBlock > 0 ? `Block: ${state.playerBlock}` : '')

    this.actionsText.setText(`Actions: ${state.actionsRemaining}/${state.maxActions}`)
    this.goldText.setText(`Gold: ${state.gold}`)
    this.deckCountText.setText(`Draw pile: ${state.drawPile.length}`)
    this.discardCountText.setText(`Discard: ${state.discardPile.length}`)

    this.updateCardStates()
  }

  private drawHpBar(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, cur: number, max: number, color: number): void {
    g.clear()
    const ratio = Math.max(0, cur / max)
    g.fillStyle(0x1e293b, 1)
    g.fillRoundedRect(x, y, w, h, 3)
    if (ratio > 0) {
      g.fillStyle(color, 1)
      g.fillRoundedRect(x + 1, y + 1, (w - 2) * ratio, h - 2, 2)
    }
    g.lineStyle(1, 0x475569, 1)
    g.strokeRoundedRect(x, y, w, h, 3)
  }

  addLog(message: string): void {
    this.logMessages.unshift(message)
    if (this.logMessages.length > 6) this.logMessages.pop()
    this.logText.setText(this.logMessages.join('\n'))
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
