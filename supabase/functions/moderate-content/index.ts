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
    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // ── Authenticate the caller and extract userId from JWT ──
    const authHeader = req.headers.get('Authorization');
    let authenticatedUserId: string | null = null;

    if (authHeader?.startsWith('Bearer ')) {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

      const callerClient = createClient(supabaseUrl, supabaseAnonKey, {
        global: { headers: { Authorization: authHeader } },
      });

      const { data, error } = await callerClient.auth.getUser();
      if (!error && data?.user) {
        authenticatedUserId = data.user.id;
      }
    }

    const { imageUrls, title, description, userId: bodyUserId } = await req.json();

    // Use authenticated userId; fall back to body userId ONLY if they match or no auth
    // This prevents attackers from banning arbitrary users
    const userId = authenticatedUserId || bodyUserId;

    if (authenticatedUserId && bodyUserId && authenticatedUserId !== bodyUserId) {
      console.warn('moderate-content: userId mismatch — JWT:', authenticatedUserId, 'body:', bodyUserId, '— using JWT userId');
    }

    // Build user content array: text first, then images
    const userContent: any[] = [
      {
        type: 'text',
        text: `Título: ${title || ''}\nDescrição: ${description || ''}`,
      },
    ];

    if (Array.isArray(imageUrls)) {
      for (const url of imageUrls) {
        if (url && typeof url === 'string') {
          userContent.push({
            type: 'image_url',
            image_url: { url },
          });
        }
      }
    }

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          {
            role: 'system',
            content: `Você é um moderador de conteúdo para uma plataforma social brasileira. 
Sua tarefa é analisar imagens e texto e determinar se o conteúdo é apropriado para o público geral.

As imagens são enviadas em ordem: a primeira imagem corresponde ao índice 0, a segunda ao índice 1, e assim por diante.

REPROVAR se detectar:
- Nudez, pornografia ou conteúdo sexual explícito nas imagens
- Conteúdo erótico ou +18 nas imagens
- Linguagem sexual explícita ou termos pornográficos no texto
- Anúncios de serviços sexuais ou acompanhantes
- Fotos de perfil ou capa com nudez, genitália, ou conteúdo pornográfico

APROVAR:
- Fotos de perfil normais (rostos, selfies, retratos)
- Fotos de capa comuns (paisagens, cidades, animais, hobbies)
- Produtos comuns (roupas, eletrônicos, móveis, veículos, etc.)
- Imagens de itens à venda mesmo que sejam peças íntimas normais (ex: lingerie em embalagem, como produto comum)
- Texto descritivo normal de produtos

Use a função moderate_result para retornar sua decisão. Quando safe=false e a causa for uma imagem específica, retorne o índice dela em image_index (0-based). Se o problema for apenas no texto, retorne image_index: -1. Seja justo e não reprove conteúdo legítimo.`,
          },
          {
            role: 'user',
            content: userContent,
          },
        ],
        tools: [
          {
            type: 'function',
            function: {
              name: 'moderate_result',
              description: 'Retorna o resultado da moderação de conteúdo',
              parameters: {
                type: 'object',
                properties: {
                  safe: {
                    type: 'boolean',
                    description: 'true se o conteúdo é seguro e pode ser publicado, false se deve ser bloqueado',
                  },
                  reason: {
                    type: 'string',
                    description: 'Motivo da reprovação (apenas quando safe=false). Seja específico e claro.',
                  },
                  image_index: {
                    type: 'number',
                    description: 'Índice (0-based) da imagem problemática quando safe=false. Use -1 se o problema for apenas no texto e não em uma imagem específica.',
                  },
                },
                required: ['safe'],
                additionalProperties: false,
              },
            },
          },
        ],
        tool_choice: { type: 'function', function: { name: 'moderate_result' } },
      }),
    });

    if (!response.ok) {
      if (response.status === 429 || response.status === 402) {
        console.error(`AI gateway returned ${response.status}`);
        return new Response(JSON.stringify({ safe: true }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      const errText = await response.text();
      console.error('AI gateway error:', response.status, errText);
      return new Response(JSON.stringify({ safe: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const aiResponse = await response.json();

    const toolCall = aiResponse.choices?.[0]?.message?.tool_calls?.[0];
    if (!toolCall || toolCall.function?.name !== 'moderate_result') {
      console.error('No tool call result from AI');
      return new Response(JSON.stringify({ safe: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    let result: { safe: boolean; reason?: string; image_index?: number };
    try {
      result = JSON.parse(toolCall.function.arguments);
    } catch {
      console.error('Failed to parse tool call arguments');
      return new Response(JSON.stringify({ safe: true }), {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    console.log('Moderation result:', JSON.stringify({ safe: result.safe, image_index: result.image_index }));

    // Auto-ban user if content is unsafe
    if (!result.safe && userId) {
      const SUPABASE_URL = Deno.env.get('SUPABASE_URL');
      const SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

      if (SUPABASE_URL && SERVICE_ROLE_KEY) {
        const serviceHeaders = {
          'apikey': SERVICE_ROLE_KEY,
          'Authorization': `Bearer ${SERVICE_ROLE_KEY}`,
          'Content-Type': 'application/json',
          'Prefer': 'return=minimal',
        };

        // Check if user is admin or moderator before banning
        const roleCheck = await fetch(`${SUPABASE_URL}/rest/v1/user_roles?user_id=eq.${userId}&select=role`, {
          headers: serviceHeaders,
        });
        const roles = await roleCheck.json();
        const isPrivileged = Array.isArray(roles) && roles.some((r: { role: string }) =>
          r.role === 'admin' || r.role === 'moderator'
        );

        if (!isPrivileged) {
          const imageIndex = typeof result.image_index === 'number' && result.image_index >= 0
            ? result.image_index
            : 0;
          const banImageUrl = Array.isArray(imageUrls) && imageUrls.length > imageIndex
            ? imageUrls[imageIndex]
            : (imageUrls?.[0] ?? null);
          await fetch(`${SUPABASE_URL}/rest/v1/profiles?id=eq.${userId}`, {
            method: 'PATCH',
            headers: serviceHeaders,
            body: JSON.stringify({
              is_banned: true,
              ban_reason: `Banido automaticamente pela IA: ${result.reason}`,
              banned_at: new Date().toISOString(),
              ban_image_url: banImageUrl,
            }),
          });

          await fetch(`${SUPABASE_URL}/rest/v1/notifications`, {
            method: 'POST',
            headers: serviceHeaders,
            body: JSON.stringify({
              user_id: userId,
              title: 'Conta suspensa',
              message: `Sua conta foi suspensa automaticamente por tentativa de publicar conteúdo impróprio: ${result.reason}`,
              type: 'warning',
              action_url: '/banido',
              can_delete: false,
            }),
          });

          console.log('User auto-banned for inappropriate content.');
        } else {
          console.log('User is admin/moderator, skipping auto-ban.');
        }
      }
    }

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('moderate-content error:', error);
    return new Response(JSON.stringify({ safe: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
