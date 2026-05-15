'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useGameStore } from '@/lib/store'

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const { session } = useGameStore()
  const router = useRouter()

  useEffect(() => {
    if (!session) {
      router.push('/login')
    }
  }, [session, router])

  if (!session) return null

  return <>{children}</>
}
