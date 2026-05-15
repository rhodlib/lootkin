import Phaser from 'phaser'
import { getStarterDeck } from '../data/cards'
import { getUpgradeEffect, DEFAULT_UPGRADES } from '../data/upgrades'
import { gameBridge } from '../bridge'
import { PixelArtGenerator } from '../systems/PixelArtGenerator'
import type { UpgradesState } from '@/types/game'
import { audioManager } from '../systems/AudioManager'

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' })
  }

  preload() {
    const width = this.scale.width
    const height = this.scale.height

    this.add.text(width / 2, height / 2, 'Loading...', {
      fontSize: '32px',
      color: '#ffffff',
      fontFamily: 'monospace',
    }).setOrigin(0.5)

    this.load.spritesheet('monsters', '/sprites/monsters/monsters.png', { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('rogues', '/sprites/monsters/rogues.png', { frameWidth: 32, frameHeight: 32 })
    this.load.spritesheet('icons_items', '/sprites/icons/items.png', { frameWidth: 32, frameHeight: 32 })
  }

  create() {
    const generator = new PixelArtGenerator(this)
    generator.generateAll()

    const width = this.scale.width
    const height = this.scale.height

    this.add
      .text(width / 2, height / 2 - 80, 'LOOTKIN', {
        fontSize: '72px',
        color: '#fbbf24',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)

    this.add
      .text(width / 2, height / 2 - 10, 'A Roguelike Deckbuilder', {
        fontSize: '20px',
        color: '#94a3b8',
        fontFamily: 'monospace',
      })
      .setOrigin(0.5)

    const startBtn = this.add
      .text(width / 2, height / 2 + 70, '[ START GAME ]', {
        fontSize: '30px',
        color: '#ffffff',
        fontFamily: 'monospace',
        backgroundColor: '#3b82f6',
        padding: { x: 28, y: 14 },
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })

    startBtn.on('pointerover', () => startBtn.setColor('#fbbf24'))
    startBtn.on('pointerout', () => startBtn.setColor('#ffffff'))
    startBtn.on('pointerdown', () => {
      audioManager.playClick()
      this.startRun()
    })

    this.createMuteButton()
  }

  private startRun(): void {
    const deck = getStarterDeck()
    const upgrades: UpgradesState = gameBridge.upgrades ?? DEFAULT_UPGRADES
    const effects = getUpgradeEffect(upgrades)

    const baseHp = 80
    const baseGold = 10
    const maxHp = baseHp + effects.maxHpBonus
    const startHp = maxHp
    const startGold = baseGold + effects.goldBonus

    this.cameras.main.fadeOut(300, 0, 0, 0)
    this.time.delayedCall(300, () => {
      this.scene.start('MapScene', {
        floor: 1,
        deck,
        hp: startHp,
        maxHp,
        gold: startGold,
        monstersKilled: 0,
        upgrades,
        currentRow: 0,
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
