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

    const {
      data: { user },
      error: userError,
    } = await supabaseClient.auth.getUser();

    if (userError || !user) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { sellItemData, price } = body;

    if (!sellItemData || price === undefined) {
      return new Response(
        JSON.stringify({ error: "Dados incompletos" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Calculate fee based on type
    const paymentType = sellItemData.type as string | undefined;
    let fee: number;
    if (paymentType === "promotion_ad") {
      fee = 100; // Fixed R$ 100,00 for promotion ads
    } else if (paymentType === "verified_badge") {
      fee = price ?? 30; // Use provided price for verified badge
    } else if (paymentType === "business_renewal") {
      fee = price ?? 29.90;
    } else {
      // Original sell item fee logic
      const itemPrice = sellItemData.price || 0;
      fee = itemPrice > 100 ? 5.90 : 2.00;
    }

    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Check for existing pending payment for the same item (prevent duplicates)
    const { data: existingPayments } = await serviceClient
      .from("sell_item_payments")
      .select("*")
      .eq("user_id", user.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    const duplicate = existingPayments?.find(
      (p: any) =>
        (p.sell_item_data as any)?.title === sellItemData?.title &&
        p.amount === fee
    );

    if (duplicate) {
      // Return existing payment instead of creating a new one
      return new Response(
        JSON.stringify({
          paymentId: duplicate.id,
          fee: duplicate.amount,
          qrCodeBase64: duplicate.qr_code_base64,
          qrCodeUrl: duplicate.qr_code_url,
          copyPaste: duplicate.copy_paste,
          transactionId: duplicate.transaction_id,
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Get user profile for payer info
    const { data: profile } = await serviceClient
      .from("profiles")
      .select("name, cpf")
      .eq("id", user.id)
      .single();

    const payerName = profile?.name || user.email?.split("@")[0] || "Usuário";
    const payerDocument = profile?.cpf?.replace(/\D/g, "") || "00000000000";

    // Generate internal transaction ID
    const internalTxId = `sell_${user.id.substring(0, 8)}_${Date.now()}`;

    // Get the webhook URL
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
          amount: fee,
          payerName,
          payerDocument,
          transactionId: internalTxId,
          description: `Taxa de divulgação - ${sellItemData.title}`,
          projectWebhook: webhookUrl,
        }),
      }
    );

    const misticData = await misticResponse.json();

    if (!misticResponse.ok) {
      console.error("MisticPay error:", misticData);
      return new Response(
        JSON.stringify({ error: "Erro ao criar pagamento", details: misticData }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Save payment record in DB using service role (bypasses RLS for insert with user_id)
    const { data: payment, error: insertError } = await serviceClient
      .from("sell_item_payments")
      .insert({
        user_id: user.id,
        sell_item_data: sellItemData,
        amount: fee,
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
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({
        paymentId: payment.id,
        fee,
        qrCodeBase64: misticData.data?.qrCodeBase64,
        qrCodeUrl: misticData.data?.qrcodeUrl,
        copyPaste: misticData.data?.copyPaste,
        transactionId: misticData.data?.transactionId,
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Erro interno do servidor" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});
