import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface PageViewEvent {
  business_id: number
}

interface Analytics {
  page_views: number
}

// Simple in-memory rate limiting (resets on function cold start)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()
const RATE_LIMIT = 10 // max requests per window
const RATE_WINDOW = 60000 // 1 minute in ms

function isRateLimited(userId: string): boolean {
  const now = Date.now()
  const userLimit = rateLimitMap.get(userId)
  
  if (!userLimit || now > userLimit.resetTime) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + RATE_WINDOW })
    return false
  }
  
  if (userLimit.count >= RATE_LIMIT) {
    return true
  }
  
  userLimit.count++
  return false
}

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!
    
    // Verify authentication
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      console.log('Missing authorization header')
      return new Response(
        JSON.stringify({ error: 'Authorization required' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Create client with user's token to verify auth
    const supabaseAuth = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } }
    })
    
    const { data: { user }, error: authError } = await supabaseAuth.auth.getUser()
    
    if (authError || !user) {
      console.log('Invalid token:', authError?.message)
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check rate limit
    if (isRateLimited(user.id)) {
      console.log('Rate limited user:', user.id)
      return new Response(
        JSON.stringify({ error: 'Too many requests' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Use service role for database updates
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const event: PageViewEvent = await req.json()
    
    console.log('Received page view event from user:', user.id, 'for business:', event.business_id)

    if (!event.business_id) {
      return new Response(
        JSON.stringify({ error: 'business_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Get current analytics data
    const { data: business, error: fetchError } = await supabase
      .from('business_profiles')
      .select('analytics')
      .eq('business_id', event.business_id)
      .single()

    if (fetchError) {
      console.error('Error fetching business:', fetchError)
      return new Response(
        JSON.stringify({ error: 'Business not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Simplify analytics to just a counter
    const oldAnalytics = business?.analytics || {}
    const currentCount = typeof oldAnalytics.page_views === 'number' 
      ? oldAnalytics.page_views 
      : (oldAnalytics.totals?.page_views || 0)

    const analytics: Analytics = {
      page_views: currentCount + 1
    }

    // Update the business profile with compact analytics
    const { error: updateError } = await supabase
      .from('business_profiles')
      .update({ analytics })
      .eq('business_id', event.business_id)

    if (updateError) {
      console.error('Error updating analytics:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to update analytics' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    console.log('Analytics updated successfully for business:', event.business_id)

    return new Response(
      JSON.stringify({ success: true }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error processing analytics:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})
