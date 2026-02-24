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
    const { phone } = await req.json();

    if (!phone || typeof phone !== 'string') {
      return new Response(JSON.stringify({ error: 'Número de WhatsApp é obrigatório' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Limpar número - manter apenas dígitos
    const cleanPhone = phone.replace(/\D/g, '');

    // Validar formato brasileiro (55 + DDD + número)
    if (cleanPhone.length < 12 || cleanPhone.length > 13) {
      return new Response(JSON.stringify({ error: 'Número inválido. Use o formato: 55 + DDD + número' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const whatsapiUrl = Deno.env.get('WHATSAPI_URL');
    const whatsapiToken = Deno.env.get('WHATSAPI_TOKEN');

    if (!whatsapiUrl || !whatsapiToken) {
      console.error('WHATSAPI_URL ou WHATSAPI_TOKEN não configurados');
      return new Response(JSON.stringify({ error: 'Serviço indisponível' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Rate limit: máximo 3 códigos por número em 15 minutos
    const fifteenMinutesAgo = new Date(Date.now() - 15 * 60 * 1000).toISOString();
    const { data: recentCodes, error: countError } = await supabase
      .from('whatsapp_verification_codes')
      .select('id')
      .eq('phone', cleanPhone)
      .gte('created_at', fifteenMinutesAgo);

    if (countError) {
      console.error('Erro ao verificar rate limit:', countError);
      return new Response(JSON.stringify({ error: 'Erro interno' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (recentCodes && recentCodes.length >= 10) {
      return new Response(JSON.stringify({ error: 'Muitas tentativas. Aguarde 15 minutos.' }), {
        status: 429,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Gerar código de 6 dígitos
    const code = String(Math.floor(100000 + Math.random() * 900000));

    // Salvar na tabela
    const { error: insertError } = await supabase
      .from('whatsapp_verification_codes')
      .insert({
        phone: cleanPhone,
        code,
      });

    if (insertError) {
      console.error('Erro ao salvar código:', insertError);
      return new Response(JSON.stringify({ error: 'Erro interno' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Enviar via WhatsApp API
    const whatsResponse = await fetch(`${whatsapiUrl}/send/text`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'token': whatsapiToken,
      },
      body: JSON.stringify({
        number: cleanPhone,
        text: `🔐 *Divulga Piedade*\n\nSeu código de verificação: *${code}*\n\nEste código expira em 5 minutos.\nNão compartilhe este código com ninguém.`,
      }),
    });

    if (!whatsResponse.ok) {
      const errorText = await whatsResponse.text();
      console.error('Erro ao enviar WhatsApp:', whatsResponse.status, errorText);
      return new Response(JSON.stringify({ error: 'Erro ao enviar mensagem. Tente novamente.' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, message: 'Código enviado com sucesso' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Erro não esperado:', error);
    return new Response(JSON.stringify({ error: 'Erro interno do servidor' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
