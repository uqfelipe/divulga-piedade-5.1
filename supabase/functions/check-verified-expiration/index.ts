import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Find all profiles where verified has expired
    const now = new Date().toISOString();

    const { data: expiredProfiles, error: fetchError } = await serviceClient
      .from("profiles")
      .select("id, name, verified_expires_at")
      .eq("is_verified", true)
      .not("verified_expires_at", "is", null)
      .lt("verified_expires_at", now);

    if (fetchError) {
      console.error("[CRON:VERIFIED] Error fetching expired profiles:", fetchError.message);
      return new Response(JSON.stringify({ error: fetchError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!expiredProfiles || expiredProfiles.length === 0) {
      console.log("[CRON:VERIFIED] No expired verified profiles found");
      return new Response(JSON.stringify({ ok: true, expired: 0 }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log(`[CRON:VERIFIED] Found ${expiredProfiles.length} expired profiles`);

    const expiredIds = expiredProfiles.map((p) => p.id);

    // Deactivate verified status
    const { error: updateError } = await serviceClient
      .from("profiles")
      .update({ is_verified: false })
      .in("id", expiredIds);

    if (updateError) {
      console.error("[CRON:VERIFIED] Error updating profiles:", updateError.message);
      return new Response(JSON.stringify({ error: updateError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Notify each user
    for (const profile of expiredProfiles) {
      await serviceClient.rpc("create_notification", {
        p_user_id: profile.id,
        p_title: "Selo verificado expirado",
        p_message: "Seu selo verificado expirou. Renove para continuar com os benefícios.",
        p_type: "warning",
        p_action_url: "/verificado-pagamento",
      });
    }

    console.log(`[CRON:VERIFIED] Deactivated ${expiredIds.length} profiles`);

    return new Response(
      JSON.stringify({ ok: true, expired: expiredIds.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("[CRON:VERIFIED] Error:", error.message);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
