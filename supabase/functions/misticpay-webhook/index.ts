import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

Deno.serve(async (req) => {
  const startTime = performance.now();
  let transactionId: string | undefined;

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log(`[WEBHOOK:ENTRY] method=${req.method} url=${req.url} timestamp=${new Date().toISOString()}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    const body = await req.json();
    console.log("[WEBHOOK:RECEIVED]", JSON.stringify(body));

    const {
      transactionId: txId,
      status,
      transactionType,
      value,
      clientName,
      clientDocument,
      transactionMethod,
      fee,
    } = body;
    transactionId = txId;

    if (!transactionId || !status) {
      console.warn("[WEBHOOK:VALIDATION] FAILED - missing transactionId or status", { transactionId, status });
      return new Response(JSON.stringify({ error: "Missing data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[WEBHOOK:VALIDATION] OK", { transactionId, status, transactionType, value, clientName, transactionMethod, fee });

    // Only process completed deposits
    if (status !== "COMPLETO" || transactionType !== "DEPOSITO") {
      console.log("[WEBHOOK:SKIP]", { reason: "non-complete or non-deposit", status, transactionType, transactionId, value, clientName });
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Find the payment by MisticPay transaction ID
    console.log("[WEBHOOK:SEARCH] Looking for payment with transaction_id:", transactionId);

    const { data: payment, error: findError } = await serviceClient
      .from("sell_item_payments")
      .select("*")
      .eq("transaction_id", transactionId.toString())
      .eq("status", "pending")
      .single();

    if (findError || !payment) {
      console.error("[WEBHOOK:SEARCH] Payment NOT found", { transactionId, error: findError?.message, code: findError?.code });
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("[WEBHOOK:PAYMENT_FOUND]", { id: payment.id, user_id: payment.user_id, amount: payment.amount, created_at: payment.created_at, transaction_id: payment.transaction_id });

    // Update payment status
    const { error: updateError } = await serviceClient
      .from("sell_item_payments")
      .update({ status: "completed", paid_at: new Date().toISOString() })
      .eq("id", payment.id);

    console.log("[WEBHOOK:UPDATE]", { payment_id: payment.id, success: !updateError, error: updateError?.message });

    // Create the sell item from stored data
    const sellItemData = payment.sell_item_data as Record<string, unknown>;

    const itemToCreate = {
      title: sellItemData.title as string,
      description: sellItemData.description as string,
      price: sellItemData.price as number,
      images: sellItemData.images as string[],
      location: sellItemData.location as string,
      item_type: sellItemData.item_type as string,
      is_active: true,
      user_id: payment.user_id,
      seller_id: payment.user_id,
      seller_name: sellItemData.seller_name as string,
      seller_avatar: sellItemData.seller_avatar as string,
    };

    console.log("[WEBHOOK:CREATE_ITEM]", { title: itemToCreate.title, user_id: itemToCreate.user_id, price: itemToCreate.price, item_type: itemToCreate.item_type });

    const { error: insertError } = await serviceClient
      .from("sell_items")
      .insert(itemToCreate);

    if (insertError) {
      console.error("[WEBHOOK:ITEM_ERROR]", { payment_id: payment.id, error: insertError.message, code: insertError.code, details: insertError.details, hint: insertError.hint });
      await serviceClient
        .from("sell_item_payments")
        .update({ status: "completed_error" })
        .eq("id", payment.id);
    } else {
      console.log("[WEBHOOK:ITEM_CREATED]", { payment_id: payment.id, title: itemToCreate.title });

      // Send notification to user
      const { error: notifError } = await serviceClient.rpc("create_notification", {
        p_user_id: payment.user_id,
        p_title: "Anúncio publicado!",
        p_message: `Seu anúncio "${sellItemData.title}" foi publicado com sucesso após confirmação do pagamento.`,
        p_type: "success",
        p_action_url: "/sell-items",
      });

      console.log("[WEBHOOK:NOTIFICATION]", { user_id: payment.user_id, success: !notifError, error: notifError?.message });
    }

    const elapsed = (performance.now() - startTime).toFixed(2);
    console.log("[WEBHOOK:DONE]", { transactionId, elapsed_ms: elapsed });

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const elapsed = (performance.now() - startTime).toFixed(2);
    console.error("[WEBHOOK:ERROR]", {
      message: error.message,
      stack: error.stack,
      transactionId,
      elapsed_ms: elapsed,
    });
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
