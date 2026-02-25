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

    // Process based on payment type
    const sellItemData = payment.sell_item_data as Record<string, unknown>;
    const paymentType = sellItemData.type as string | undefined;

    if (paymentType === "verified_badge") {
      // Handle verified badge purchase
      console.log("[WEBHOOK:VERIFIED_BADGE]", { user_id: payment.user_id });

      const now = new Date();
      const expiresAt = new Date(now);
      expiresAt.setDate(expiresAt.getDate() + 30);

      const { error: verifyError } = await serviceClient
        .from("profiles")
        .update({
          is_verified: true,
          verified_at: now.toISOString(),
          verified_expires_at: expiresAt.toISOString(),
        })
        .eq("id", payment.user_id);

      if (verifyError) {
        console.error("[WEBHOOK:VERIFIED_ERROR]", { user_id: payment.user_id, error: verifyError.message });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:VERIFIED_OK]", { user_id: payment.user_id });

        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Perfil verificado! ✅",
          p_message: "Parabéns! Seu perfil agora possui o selo de verificado.",
          p_type: "success",
          p_action_url: "/profile",
        });
      }
    } else if (paymentType === "business_renewal") {
      // Handle business renewal
      const businessId = sellItemData.business_id as number;
      const businessName = sellItemData.business_name as string;

      console.log("[WEBHOOK:RENEWAL]", { businessId, businessName });

      // Update data_expirar to +30 days from now
      const newExpiry = new Date();
      newExpiry.setDate(newExpiry.getDate() + 30);

      const { error: renewError } = await serviceClient
        .from("business_profiles")
        .update({ data_expirar: newExpiry.toISOString() })
        .eq("business_id", businessId);

      if (renewError) {
        console.error("[WEBHOOK:RENEWAL_ERROR]", { businessId, error: renewError.message });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:RENEWAL_OK]", { businessId, new_expiry: newExpiry.toISOString() });

        // Add payment record to business history
        await serviceClient.rpc("add_payment_record", {
          p_business_id: businessId,
          p_plan_name: "Mensal",
          p_plan_type: "monthly",
          p_amount: payment.amount,
          p_method: "pix_misticpay",
          p_status: "completed",
          p_paid_at: new Date().toISOString(),
          p_expires_at: newExpiry.toISOString(),
          p_user_id: payment.user_id,
        });

        // Notify user
        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Loja renovada!",
          p_message: `Sua loja "${businessName}" foi renovada com sucesso e está visível novamente.`,
          p_type: "success",
          p_action_url: "/gerenciar-loja",
        });
      }
    } else if (paymentType === "promotion_ad") {
      // Handle promotion ad purchase
      const adTitle = sellItemData.title as string;
      const adImageUrl = sellItemData.image_url as string;
      const adRedirectUrl = sellItemData.redirect_url as string | null;

      console.log("[WEBHOOK:PROMOTION_AD]", { user_id: payment.user_id, title: adTitle });

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24);

      const { error: adError } = await serviceClient
        .from("advertisements")
        .insert({
          title: adTitle,
          image_url: adImageUrl,
          redirect_url: adRedirectUrl || null,
          link_url: adRedirectUrl || null,
          active: false,
          user_id: payment.user_id,
          weight: 1,
          expires_at: expiresAt.toISOString(),
        });

      if (adError) {
        console.error("[WEBHOOK:PROMOTION_AD_ERROR]", { user_id: payment.user_id, error: adError.message });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:PROMOTION_AD_OK]", { user_id: payment.user_id, title: adTitle });

        // Notify the user
        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Anúncio enviado para análise! 📣",
          p_message: `Seu banner "${adTitle}" foi enviado para revisão. Em breve estará no carrossel da página inicial.`,
          p_type: "success",
          p_action_url: "/",
        });

        // Notify all admins
        const { data: admins } = await serviceClient
          .from("user_roles")
          .select("user_id")
          .eq("role", "admin");

        if (admins && admins.length > 0) {
          for (const admin of admins) {
            await serviceClient.rpc("create_notification", {
              p_user_id: admin.user_id,
              p_title: "Novo anúncio aguardando aprovação 📣",
              p_message: `Um novo banner "${adTitle}" foi pago e está aguardando aprovação. Acesse o painel admin.`,
              p_type: "info",
              p_action_url: "/admin",
            });
          }
        }
      }
    } else {
      // Original sell item flow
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
        city: sellItemData.city ?? null,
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
