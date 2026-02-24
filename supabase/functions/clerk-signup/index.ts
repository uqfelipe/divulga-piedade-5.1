import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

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
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return new Response(JSON.stringify({ error: 'email, password e name são obrigatórios' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkSecretKey = Deno.env.get('CLERK_SECRET_KEY');
    if (!clerkSecretKey) {
      return new Response(JSON.stringify({ error: 'CLERK_SECRET_KEY not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Step 1: Create user in Clerk via Backend API
    const clerkRes = await fetch('https://api.clerk.com/v1/users', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${clerkSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email_address: [email],
        password: password,
        first_name: name,
        skip_password_checks: false,
        skip_password_requirement: false,
      }),
    });

    if (!clerkRes.ok) {
      const errorData = await clerkRes.json().catch(() => null);
      console.error('Clerk create user error:', clerkRes.status, errorData);

      // Check if user already exists
      const errorMessage = errorData?.errors?.[0]?.message || errorData?.errors?.[0]?.long_message || 'Erro ao criar conta';
      const errorCode = errorData?.errors?.[0]?.code;

      if (errorCode === 'form_identifier_exists') {
        return new Response(JSON.stringify({ error: 'Este email já está cadastrado. Tente fazer login.' }), {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ error: errorMessage }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clerkUser = await clerkRes.json();
    const clerkUserId = clerkUser.id;

    // Step 2: Bridge to Supabase (same logic as clerk-auth-bridge)
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const anonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const deterministicPassword = await generateDeterministicPassword(clerkUserId, serviceRoleKey);

    // Check if Supabase user already exists with this email
    const { data: existingUsers } = await supabaseAdmin.auth.admin.listUsers();
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );

    let supabaseUserId: string;

    if (existingUser) {
      supabaseUserId = existingUser.id;
      await supabaseAdmin.auth.admin.updateUserById(supabaseUserId, {
        password: deterministicPassword,
        user_metadata: {
          ...existingUser.user_metadata,
          name: name,
        },
      });
    } else {
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: email,
        email_confirm: true,
        password: deterministicPassword,
        user_metadata: {
          name: name,
          full_name: name,
        },
      });

      if (createError || !newUser?.user) {
        console.error('Supabase create user error:', createError);
        return new Response(
          JSON.stringify({ error: 'Erro ao criar usuário no sistema: ' + (createError?.message || 'Desconhecido') }),
          { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }

      supabaseUserId = newUser.user.id;
    }

    // Step 3: Sign in to get real Supabase session tokens
    const supabaseClient = createClient(supabaseUrl, anonKey);

    const { data: signInData, error: signInError } = await supabaseClient.auth.signInWithPassword({
      email: email,
      password: deterministicPassword,
    });

    if (signInError || !signInData.session) {
      console.error('SignInWithPassword error:', signInError);
      return new Response(
        JSON.stringify({ error: 'Erro ao criar sessão: ' + (signInError?.message || 'Desconhecido') }),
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
    console.error('Clerk signup error:', error);
    return new Response(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
