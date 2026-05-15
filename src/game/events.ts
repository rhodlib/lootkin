type EventCallback = (...args: any[]) => void

class GameEventBus {
  private listeners: Map<string, Set<EventCallback>> = new Map()

  on(event: string, callback: EventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set())
    }
    this.listeners.get(event)!.add(callback)
  }

  off(event: string, callback: EventCallback) {
    this.listeners.get(event)?.delete(callback)
  }

  emit(event: string, ...args: any[]) {
    this.listeners.get(event)?.forEach((cb) => cb(...args))
  }

  removeAll() {
    this.listeners.clear()
  }
}

export const gameEvents = new GameEventBus()

export const GameEvents = {
  RUN_END: 'run:end',
  SCORE_SUBMIT: 'score:submit',
  SCENE_CHANGE: 'scene:change',
  COMBAT_START: 'combat:start',
  COMBAT_END: 'combat:end',
  REWARD_CLAIM: 'reward:claim',
  MERCHANT_BUY: 'merchant:buy',
  MAP_NODE_SELECT: 'map:nodeSelect',
}
