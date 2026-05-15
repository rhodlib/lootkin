'use client'

import { useEffect, useRef } from 'react'
import Phaser from 'phaser'
import { createGameConfig } from '@/game/config'
import { BootScene } from '@/game/scenes/BootScene'
import { MapScene } from '@/game/scenes/MapScene'
import { CombatScene } from '@/game/scenes/CombatScene'
import { RewardScene } from '@/game/scenes/RewardScene'
import { MerchantScene } from '@/game/scenes/MerchantScene'
import { GameOverScene } from '@/game/scenes/GameOverScene'
import { gameEvents, GameEvents } from '@/game/events'
import { gameBridge } from '@/game/bridge'
import { submitRunResult, updateProfileEssence, fetchProfileUpgrades } from '@/lib/supabase-client'
import { useGameStore } from '@/lib/store'

const scenes = [
  BootScene,
  MapScene,
  CombatScene,
  RewardScene,
  MerchantScene,
  GameOverScene,
] as unknown as Phaser.Types.Scenes.SceneType[]

export default function GameCanvas() {
  const containerRef = useRef<HTMLDivElement>(null)
  const gameRef = useRef<Phaser.Game | null>(null)

  useEffect(() => {
    if (containerRef.current && !gameRef.current) {
      const config = createGameConfig(containerRef.current, scenes)
      gameRef.current = new Phaser.Game(config)
    }

    const { upgrades } = useGameStore.getState()
    gameBridge.upgrades = upgrades

    const unsub = useGameStore.subscribe((state) => {
      gameBridge.upgrades = state.upgrades
    })

    const handleRunEnd = async (result: {
      won: boolean
      score: number
      floor: number
      monstersKilled: number
      goldCollected: number
      deckSize: number
      essenceEarned: number
    }) => {
      const { session, profile } = useGameStore.getState()
      if (!session?.user || !profile) return

      await submitRunResult({
        profileId: profile.id,
        score: result.score,
        floorReached: result.floor,
        monstersKilled: result.monstersKilled,
        goldCollected: result.goldCollected,
        cardsInDeck: result.deckSize,
        survived: result.won,
      })

      await updateProfileEssence(profile.id, result.essenceEarned)

      const upgrades = await fetchProfileUpgrades(profile.id)
      useGameStore.getState().setUpgrades(upgrades as any)
      gameBridge.upgrades = upgrades as any

      const updatedProfile = {
        ...profile,
        essence: profile.essence + result.essenceEarned,
      }
      useGameStore.getState().setProfile(updatedProfile)
    }

    gameEvents.on(GameEvents.RUN_END, handleRunEnd)

    return () => {
      gameEvents.off(GameEvents.RUN_END, handleRunEnd)
      unsub()
      if (gameRef.current) {
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-[#1a1a2e]"
    />
  )
}
