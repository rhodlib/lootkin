import Phaser from 'phaser'

type Palette = number[]
type PixelData = string[]

interface PixelSprite {
  w: number
  h: number
  palette: Palette
  rows: PixelData
}

export class PixelArtGenerator {
  private scene: Phaser.Scene

  constructor(scene: Phaser.Scene) {
    this.scene = scene
  }

  generateAll(): void {
    const g = this.scene.make.graphics({ x: 0, y: 0 })

    this.genCardIcons(g)
    this.genMonsterSprites(g)
    this.genUIElements(g)

    g.destroy()
  }

  private render(g: Phaser.GameObjects.Graphics, sprite: PixelSprite, scale: number): string {
    const { w, h, palette, rows } = sprite
    g.clear()

    for (let y = 0; y < h; y++) {
      const row = rows[y]
      if (!row) continue
      for (let x = 0; x < w; x++) {
        const ci = parseInt(row[x], 36)
        if (ci <= 0 || ci >= palette.length) continue
        g.fillStyle(palette[ci], 1)
        g.fillRect(x * scale, y * scale, scale, scale)
      }
    }

    const key = crypto.randomUUID()
    g.generateTexture(key, w * scale, h * scale)
    return key
  }

  private genCardIcons(g: Phaser.GameObjects.Graphics): void {
    const S = 2

    const SWORD: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xffffff, 0xcbd5e1, 0xfbbf24, 0x94a3b8],
      rows: [
        '0000011111000000',
        '0000011111000000',
        '0000011111000000',
        '0000111111100000',
        '0000111111100000',
        '0000011111000000',
        '0000011111000000',
        '0000111111100000',
        '0001111111110000',
        '0011110011110000',
        '0111100011110000',
        '1111000011110000',
        '1110000011110000',
        '1100000011110000',
        '0000000000000000',
        '0000000000000000',
      ],
    }
    const key_sword = this.render(g, SWORD, S)
    this.renameTexture(g, key_sword, 'icon_attack')

    const SHIELD: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x3b82f6, 0x60a5fa, 0xffffff, 0x1d4ed8],
      rows: [
        '0001111111100000',
        '0011111111110000',
        '0111111111111000',
        '0111111111111000',
        '0110000000011000',
        '0110000000011000',
        '0110000000011000',
        '0110000000011000',
        '0111111111111000',
        '0111111111111000',
        '0111111111111000',
        '0011111111110000',
        '0001111111100000',
        '0000111111000000',
        '0000011110000000',
        '0000000000000000',
      ],
    }
    const key_shield = this.render(g, SHIELD, S)
    this.renameTexture(g, key_shield, 'icon_defend')

    const HEART: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xef4444, 0xfca5a5, 0xf87171],
      rows: [
        '0110000001100000',
        '1111000011110000',
        '1111100111110000',
        '1111111111110000',
        '1111111111110000',
        '0111111111100000',
        '0111111111100000',
        '0011111111000000',
        '0001111110000000',
        '0000111100000000',
        '0000011000000000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
      ],
    }
    const key_heart = this.render(g, HEART, S)
    this.renameTexture(g, key_heart, 'icon_heal')

    const SCROLL: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xa855f7, 0xc084fc, 0xe9d5ff, 0x7e22ce],
      rows: [
        '0001111111110000',
        '0011111111111000',
        '0110000000011000',
        '0110111111011000',
        '0110111111011000',
        '0110111111011000',
        '0110111111011000',
        '0110111111011000',
        '0110111111011000',
        '0110000000011000',
        '0011111111111000',
        '0001111111110000',
        '0000111111100000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
      ],
    }
    const key_scroll = this.render(g, SCROLL, S)
    this.renameTexture(g, key_scroll, 'icon_draw')

    const STAR: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xf59e0b, 0xfbbf24, 0xfde68a],
      rows: [
        '0000001111000000',
        '0000011111100000',
        '0000111111110000',
        '0001111111111000',
        '1111111111111110',
        '0111111111111100',
        '0011111111111000',
        '0001111111110000',
        '0011111111111000',
        '0111111111111100',
        '1111111111111110',
        '0001111111111000',
        '0000111111110000',
        '0000011111100000',
        '0000001111000000',
        '0000000000000000',
      ],
    }
    const key_star = this.render(g, STAR, S)
    this.renameTexture(g, key_star, 'icon_special')
  }

  private genMonsterSprites(g: Phaser.GameObjects.Graphics): void {
    const S = 3

    const SLIME: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x22c55e, 0x4ade80, 0x166534, 0xffffff, 0x000000],
      rows: [
        '0000000000000000',
        '0000011111000000',
        '0001111111110000',
        '0011111111111000',
        '0111111111111100',
        '0111111111111100',
        '1111011111011110',
        '1111011111011110',
        '1111111111111110',
        '1111111111111110',
        '0111111111111100',
        '0111110111111100',
        '0011100000111000',
        '0001111111110000',
        '0000111111100000',
        '0000000000000000',
      ],
    }
    const key_slime = this.render(g, SLIME, S)
    this.renameTexture(g, key_slime, 'monster_slime')

    const RAT_KING: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x78716c, 0xa8a29e, 0x44403c, 0xef4444, 0x292524],
      rows: [
        '0000000000000000',
        '0011000011000000',
        '0111100011110000',
        '0111111111111000',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '0111111111111000',
        '0111111111111000',
        '0011111111110000',
        '0001111111100000',
        '0000111111000000',
        '0000011110000000',
        '0000000000000000',
      ],
    }
    const key_rat = this.render(g, RAT_KING, S)
    this.renameTexture(g, key_rat, 'monster_rat_king')

    const SKELETON: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xe2e8f0, 0xf8fafc, 0x94a3b8, 0x000000, 0x475569],
      rows: [
        '0000000000000000',
        '0000111111100000',
        '0001111111110000',
        '0011111111111000',
        '0111100001111000',
        '0111100001111000',
        '0111111111111000',
        '0011111111110000',
        '0001111111100000',
        '0011111111110000',
        '0111110011111000',
        '0111100011110000',
        '0011110001111000',
        '0001111000111000',
        '0000111000011000',
        '0000000000000000',
      ],
    }
    const key_skele = this.render(g, SKELETON, S)
    this.renameTexture(g, key_skele, 'monster_skeleton')

    const DARK_GNOME: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x334155, 0x475569, 0x1e293b, 0xfbbf24, 0xffffff],
      rows: [
        '0000001111000000',
        '0000111111110000',
        '0001111111111000',
        '0001111111111000',
        '0000111111110000',
        '0001111111111000',
        '0011111111111100',
        '0111111111111110',
        '0111111111111110',
        '0111111111111110',
        '0011111011111100',
        '0001110001111000',
        '0011110001111000',
        '0011110001111000',
        '0001100000110000',
        '0000000000000000',
      ],
    }
    const key_gnome = this.render(g, DARK_GNOME, S)
    this.renameTexture(g, key_gnome, 'monster_dark_gnome')

    const SHADOW_WOLF: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x1e1b4b, 0x312e81, 0x6366f1, 0xa5b4fc, 0xef4444],
      rows: [
        '0000000000000000',
        '0110000000110000',
        '1111000001111000',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '1111111111111100',
        '0111111111111000',
        '0111111111111000',
        '0011111111110000',
        '0001111111100000',
        '0000111111000000',
        '0000011110000000',
        '0000000000000000',
      ],
    }
    const key_wolf = this.render(g, SHADOW_WOLF, S)
    this.renameTexture(g, key_wolf, 'monster_shadow_wolf')

    const ORC: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x166534, 0x22c55e, 0x14532d, 0xfbbf24, 0xdc2626],
      rows: [
        '0000000000000000',
        '0001111111110000',
        '0011111111111000',
        '0111111111111100',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '0111111111111100',
        '0111111111111100',
        '0011111111111000',
        '0001111111110000',
        '0001111001111000',
        '0000110000110000',
        '0000110000110000',
        '0000000000000000',
      ],
    }
    const key_orc = this.render(g, ORC, S)
    this.renameTexture(g, key_orc, 'monster_orc_warrior')

    const FIRE: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xef4444, 0xf97316, 0xfbbf24, 0xfde68a, 0xdc2626],
      rows: [
        '0000000000000000',
        '0000001111000000',
        '0000111111110000',
        '0001111111111000',
        '0011111111111100',
        '0111111111111110',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '0111111111111100',
        '0111111111111100',
        '0011111111111000',
        '0001111111110000',
        '0000111111100000',
        '0000011111000000',
        '0000000000000000',
      ],
    }
    const key_fire = this.render(g, FIRE, S)
    this.renameTexture(g, key_fire, 'monster_fire_elemental')

    const DRAGON: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x7f1d1d, 0xdc2626, 0xef4444, 0xfca5a5, 0xfbbf24],
      rows: [
        '0000001111000000',
        '0001111111110000',
        '0001111111110000',
        '0111111111111100',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '1111111111111110',
        '0111111111111100',
        '0111111111111100',
        '0011111111111000',
        '0001111111110000',
        '0000111111100000',
        '0000011111000000',
        '0000000000000000',
      ],
    }
    const key_dragon = this.render(g, DRAGON, S)
    this.renameTexture(g, key_dragon, 'monster_dragon_whelp')
  }

  private genUIElements(g: Phaser.GameObjects.Graphics): void {
    const S = 2

    const GOLD: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xf59e0b, 0xfbbf24, 0xfde68a, 0xb45309],
      rows: [
        '0000011110000000',
        '0001111111000000',
        '0011111111100000',
        '0111111111110000',
        '0111111111110000',
        '1111111111111000',
        '1111111111111000',
        '1111111111111000',
        '0111111111110000',
        '0111111111110000',
        '0011111111100000',
        '0001111111000000',
        '0000011110000000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
      ],
    }
    const key_gold = this.render(g, GOLD, S)
    this.renameTexture(g, key_gold, 'icon_gold')

    const ESSENCE: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0x9333ea, 0xa855f7, 0xc084fc, 0x7e22ce],
      rows: [
        '0000001110000000',
        '0000011111000000',
        '0000111111100000',
        '0001111111110000',
        '0011111111111000',
        '0111111111111100',
        '1111111111111110',
        '0111111111111100',
        '0011111111111000',
        '0001111111110000',
        '0000111111100000',
        '0000011111000000',
        '0000001110000000',
        '0000000000000000',
        '0000000000000000',
        '0000000000000000',
      ],
    }
    const key_essence = this.render(g, ESSENCE, S)
    this.renameTexture(g, key_essence, 'icon_essence')

    const LIGHTNING: PixelSprite = {
      w: 16, h: 16,
      palette: [0x000000, 0xfbbf24, 0xfde68a, 0xf59e0b],
      rows: [
        '0000000111000000',
        '0000001111000000',
        '0000011111000000',
        '0000111111000000',
        '0001111111000000',
        '0011111111110000',
        '0111111111100000',
        '1111111111000000',
        '1111111110000000',
        '0111111111000000',
        '0011111111100000',
        '0001111111110000',
        '0000011111100000',
        '0000011111000000',
        '0000011110000000',
        '0000011100000000',
      ],
    }
    const key_lightning = this.render(g, LIGHTNING, S)
    this.renameTexture(g, key_lightning, 'icon_action')
  }

  private renameTexture(g: Phaser.GameObjects.Graphics, oldKey: string, newKey: string): void {
    if (this.scene.textures.exists(newKey)) {
      this.scene.textures.remove(newKey)
    }
    const tex = this.scene.textures.get(oldKey)
    if (tex && tex.key !== '__MISSING') {
      this.scene.textures.addSpriteSheet(newKey, tex.getSourceImage() as HTMLImageElement, {
        frameWidth: tex.get(0).width,
        frameHeight: tex.get(0).height,
      })
      this.scene.textures.remove(oldKey)
    }
  }
}
