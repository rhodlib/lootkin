import { createServerSupabaseClient } from '@/lib/supabase-server'

export default async function ScoresPage() {
  const supabase = await createServerSupabaseClient()
  const { data: scores } = await supabase
    .from('scores')
    .select('score, created_at, profiles(display_name)')
    .order('score', { ascending: false })
    .limit(100)

  return (
    <div className="flex-1 flex flex-col items-center px-4 py-8">
      <h1 className="text-3xl font-bold text-amber-400 mb-8">Leaderboard</h1>

      <div className="w-full max-w-2xl">
        {scores && scores.length > 0 ? (
          <table className="w-full text-left">
            <thead>
              <tr className="text-zinc-500 text-sm border-b border-zinc-800">
                <th className="pb-3 font-normal">#</th>
                <th className="pb-3 font-normal">Player</th>
                <th className="pb-3 font-normal text-right">Score</th>
                <th className="pb-3 font-normal text-right">Date</th>
              </tr>
            </thead>
            <tbody>
              {scores.map((entry, i) => (
                <tr key={i} className="border-b border-zinc-800/50">
                  <td className="py-3 text-zinc-500">{i + 1}</td>
                  <td className="py-3 text-zinc-200">
                    {(entry.profiles as unknown as { display_name: string })?.display_name ?? 'Anonymous'}
                  </td>
                  <td className="py-3 text-right text-amber-400 font-bold">
                    {entry.score}
                  </td>
                  <td className="py-3 text-right text-zinc-600 text-sm">
                    {new Date(entry.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-zinc-500 text-center py-12">
            No scores yet. Be the first!
          </p>
        )}
      </div>
    </div>
  )
}
