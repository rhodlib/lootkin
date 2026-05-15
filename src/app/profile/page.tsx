'use client'

import { useGameStore } from '@/lib/store'
import AuthGuard from '@/components/AuthGuard'
import { getSupabase, updateProfileUpgrades } from '@/lib/supabase-client'
import { useEffect, useState } from 'react'
import { UPGRADES, getUpgradeCost } from '@/game/data/upgrades'
import type { UpgradeId } from '@/types/game'

export default function ProfilePage() {
  const { profile, upgrades, setUpgrades, upgradeLevel } = useGameStore()
  const [runCount, setRunCount] = useState(0)
  const [highestScore, setHighestScore] = useState(0)
  const [buying, setBuying] = useState<UpgradeId | null>(null)

  useEffect(() => {
    const supabase = getSupabase()
    const user = useGameStore.getState().session?.user
    if (!user) return

    supabase
      .from('runs')
      .select('score', { count: 'exact' })
      .eq('profile_id', user.id)
      .then((result: { data: any; count: any }) => {
        const { data, count } = result
        if (count) setRunCount(count)
        if (data && data.length > 0) {
          setHighestScore(Math.max(...data.map((r: any) => r.score)))
        }
      })
  }, [])

  const handleBuyUpgrade = async (id: UpgradeId) => {
    const currentLevel = upgrades[id]
    const cost = getUpgradeCost(id, currentLevel)
    if (cost === null) return
    if ((profile?.essence ?? 0) < cost) return

    setBuying(id)

    const newUpgrades = { ...upgrades, [id]: currentLevel + 1 }
    setUpgrades(newUpgrades)

    const supabase = getSupabase()
    const user = useGameStore.getState().session?.user
    if (user) {
      await updateProfileUpgrades(user.id, newUpgrades)
      const { data } = await supabase
        .from('profiles')
        .select('essence')
        .eq('id', user.id)
        .single()
      if (data) {
        useGameStore.getState().setProfile({
          ...useGameStore.getState().profile!,
          essence: (data as { essence: number }).essence - cost,
        })
      }
    }

    setBuying(null)
  }

  return (
    <AuthGuard>
      <div className="flex-1 flex flex-col items-center px-4 py-8 overflow-y-auto">
        <h1 className="text-3xl font-bold text-amber-400 mb-8">Profile</h1>

        <div className="w-full max-w-md space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-zinc-100">{runCount}</p>
              <p className="text-zinc-500 text-sm">Runs</p>
            </div>
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6 text-center">
              <p className="text-2xl font-bold text-amber-400">{highestScore}</p>
              <p className="text-zinc-500 text-sm">Best Score</p>
            </div>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <p className="text-zinc-500 text-sm mb-2">Display Name</p>
            <p className="text-xl text-zinc-100">
              {profile?.displayName ?? 'Anonymous'}
            </p>
          </div>

          <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-6">
            <p className="text-zinc-500 text-sm mb-2">Essence</p>
            <p className="text-3xl text-purple-400 font-bold">
              {profile?.essence ?? 0}
            </p>
          </div>

          <div>
            <h2 className="text-xl font-bold text-zinc-100 mb-4">Permanent Upgrades</h2>
            <div className="space-y-3">
              {(Object.entries(UPGRADES) as [UpgradeId, typeof UPGRADES[UpgradeId]][]).map(
                ([id, upgrade]) => {
                  const currentLevel = upgrades[id]
                  const maxed = currentLevel >= upgrade.maxLevel
                  const cost = getUpgradeCost(id, currentLevel)
                  const canAfford = cost !== null && (profile?.essence ?? 0) >= cost

                  return (
                    <div
                      key={id}
                      className={`bg-zinc-900 border rounded-lg p-4 flex items-center justify-between ${
                        maxed ? 'border-zinc-700/50' : 'border-zinc-800'
                      }`}
                    >
                      <div>
                        <p className="text-zinc-100 font-bold">
                          {upgrade.name}
                        </p>
                        <p className="text-zinc-500 text-sm">
                          {upgrade.description}
                        </p>
                        <p className="text-zinc-600 text-xs">
                          Level: {currentLevel}/{upgrade.maxLevel}
                        </p>
                      </div>
                      <button
                        onClick={() => handleBuyUpgrade(id)}
                        disabled={maxed || !canAfford || buying === id}
                        className={`px-4 py-2 rounded text-sm font-bold transition-colors ${
                          maxed
                            ? 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                            : canAfford
                              ? 'bg-purple-600 hover:bg-purple-500 text-white'
                              : 'bg-zinc-800 text-zinc-600 cursor-not-allowed'
                        }`}
                      >
                        {maxed
                          ? 'MAXED'
                          : canAfford
                            ? `${cost} essence`
                            : `${cost ?? '-'} essence`}
                      </button>
                    </div>
                  )
                }
              )}
            </div>
          </div>
        </div>
      </div>
    </AuthGuard>
  )
}
