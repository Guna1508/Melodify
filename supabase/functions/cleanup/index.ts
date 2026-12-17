/**
 * Cleanup Edge Function
 * Scheduled job to clean up old data and maintain free tier limits
 */

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Verify this is a legitimate cron request (check for cron secret)
    const cronSecret = req.headers.get('x-cron-secret')
    const expectedSecret = Deno.env.get('CRON_SECRET')

    if (expectedSecret && cronSecret !== expectedSecret) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const results = {
      listeningHistory: { deleted: 0, usersProcessed: 0 },
      orphanedAssets: { checked: 0, deleted: 0 },
      expiredTokens: { deleted: 0 },
    }

    // 1. Trim listening_history: keep last 1000 per user
    const { data: users } = await supabase
      .from('profiles')
      .select('id')

    if (users) {
      for (const user of users) {
        // Delete history beyond 1000 most recent entries
        const { count } = await supabase
          .from('listening_history')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', user.id)

        if (count && count > 1000) {
          const { data: toDelete } = await supabase
            .from('listening_history')
            .select('id')
            .eq('user_id', user.id)
            .order('played_at', { ascending: false })
            .range(1000, count - 1)

          if (toDelete && toDelete.length > 0) {
            const ids = toDelete.map(d => d.id)
            const { error } = await supabase
              .from('listening_history')
              .delete()
              .in('id', ids)

            if (!error) {
              results.listeningHistory.deleted += ids.length
              results.listeningHistory.usersProcessed++
            }
          }
        }
      }
    }

    // 2. Clean orphaned Cloudinary assets (optional - check songs table for unused assets)
    // This would require listing Cloudinary assets and cross-referencing with songs table
    // Skipped for now - implement if needed

    // 3. Clean expired auth tokens (handled by Supabase automatically)

    // 4. Update search vectors for any new/updated songs (handled by trigger)

    return new Response(JSON.stringify(results), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (error) {
    console.error('Cleanup error:', error)
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})