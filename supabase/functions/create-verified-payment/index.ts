import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const VERIFIED_BADGE_PRICE = 69.90;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const misticPayCI = Deno.env.get("MISTICPAY_CLIENT_ID")!;
    const misticPayCS = Deno.env.get("MISTICPAY_CLIENT_SECRET")!;

    // Auth check
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check if user is already verified and not expired
    const { data: profile } = await serviceClient
      .from("profiles")
      .select("name, cpf, is_verified, verified_expires_at")
      .eq("id", user.id)
      .single();

    const isStillVerified = profile?.is_verified &&
      profile?.verified_expires_at &&
      new Date(profile.verified_expires_at) > new Date();

    if (isStillVerified) {
      return new Response(
        JSON.stringify({ error: "Seu selo verificado ainda está ativo!" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Check for existing pending verified_badge payment
    const { data: existingPayments } = await serviceClient
      .from("sell_item_payments")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    const existingVerified = existingPayments?.find(
      (p: any) => (p.sell_item_data as any)?.type === "verified_badge"
    );

    if (existingVerified) {
      return new Response(
        JSON.stringify({
          paymentId: existingVerified.id,
          fee: existingVerified.amount,
          qrCodeBase64: existingVerified.qr_code_base64,
          qrCodeUrl: existingVerified.qr_code_url,
          copyPaste: existingVerified.copy_paste,
          transactionId: existingVerified.transaction_id,
        }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const payerName = profile?.name || user.email?.split("@")[0] || "Usuário";
    const payerDocument = profile?.cpf?.replace(/\D/g, "") || "00000000000";
    const internalTxId = `verified_${user.id.substring(0, 8)}_${Date.now()}`;
    const webhookUrl = `${supabaseUrl}/functions/v1/misticpay-webhook`;

    // Create MisticPay transaction
    const misticResponse = await fetch(
      "https://api.misticpay.com/api/transactions/create",
      {
        method: "POST",
        headers: {
          ci: misticPayCI,
          cs: misticPayCS,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: VERIFIED_BADGE_PRICE,
          payerName,
          payerDocument,
          transactionId: internalTxId,
          description: "Selo Verificado - Divulga Caratinga",
          projectWebhook: webhookUrl,
        }),
      }
    );

    const misticData = await misticResponse.json();

    if (!misticResponse.ok) {
      console.error("MisticPay error:", misticData);
      return new Response(
        JSON.stringify({ error: "Erro ao criar pagamento", details: misticData }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Save payment record
    const { data: payment, error: insertError } = await serviceClient
      .from("sell_item_payments")
      .insert({
        user_id: user.id,
        sell_item_data: { type: "verified_badge" },
        amount: VERIFIED_BADGE_PRICE,
        transaction_id: misticData.data?.transactionId?.toString() || null,
        internal_transaction_id: internalTxId,
        status: "pending",
        qr_code_base64: misticData.data?.qrCodeBase64 || null,
        qr_code_url: misticData.data?.qrcodeUrl || null,
        copy_paste: misticData.data?.copyPaste || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Insert error:", insertError);
      return new Response(
        JSON.stringify({ error: "Erro ao salvar pagamento" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({
        paymentId: payment.id,
        fee: VERIFIED_BADGE_PRICE,
        qrCodeBase64: misticData.data?.qrCodeBase64,
        qrCodeUrl: misticData.data?.qrcodeUrl,
        copyPaste: misticData.data?.copyPaste,
        transactionId: misticData.data?.transactionId,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
