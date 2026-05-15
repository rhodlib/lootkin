import { createBrowserClient } from '@supabase/ssr'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

let client: ReturnType<typeof createBrowserClient> | null = null

export function getSupabase() {
  if (!client) {
    client = createBrowserClient(supabaseUrl, supabaseAnonKey)
  }
  return client
}

export async function submitRunResult(params: {
  profileId: string
  score: number
  floorReached: number
  monstersKilled: number
  goldCollected: number
  cardsInDeck: number
  survived: boolean
}): Promise<void> {
  const supabase = getSupabase()

  const { data: run, error: runError } = await supabase
    .from('runs')
    .insert({
      profile_id: params.profileId,
      score: params.score,
      floor_reached: params.floorReached,
      monsters_killed: params.monstersKilled,
      gold_collected: params.goldCollected,
      cards_in_deck: params.cardsInDeck,
      survived: params.survived,
    })
    .select('id')
    .single()

  if (runError) {
    console.error('Failed to save run:', runError)
    return
  }

  await supabase.from('scores').insert({
    profile_id: params.profileId,
    score: params.score,
    run_id: run.id,
  })
}

export async function updateProfileEssence(
  profileId: string,
  essenceToAdd: number
): Promise<void> {
  const supabase = getSupabase()

  const { data: profile } = await supabase
    .from('profiles')
    .select('essence')
    .eq('id', profileId)
    .single()

  const currentEssence = (profile as { essence: number })?.essence ?? 0

  await supabase
    .from('profiles')
    .update({ essence: currentEssence + essenceToAdd })
    .eq('id', profileId)
}

export async function updateProfileUpgrades(
  profileId: string,
  upgrades: Record<string, number>
): Promise<void> {
  const supabase = getSupabase()
  await supabase
    .from('profiles')
    .update({ upgrades })
    .eq('id', profileId)
}

export async function fetchProfileUpgrades(
  profileId: string
): Promise<Record<string, number>> {
  const supabase = getSupabase()
  const { data } = await supabase
    .from('profiles')
    .select('upgrades')
    .eq('id', profileId)
    .single()

  return (data as { upgrades: Record<string, number> })?.upgrades ?? {}
}
