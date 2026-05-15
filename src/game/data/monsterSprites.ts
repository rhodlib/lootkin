export interface MonsterSpriteDef {
  sheet: string
  frame: number
  scale: number
  tint?: number
  label: string
}

export const MONSTER_SPRITE_MAP: Record<string, MonsterSpriteDef> = {
  slime: {
    sheet: 'monsters',
    frame: 24,
    scale: 1.5,
    tint: 0x22c55e,
    label: 'small slime',
  },
  rat_king: {
    sheet: 'monsters',
    frame: 83,
    scale: 1.3,
    tint: 0x78716c,
    label: 'giant rat',
  },
  skeleton: {
    sheet: 'monsters',
    frame: 48,
    scale: 1.5,
    tint: 0xffffff,
    label: 'skeleton',
  },
  dark_gnome: {
    sheet: 'rogues',
    frame: 0,
    scale: 1.4,
    tint: 0x94a3b8,
    label: 'dwarf',
  },
  shadow_wolf: {
    sheet: 'monsters',
    frame: 82,
    scale: 1.5,
    tint: 0x6366f1,
    label: 'warg',
  },
  orc_warrior: {
    sheet: 'monsters',
    frame: 0,
    scale: 1.6,
    tint: 0x22c55e,
    label: 'orc',
  },
  fire_elemental: {
    sheet: 'monsters',
    frame: 133,
    scale: 1.5,
    tint: 0xef4444,
    label: 'imp',
  },
  dragon_whelp: {
    sheet: 'monsters',
    frame: 97,
    scale: 1.8,
    tint: 0xdc2626,
    label: 'drake',
  },
}

export function getMonsterSprite(monsterId: string, isBoss: boolean = false): MonsterSpriteDef {
  const def = MONSTER_SPRITE_MAP[monsterId]
  if (!def) {
    return {
      sheet: 'monsters',
      frame: 0,
      scale: 1.5,
      tint: 0x64748b,
      label: 'orc',
    }
  }
  if (isBoss && monsterId === 'dragon_whelp') {
    return { ...def, frame: 98, tint: 0x7f1d1d, label: 'dragon', scale: 2.0 }
  }
  if (isBoss && monsterId === 'orc_warrior') {
    return { ...def, frame: 4, tint: 0x166534, label: 'orc warchief', scale: 1.8 }
  }
  return def
}
