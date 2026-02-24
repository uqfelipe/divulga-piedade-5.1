import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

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

    // Create user in Clerk via Backend API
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

    // With Third-Party Auth, Supabase will auto-create the user
    // when the frontend makes its first authenticated request.
    // No need to bridge to Supabase here.

    return new Response(
      JSON.stringify({
        clerk_user_id: clerkUser.id,
        email: email,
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
