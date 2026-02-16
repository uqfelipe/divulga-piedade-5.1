import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { phone, password, name, action } = await req.json();

    if (!phone || !action) {
      return new Response(JSON.stringify({ error: 'Campos obrigatórios faltando' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Password is required for all actions except login-with-code
    if (action !== 'login-with-code' && (!password || password.length < 6)) {
      return new Response(JSON.stringify({ error: 'A senha deve ter no mínimo 6 caracteres' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const cleanPhone = phone.replace(/\D/g, '');
    const syntheticEmail = `${cleanPhone}@whatsapp.local`;

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

    const adminClient = createClient(supabaseUrl, supabaseServiceKey);
    const anonClient = createClient(supabaseUrl, supabaseAnonKey);

    if (action === 'register') {
      if (!name || name.trim().length < 2) {
        return new Response(JSON.stringify({ error: 'Nome é obrigatório (mínimo 2 caracteres)' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Verificar se há código verificado para este número
      const { data: verifiedCode, error: verifyError } = await adminClient
        .from('whatsapp_verification_codes')
        .select('id')
        .eq('phone', cleanPhone)
        .eq('verified', true)
        .gte('expires_at', new Date(Date.now() - 10 * 60 * 1000).toISOString()) // 10 min grace
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (verifyError || !verifiedCode) {
        return new Response(JSON.stringify({ error: 'Código não verificado. Verifique seu WhatsApp primeiro.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Verificar se já existe usuário com este número
      const { data: existingUsers } = await adminClient.auth.admin.listUsers();
      const existingUser = existingUsers?.users?.find(u => u.email === syntheticEmail);

      if (existingUser) {
        return new Response(JSON.stringify({ error: 'Este número já está cadastrado. Use a opção de login.' }), {
          status: 409,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Criar usuário no Supabase Auth
      const { data: newUser, error: createError } = await adminClient.auth.admin.createUser({
        email: syntheticEmail,
        password,
        email_confirm: true,
        user_metadata: {
          name: name.trim(),
          whatsapp: cleanPhone,
        },
      });

      if (createError) {
        console.error('Erro ao criar usuário:', createError);
        return new Response(JSON.stringify({ error: 'Erro ao criar conta. Tente novamente.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Limpar códigos usados
      await adminClient
        .from('whatsapp_verification_codes')
        .delete()
        .eq('phone', cleanPhone);

      // Login automático
      const { data: session, error: loginError } = await anonClient.auth.signInWithPassword({
        email: syntheticEmail,
        password,
      });

      if (loginError) {
        console.error('Erro no login automático:', loginError);
        return new Response(JSON.stringify({ error: 'Conta criada, mas erro no login. Tente entrar manualmente.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ 
        success: true, 
        session: session.session,
        user: session.user,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (action === 'login') {
      const { data: session, error: loginError } = await anonClient.auth.signInWithPassword({
        email: syntheticEmail,
        password,
      });

      if (loginError) {
        return new Response(JSON.stringify({ error: 'Número ou senha incorretos' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ 
        success: true, 
        session: session.session,
        user: session.user,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (action === 'reset-password') {
      // Verificar código verificado
      const { data: verifiedCode } = await adminClient
        .from('whatsapp_verification_codes')
        .select('id')
        .eq('phone', cleanPhone)
        .eq('verified', true)
        .gte('expires_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!verifiedCode) {
        return new Response(JSON.stringify({ error: 'Código não verificado.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Buscar usuário
      const { data: users } = await adminClient.auth.admin.listUsers();
      const user = users?.users?.find(u => u.email === syntheticEmail);

      if (!user) {
        return new Response(JSON.stringify({ error: 'Conta não encontrada.' }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Atualizar senha
      const { error: updateError } = await adminClient.auth.admin.updateUserById(user.id, {
        password,
      });

      if (updateError) {
        console.error('Erro ao atualizar senha:', updateError);
        return new Response(JSON.stringify({ error: 'Erro ao redefinir senha.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Limpar códigos
      await adminClient
        .from('whatsapp_verification_codes')
        .delete()
        .eq('phone', cleanPhone);

      // Login automático
      const { data: session, error: loginError } = await anonClient.auth.signInWithPassword({
        email: syntheticEmail,
        password,
      });

      if (loginError) {
        return new Response(JSON.stringify({ success: true, message: 'Senha redefinida. Faça login.' }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({ 
        success: true, 
        session: session.session,
        user: session.user,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else if (action === 'login-with-code') {
      // Login direto via código verificado (sem senha)
      const { data: verifiedCode } = await adminClient
        .from('whatsapp_verification_codes')
        .select('id')
        .eq('phone', cleanPhone)
        .eq('verified', true)
        .gte('expires_at', new Date(Date.now() - 10 * 60 * 1000).toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();

      if (!verifiedCode) {
        return new Response(JSON.stringify({ error: 'Código não verificado.' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Buscar usuário existente
      const { data: users } = await adminClient.auth.admin.listUsers();
      const user = users?.users?.find(u => u.email === syntheticEmail);

      if (!user) {
        return new Response(JSON.stringify({ error: 'Conta não encontrada.', exists: false }), {
          status: 404,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // Gerar senha temporária para login via código
      const tempPassword = crypto.randomUUID();
      await adminClient.auth.admin.updateUserById(user.id, { password: tempPassword });

      // Limpar códigos
      await adminClient
        .from('whatsapp_verification_codes')
        .delete()
        .eq('phone', cleanPhone);

      // Login com senha temporária
      const { data: session, error: loginError } = await anonClient.auth.signInWithPassword({
        email: syntheticEmail,
        password: tempPassword,
      });

      if (loginError) {
        console.error('Erro login-with-code:', loginError);
        return new Response(JSON.stringify({ error: 'Erro ao fazer login.' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      return new Response(JSON.stringify({
        success: true,
        session: session.session,
        user: session.user,
      }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });

    } else {
      return new Response(JSON.stringify({ error: 'Ação inválida' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
  } catch (error) {
    console.error('Erro:', error);
    return new Response(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
