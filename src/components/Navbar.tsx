'use client'

import Link from 'next/link'
import { useGameStore } from '@/lib/store'
import { createClient } from '@/lib/supabase-browser'
import { useRouter, usePathname } from 'next/navigation'

export default function Navbar() {
  const { session, profile } = useGameStore()
  const router = useRouter()
  const pathname = usePathname()

  if (pathname === '/game') return null

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    useGameStore.setState({ session: null, profile: null })
    router.push('/')
  }

  return (
    <nav className="flex items-center justify-between px-6 py-3 bg-zinc-900 border-b border-zinc-800">
      <Link href="/" className="text-lg font-bold text-amber-400 font-mono">
        LOOTKIN
      </Link>
      <div className="flex items-center gap-4 text-sm">
        <Link href="/game" className="text-zinc-300 hover:text-white transition-colors">
          Play
        </Link>
        <Link href="/scores" className="text-zinc-300 hover:text-white transition-colors">
          Scores
        </Link>
        {session ? (
          <>
            <Link href="/profile" className="text-zinc-300 hover:text-white transition-colors">
              {profile?.displayName ?? 'Profile'}
            </Link>
            <button
              onClick={handleSignOut}
              className="text-zinc-500 hover:text-zinc-300 transition-colors"
            >
              Sign Out
            </button>
          </>
        ) : (
          <Link
            href="/login"
            className="bg-blue-600 text-white px-4 py-1.5 rounded hover:bg-blue-500 transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  )
}
