import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) throw new Error('Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (e.g. node --env-file=.env test-db.mjs)')
const supabase = createClient(supabaseUrl, supabaseKey)

async function testTables() {
  const tables = ['profiles', 'artists', 'albums', 'songs', 'playlists', 'liked_songs', 'user_settings']
  for (const table of tables) {
    const { error } = await supabase.from(table).select('count').limit(1)
    console.log(`${table}: ${error ? 'MISSING - ' + error.message : 'EXISTS'}`)
  }
}

testTables()
