import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex-1 flex flex-col items-center justify-center gap-8 px-4">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-amber-400 mb-4">LOOTKIN</h1>
        <p className="text-lg text-zinc-400">A Roguelike Deckbuilder</p>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <Link
          href="/game"
          className="block w-full text-center bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 px-8 rounded-lg transition-colors text-lg"
        >
          PLAY
        </Link>
        <Link
          href="/scores"
          className="block w-full text-center bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-3 px-8 rounded-lg transition-colors"
        >
          Leaderboard
        </Link>
        <Link
          href="/login"
          className="block w-full text-center bg-zinc-800 hover:bg-zinc-700 text-zinc-200 py-3 px-8 rounded-lg transition-colors"
        >
          Sign In
        </Link>
      </div>

      <div className="text-zinc-600 text-sm mt-8 text-center max-w-md">
        Fight monsters, collect cards, build your deck, and conquer the dungeon.
        Each run is different. Each death makes you stronger.
      </div>
    </div>
  )
}
