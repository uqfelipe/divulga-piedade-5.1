import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function base64UrlDecode(str: string): Uint8Array {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

async function createSupabaseJWT(
  userId: string,
  email: string,
  jwtSecret: string
): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 3600; // 1 hour

  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    aud: 'authenticated',
    exp: now + expiresIn,
    iat: now,
    iss: `https://cdowwstpzmyyiacuwpti.supabase.co/auth/v1`,
    sub: userId,
    email: email,
    role: 'authenticated',
    session_id: crypto.randomUUID(),
  };

  const headerB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(header)));
  const payloadB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const data = `${headerB64}.${payloadB64}`;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(jwtSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const signatureB64 = base64UrlEncode(new Uint8Array(signature));

  return {
    access_token: `${data}.${signatureB64}`,
    refresh_token: crypto.randomUUID(),
    expires_in: expiresIn,
  };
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

    // Verify token hasn't expired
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

    // Extract user info from Clerk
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
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );

    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    let supabaseUserId: string;

    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    if (existingUser) {
      supabaseUserId = existingUser.id;

      // Update avatar from Google if signing in via OAuth
      if (avatarUrl && mode === 'google') {
        await supabaseAdmin.auth.admin.updateUserById(supabaseUserId, {
          user_metadata: {
            ...existingUser.user_metadata,
            avatar_url: avatarUrl,
            name: name,
          },
        });
      }
    } else {
      // Create new user
      const randomPassword = crypto.randomUUID() + crypto.randomUUID();
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: email,
        email_confirm: true,
        password: randomPassword,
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

    // Step 4: Generate custom Supabase JWT
    const jwtSecret = Deno.env.get('JWT_SECRET');
    if (!jwtSecret) {
      return new Response(JSON.stringify({ error: 'JWT_SECRET not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const { access_token, refresh_token, expires_in } = await createSupabaseJWT(
      supabaseUserId,
      email,
      jwtSecret
    );

    return new Response(
      JSON.stringify({ access_token, refresh_token, expires_in, user_id: supabaseUserId }),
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
