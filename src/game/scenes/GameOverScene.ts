import Phaser from 'phaser'
import { gameEvents, GameEvents } from '../events'
import { calculateEssenceEarned } from '../data/upgrades'
import { audioManager } from '../systems/AudioManager'

interface GameOverData {
  won: boolean
  score: number
  floor: number
  monstersKilled: number
  gold: number
  deckSize: number
}

export class GameOverScene extends Phaser.Scene {
  private sceneData!: GameOverData
  private submitted = false

  constructor() {
    super({ key: 'GameOverScene' })
  }

  create(data: GameOverData): void {
    this.cameras.main.fadeIn(500, 0, 0, 0)
    this.submitted = false

    this.sceneData = data

    const cx = this.scale.width / 2
    const cy = this.scale.height / 2

    const essenceEarned = calculateEssenceEarned(
      data.floor,
      data.monstersKilled,
      data.gold,
      data.won
    )

    this.add
      .text(cx, cy - 160, data.won ? 'VICTORY' : 'DEFEATED', {
        fontSize: '56px',
        color: data.won ? '#22c55e' : '#ef4444',
        fontFamily: 'monospace',
        fontStyle: 'bold',
      })
      .setOrigin(0.5)

    this.add
      .text(cx, cy - 100, `Score: ${data.score}`, {
        fontSize: '28px',
        color: '#fbbf24',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)

    this.add
      .text(cx, cy - 70, `+${essenceEarned} essence`, {
        fontSize: '18px',
        color: '#a855f7',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)

    const stats = [
      `Floor reached: ${data.floor}`,
      `Monsters killed: ${data.monstersKilled}`,
      `Gold collected: ${data.gold}`,
      `Deck size: ${data.deckSize}`,
    ]

    stats.forEach((stat, i) => {
      this.add
        .text(cx, cy - 30 + i * 26, stat, {
          fontSize: '15px',
          color: '#94a3b8',
          fontFamily: 'monospace',
        })
        .setOrigin(0.5)
    })

    const btn = this.add
      .text(cx, cy + 90, '[ MAIN MENU ]', {
        fontSize: '22px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#3b82f6',
        padding: { x: 24, y: 12 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    btn.on('pointerover', () => btn.setColor('#fbbf24'))
    btn.on('pointerout', () => btn.setColor('#ffffff'))
    btn.on('pointerdown', () => {
      audioManager.playClick()
      this.submitAndExit(essenceEarned)
    })

    this.createMuteButton()
  }

  private submitAndExit(essenceEarned: number): void {
    if (!this.submitted) {
      this.submitted = true
      gameEvents.emit(GameEvents.RUN_END, {
        won: this.sceneData.won,
        score: this.sceneData.score,
        floor: this.sceneData.floor,
        monstersKilled: this.sceneData.monstersKilled,
        goldCollected: this.sceneData.gold,
        deckSize: this.sceneData.deckSize,
        essenceEarned,
      })
    }

    this.cameras.main.fadeOut(300)
    this.time.delayedCall(300, () => {
      this.scene.start('BootScene')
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
