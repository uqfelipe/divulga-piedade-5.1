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
      return new Response(JSON.stringify({ error: 'Número de telefone é obrigatório' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Clean phone number
    const cleanPhone = phone.replace(/\D/g, '');

    // Must have country code (55) + DDD + number
    if (cleanPhone.length < 12 || cleanPhone.length > 13) {
      return new Response(JSON.stringify({ error: 'Número inválido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const whatsapiUrl = Deno.env.get('WHATSAPI_URL');
    const whatsapiToken = Deno.env.get('WHATSAPI_TOKEN');

    if (!whatsapiUrl || !whatsapiToken) {
      console.error('WHATSAPI_URL ou WHATSAPI_TOKEN não configurados');
      return new Response(JSON.stringify({ error: 'Serviço indisponível' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Call /chat/details to get profile picture
    const response = await fetch(`${whatsapiUrl}/chat/details`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'token': whatsapiToken,
      },
      body: JSON.stringify({
        number: cleanPhone,
        preview: false,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Erro ao buscar detalhes do WhatsApp:', response.status, errorText);
      return new Response(JSON.stringify({ avatar_url: null }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const data = await response.json();
    
    // Extract profile picture URL from response
    const avatarUrl = data?.image || data?.imagePreview || null;

    return new Response(JSON.stringify({ avatar_url: avatarUrl }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Erro ao buscar avatar do WhatsApp:', error);
    return new Response(JSON.stringify({ avatar_url: null }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});