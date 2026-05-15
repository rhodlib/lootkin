import type { MapNode, NodeType } from '@/types/game'
import { getMonsterForFloor } from './monsters'

interface MapRowConfig {
  count: number
  types: NodeType[]
}

const ROW_CONFIGS: MapRowConfig[] = [
  { count: 3, types: ['combat', 'combat', 'rest'] },
  { count: 3, types: ['combat', 'combat', 'combat'] },
  { count: 3, types: ['combat', 'elite', 'merchant'] },
  { count: 4, types: ['combat', 'combat', 'combat', 'rest'] },
  { count: 3, types: ['combat', 'elite', 'merchant'] },
  { count: 1, types: ['boss'] },
]

export function generateMap(floor: number): MapNode[] {
  const nodes: MapNode[] = []
  let idCounter = 0

  const rows = ROW_CONFIGS.map((config) => {
    const shuffled = [...config.types].sort(() => Math.random() - 0.5)
    return config.count > 1 ? shuffled : config.types
  })

  const spacingY = 90
  const startY = 120
  const availableWidth = 800
  const startX = 112

  rows.forEach((types, rowIndex) => {
    const count = types.length
    const spacingX = count > 1 ? availableWidth / (count - 1) : 0
    const y = startY + rowIndex * spacingY

    const rowNodes: MapNode[] = types.map((type, colIndex) => {
      const x = count > 1 ? startX + colIndex * spacingX : startX + availableWidth / 2

      const node: MapNode = {
        id: `node_${idCounter++}`,
        type,
        x,
        y,
        connections: [],
        visited: false,
      }

      if (type === 'combat' || type === 'elite' || type === 'boss') {
        const isBoss = type === 'boss'
        const monsterFloor = isBoss ? 3 : (type === 'elite' ? Math.min(floor + 1, 3) : floor)
        const monster = getMonsterForFloor(monsterFloor, isBoss)
        if (monster) {
          const scaled = { ...monster }
          scaled.hp = Math.floor(scaled.hp * (1 + (floor - 1) * 0.25))
          scaled.attack = Math.floor(scaled.attack * (1 + (floor - 1) * 0.2))
          node.monster = scaled
        }
      }

      return node
    })

    nodes.push(...rowNodes)
    nodes.forEach((n) => {
      if (rowNodes.includes(n)) return
    })

    if (rowIndex > 0) {
      const prevRowStart = rows.slice(0, rowIndex).reduce((sum, r) => sum + r.length, 0)
      const prevRowNodes = nodes.slice(prevRowStart - rows[rowIndex - 1].length, prevRowStart)

      rowNodes.forEach((node) => {
        const possibleConnections = prevRowNodes.filter((pn) => {
          const dx = Math.abs(pn.x - node.x)
          return dx <= spacingX * 1.2 + 20
        })

        if (possibleConnections.length === 0) {
          const closest = prevRowNodes.reduce((best, pn) =>
            Math.abs(pn.x - node.x) < Math.abs(best.x - node.x) ? pn : best
          )
          possibleConnections.push(closest)
        }

        const connectionCount = Math.min(
          possibleConnections.length,
          Math.floor(Math.random() * 2) + 1
        )

        const shuffledConnections = [...possibleConnections].sort(() => Math.random() - 0.5)
        for (let i = 0; i < connectionCount; i++) {
          const prevNode = shuffledConnections[i]
          prevNode.connections.push(node.id)
          node.connections.push(prevNode.id)
        }
      })
    }
  })

  return nodes
}
