'use client'

import dynamic from 'next/dynamic'
import { useEffect } from 'react'
import { useGameStore } from '@/lib/store'
import { getSupabase, fetchProfileUpgrades } from '@/lib/supabase-client'

const GameCanvas = dynamic(() => import('@/components/GameCanvas'), {
  ssr: false,
  loading: () => (
    <div className="h-dvh w-dvw flex items-center justify-center bg-[#1a1a2e] text-zinc-500">
      Loading game...
    </div>
  ),
})

export default function GamePage() {
  const { setSession, setProfile, setUpgrades } = useGameStore()

  useEffect(() => {
    const init = async () => {
      const supabase = getSupabase()
      const { data: { session } } = await supabase.auth.getSession()
      setSession(session)

      if (session?.user) {
        const { data } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single()

        if (data) {
          setProfile({
            id: data.id,
            displayName: data.display_name,
            essence: data.essence,
          })

          const upgrades = await fetchProfileUpgrades(data.id)
          setUpgrades(upgrades as any)
        }
      }
    }

    init()
  }, [])

  return (
    <div className="flex-1 overflow-hidden bg-[#1a1a2e]">
      <GameCanvas />
    </div>
  )
}
