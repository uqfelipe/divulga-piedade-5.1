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

    const body = await req.json();
    console.log("Webhook received:", JSON.stringify(body));

    const {
      transactionId,
      status,
      transactionType,
    } = body;

    if (!transactionId || !status) {
      return new Response(JSON.stringify({ error: "Missing data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only process completed deposits
    if (status !== "COMPLETO" || transactionType !== "DEPOSITO") {
      console.log("Ignoring non-complete/non-deposit webhook:", status, transactionType);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const serviceClient = createClient(supabaseUrl, supabaseServiceKey);

    // Find the payment by MisticPay transaction ID
    const { data: payment, error: findError } = await serviceClient
      .from("sell_item_payments")
      .select("*")
      .eq("transaction_id", transactionId.toString())
      .eq("status", "pending")
      .single();

    if (findError || !payment) {
      console.error("Payment not found for transaction:", transactionId, findError);
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Update payment status
    await serviceClient
      .from("sell_item_payments")
      .update({ status: "completed", paid_at: new Date().toISOString() })
      .eq("id", payment.id);

    // Create the sell item from stored data
    const sellItemData = payment.sell_item_data as Record<string, unknown>;

    const { error: insertError } = await serviceClient
      .from("sell_items")
      .insert({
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
      });

    if (insertError) {
      console.error("Error creating sell item:", insertError);
      // Still mark payment as completed, but flag the error
      await serviceClient
        .from("sell_item_payments")
        .update({ status: "completed_error" })
        .eq("id", payment.id);
    } else {
      console.log("Sell item created successfully for payment:", payment.id);

      // Send notification to user
      await serviceClient.rpc("create_notification", {
        p_user_id: payment.user_id,
        p_title: "Anúncio publicado!",
        p_message: `Seu anúncio "${sellItemData.title}" foi publicado com sucesso após confirmação do pagamento.`,
        p_type: "success",
        p_action_url: "/sell-items",
      });
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Webhook error:", error);
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
