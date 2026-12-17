const { createClient } = require('@supabase/supabase-js')
require('dotenv').config({ path: '.env' })

const supabaseUrl = process.env.VITE_SUPABASE_URL
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseKey) {
  console.log('Missing env vars')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseKey)

async function testTables() {
  // Test if profiles table exists
  const { data, error } = await supabase.from('profiles').select('count').limit(1)
  if (error) {
    console.log('profiles table error:', error.message)
  } else {
    console.log('profiles table: EXISTS')
  }
  
  // Test other key tables
  const tables = ['artists', 'albums', 'songs', 'playlists', 'liked_songs']
  for (const table of tables) {
    const { error } = await supabase.from(table).select('count').limit(1)
    console.log(`${table} table: ${error ? 'MISSING - ' + error.message : 'EXISTS'}`)
  }
}

testTables()
