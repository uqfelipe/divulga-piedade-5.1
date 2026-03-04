import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const ALLOWED_ORIGINS = [
  'https://divulgacaratinga.com.br',
  'https://www.divulgacaratinga.com.br',
  'https://id-preview--6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovable.app',
  'https://6be87f69-e5ab-44f0-8775-09bf4e6f8b50.lovableproject.com',
];

function getCorsHeaders(req: Request) {
  const origin = req.headers.get('Origin') || '';
  const allowedOrigin = ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0];
  return {
    'Access-Control-Allow-Origin': allowedOrigin,
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cleanup-secret, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
  };
}

// Lista de arquivos órfãos confirmados por auditoria em 2026-02-20
const ORPHANS: Record<string, string[]> = {
  'advertisement-images': [
    '0.5204101613184192.jpg',
    'promo_312d0ebe-6abe-4720-874f-39e6ae54de4b_1771525782191.jpeg',
  ],
  'avatars': [
    'b8564ea3-5acc-4086-b998-c349b5a76499/1765367798469.png',
    'a6798dc8-26e4-408f-8f67-b3583057d7b7/1765368763408.png',
    '5f4934cd-8619-41e1-a348-799264f3ffed/avatar-1765420722586.png',
    'b8d6fabf-9d71-42e9-b493-596d98973e90/1765421007121.png',
    'e92711d8-1c05-4d7b-887d-836230833853/1765540617283.png',
    '5effa31f-7955-4e06-8326-0f8e6c3e7cb4/1765540905055.png',
    '910e3ac9-3382-4440-b234-ceaa52b7fed9/1765541769202.png',
    '35abb811-6a08-488b-bb93-34af6096b4cf/1765543356062.png',
    'fa1a6e01-b975-4179-98fa-7cdfceca2dbb/1765543707712.png',
    'f6704695-eb97-43f9-94c9-47890a96fb53/1765583320953.jpg',
    '586d17e7-34d1-415e-bce5-ef254acabaaf/1765918363548.jpeg',
    '21388933-7632-4205-b151-ef7bde9c8692/1765919791518.jpeg',
    'a3b9638b-1be3-4272-b1e3-ce9f2f31878f/1765922924262.jpeg',
    'd6ac74eb-93f7-4241-a0cd-61845c6bb81a/avatar-1765926952345.jpg',
    '73051dc2-ddc2-46ba-a809-f60ebd915b33/avatar.png',
  ],
  'business-images': [
    '1/1_1765373035555_0.3189110691551127.jpg',
    '1/1_1765373035865_0.5791978741521289.jpg',
    '1/1_1765373036125_0.13662790092349408.jpg',
    '1/1_1765373036414_0.22633356568417407.png',
    '1/1_1765373036924_0.5553980568154802.webp',
    '1/1_1765632182992_0.03305793350359176.avif',
    '1/1_1765632183346_0.9598959738853331.avif',
    '1/1_1765632183779_0.8677234816979976.avif',
    '1/1_1765632184032_0.48665599108419866.jpeg',
    '1/1_1765632184270_0.807119539082915.avif',
    '1765373372962-23y46h.png',
    '1765373382634-1khitq.webp',
    '1765373394989-xmtgbp.webp',
    '1765373416606-ziqmke.jpg',
    '1765373421308-udnfcr.jpg',
    'business-4/1771266079263-1mxng.webp',
    'business-4/1771266481522-m2xvde.webp',
    'business-27/1771269144153-xu567s.webp',
    'business-28/1771270837160-rvcrq.webp',
    'business-32/1771294025944-3i66ph.webp',
    'business-32/1771294031727-dmbgb3.webp',
    'business-32/1771294857931-i4em5i.webp',
    'business-32/1771295072834-b6dkrp.webp',
  ],
};

const FULL_CLEAR_BUCKETS = ['posts-images', 'payment-receipts'];

Deno.serve(async (req) => {
  const corsHeaders = getCorsHeaders(req);

  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    );

    // Auth: apenas via token JWT de usuário admin
    // (A function usa service_role internamente para deletar arquivos)
    const authHeader = req.headers.get('Authorization') ?? '';

    let authorized = false;

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.replace('Bearer ', '');
      // Verificar token via getUser
      const { data: { user }, error: userError } = await supabaseAdmin.auth.getUser(token);
      if (!userError && user) {
        const { data: roleData } = await supabaseAdmin
          .from('user_roles')
          .select('role')
          .eq('user_id', user.id)
          .eq('role', 'admin')
          .single();
        if (roleData) {
          authorized = true;
          console.log(`Admin authorized: ${user.id}`);
        }
      }
    }

    if (!authorized) {
      return new Response(JSON.stringify({ error: 'Unauthorized - Admin JWT required' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const results: Record<string, { deleted: number; errors: string[] }> = {};
    let totalDeleted = 0;

    // 1. Deletar órfãos específicos por bucket
    for (const [bucket, files] of Object.entries(ORPHANS)) {
      results[bucket] = { deleted: 0, errors: [] };
      const batchSize = 100;
      for (let i = 0; i < files.length; i += batchSize) {
        const batch = files.slice(i, i + batchSize);
        const { error } = await supabaseAdmin.storage.from(bucket).remove(batch);
        if (error) {
          results[bucket].errors.push(error.message);
        } else {
          results[bucket].deleted += batch.length;
          totalDeleted += batch.length;
        }
      }
    }

    // 2. Limpar completamente posts-images e payment-receipts
    for (const bucket of FULL_CLEAR_BUCKETS) {
      results[bucket] = { deleted: 0, errors: [] };
      
      // Listar raiz
      const { data: rootFiles, error: listError } = await supabaseAdmin.storage
        .from(bucket)
        .list('', { limit: 1000 });
      
      if (listError) {
        results[bucket].errors.push(`List error: ${listError.message}`);
        continue;
      }

      if (!rootFiles || rootFiles.length === 0) continue;

      const allPaths: string[] = [];

      for (const item of rootFiles) {
        if (!item.id) {
          // pasta — listar conteúdo
          const { data: subFiles } = await supabaseAdmin.storage
            .from(bucket)
            .list(item.name, { limit: 1000 });
          if (subFiles) {
            for (const sf of subFiles) {
              if (!sf.id) {
                // subpasta
                const { data: subSubFiles } = await supabaseAdmin.storage
                  .from(bucket)
                  .list(`${item.name}/${sf.name}`, { limit: 1000 });
                if (subSubFiles) {
                  allPaths.push(...subSubFiles.map(f => `${item.name}/${sf.name}/${f.name}`));
                }
              } else {
                allPaths.push(`${item.name}/${sf.name}`);
              }
            }
          }
        } else {
          allPaths.push(item.name);
        }
      }

      if (allPaths.length > 0) {
        // Deletar em lotes
        const batchSize = 100;
        for (let i = 0; i < allPaths.length; i += batchSize) {
          const batch = allPaths.slice(i, i + batchSize);
          const { error: deleteError } = await supabaseAdmin.storage.from(bucket).remove(batch);
          if (deleteError) {
            results[bucket].errors.push(deleteError.message);
          } else {
            results[bucket].deleted += batch.length;
            totalDeleted += batch.length;
          }
        }
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        total_deleted: totalDeleted,
        details: results,
        message: `Limpeza concluída: ${totalDeleted} arquivos órfãos removidos do Storage.`,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );

  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
    );
  }
});
