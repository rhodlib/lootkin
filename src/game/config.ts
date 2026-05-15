import Phaser from 'phaser'
import { BootScene } from './scenes/BootScene'

export const GAME_WIDTH = 1280
export const GAME_HEIGHT = 720

export function createGameConfig(
  parent: string | HTMLElement,
  scenes?: Phaser.Types.Scenes.SceneType[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    parent,
    backgroundColor: '#1a1a2e',
    scene: scenes ?? [BootScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    fps: {
      target: 60,
      forceSetTimeOut: false,
    },
  }
}
