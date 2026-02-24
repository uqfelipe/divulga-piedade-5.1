import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

function base64UrlDecode(str: string): Uint8Array {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function generateDeterministicPassword(clerkUserId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(clerkUserId));
  const hashArray = Array.from(new Uint8Array(signature));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { clerkToken, mode } = await req.json();

    if (!clerkToken) {
      return new Response(JSON.stringify({ error: 'clerkToken is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 1: Decode the Clerk JWT to extract claims
    const parts = clerkToken.split('.');
    if (parts.length !== 3) {
      return new Response(JSON.stringify({ error: 'Invalid token format' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkPayload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));

    if (clerkPayload.exp && clerkPayload.exp * 1000 < Date.now()) {
      return new Response(JSON.stringify({ error: 'Token expired' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkUserId = clerkPayload.sub;
    if (!clerkUserId) {
      return new Response(JSON.stringify({ error: 'No user ID in token' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 2: Verify user exists in Clerk via Backend API
    const clerkSecretKey = Deno.env.get('CLERK_SECRET_KEY');
    if (!clerkSecretKey) {
      return new Response(JSON.stringify({ error: 'CLERK_SECRET_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkRes = await fetch(`https://api.clerk.com/v1/users/${clerkUserId}`, {
      headers: {
        'Authorization': `Bearer ${clerkSecretKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!clerkRes.ok) {
      const errorText = await clerkRes.text();
      console.error('Clerk API error:', clerkRes.status, errorText);
      return new Response(JSON.stringify({ error: 'Failed to verify Clerk user' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkUser = await clerkRes.json();

    const primaryEmailObj = clerkUser.email_addresses?.find(
      (e: any) => e.id === clerkUser.primary_email_address_id
    );
    const email = primaryEmailObj?.email_address;

    if (!email) {
      return new Response(JSON.stringify({ error: 'No email found for Clerk user' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const name = [clerkUser.first_name, clerkUser.last_name].filter(Boolean).join(' ') || email.split('@')[0] || 'Usuário';
    const avatarUrl = clerkUser.image_url || null;

    // Step 3: Find or create user in Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    let supabaseUserId: string;

    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    // Generate deterministic password from Clerk user ID
    const deterministicPassword = await generateDeterministicPassword(clerkUserId, serviceRoleKey);

    if (existingUser) {
      supabaseUserId = existingUser.id;

      // Update password and metadata
      const updateData: any = { password: deterministicPassword };
      if (avatarUrl && mode === 'google') {
        updateData.user_metadata = {
          ...existingUser.user_metadata,
          avatar_url: avatarUrl,
          name: name,
        };
      }

      await supabaseAdmin.auth.admin.updateUserById(supabaseUserId, updateData);
    } else {
      // Create new user with deterministic password
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: email,
        email_confirm: true,
        password: deterministicPassword,
        user_metadata: {
          name: name,
          avatar_url: avatarUrl,
          full_name: name,
        },
      });

      if (createError || !newUser?.user) {
        return new Response(
          JSON.stringify({ error: 'Failed to create user: ' + (createError?.message || 'Unknown') }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      supabaseUserId = newUser.user.id;
    }

    // Step 4: Sign in with password to get real Supabase session tokens
    const supabaseClient = createClient(supabaseUrl, anonKey);

    const { data: signInData, error: signInError } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: deterministicPassword,
    });

    if (signInError || !signInData.session) {
      console.error('SignInWithPassword error:', signInError);
      return new Response(
        JSON.stringify({ error: 'Failed to create session: ' + (signInError?.message || 'Unknown') }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        access_token: signInData.session.access_token,
        refresh_token: signInData.session.refresh_token,
        expires_in: signInData.session.expires_in,
        user_id: supabaseUserId,
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Clerk bridge error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
