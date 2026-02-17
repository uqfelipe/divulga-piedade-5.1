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

    const cleanPhone = phone.replace(/\D/g, '');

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

    // Rate limit: máximo 10 códigos por número em 15 minutos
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
      .insert({ phone: cleanPhone, code });

    if (insertError) {
      console.error('Erro ao salvar código:', insertError);
      return new Response(JSON.stringify({ error: 'Erro interno' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Enviar via WhatsApp API com retry automático
    const maxRetries = 3;
    let lastError = '';

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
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

        if (whatsResponse.ok) {
          return new Response(JSON.stringify({ success: true, message: 'Código enviado com sucesso' }), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const errorText = await whatsResponse.text();
        lastError = errorText;
        console.error(`Tentativa ${attempt}/${maxRetries} falhou:`, whatsResponse.status, errorText);

        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
        }
      } catch (fetchErr) {
        lastError = String(fetchErr);
        console.error(`Tentativa ${attempt}/${maxRetries} erro de conexão:`, fetchErr);
        if (attempt < maxRetries) {
          await new Promise(resolve => setTimeout(resolve, 2000 * attempt));
        }
      }
    }

    // Todas as tentativas falharam
    console.error('Todas as tentativas falharam. Último erro:', lastError);

    const isDisconnected = lastError.includes('disconnected');
    return new Response(JSON.stringify({
      error: isDisconnected
        ? 'WhatsApp desconectado. Tente novamente em alguns minutos.'
        : 'Erro ao enviar mensagem. Tente novamente.',
    }), {
      status: 503,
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