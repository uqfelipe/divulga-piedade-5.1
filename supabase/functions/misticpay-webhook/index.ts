import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

/** Mask sensitive data for logging */
function maskPII(value: string | undefined | null): string {
  if (!value) return '[empty]';
  if (value.length <= 4) return '****';
  return value.substring(0, 2) + '***' + value.substring(value.length - 2);
}

Deno.serve(async (req) => {
  const startTime = performance.now();
  let transactionId: string | undefined;

  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log(`[WEBHOOK:ENTRY] method=${req.method} timestamp=${new Date().toISOString()}`);

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const misticPayCI = Deno.env.get("MISTICPAY_CLIENT_ID");
    const misticPayCS = Deno.env.get("MISTICPAY_CLIENT_SECRET");

    const body = await req.json();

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

    // Log without PII
    console.log("[WEBHOOK:RECEIVED]", { transactionId, status, transactionType, value, transactionMethod });

    if (!transactionId || !status) {
      console.warn("[WEBHOOK:VALIDATION] FAILED - missing transactionId or status");
      return new Response(JSON.stringify({ error: "Missing data" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Only process completed deposits
    if (status !== "COMPLETO" || transactionType !== "DEPOSITO") {
      console.log("[WEBHOOK:SKIP]", { reason: "non-complete or non-deposit", status, transactionType, transactionId });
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
      console.error("[WEBHOOK:SEARCH] Payment NOT found", { transactionId, error: findError?.message });
      return new Response(JSON.stringify({ error: "Payment not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ── Server-to-server verification with MisticPay API ──
    // Verify the transaction is actually paid by querying MisticPay directly
    if (misticPayCI && misticPayCS) {
      try {
        const verifyResponse = await fetch(
          `https://api.misticpay.com/api/transactions/${transactionId}`,
          {
            method: "GET",
            headers: {
              ci: misticPayCI,
              cs: misticPayCS,
              "Content-Type": "application/json",
            },
          }
        );

        if (verifyResponse.ok) {
          const verifyData = await verifyResponse.json();
          const verifiedStatus = verifyData?.data?.status || verifyData?.status;

          if (verifiedStatus !== "COMPLETO") {
            console.error("[WEBHOOK:VERIFY_FAILED] MisticPay API says transaction is NOT complete", {
              transactionId,
              apiStatus: verifiedStatus,
              webhookStatus: status,
            });
            return new Response(JSON.stringify({ error: "Transaction verification failed" }), {
              status: 403,
              headers: { ...corsHeaders, "Content-Type": "application/json" },
            });
          }

          console.log("[WEBHOOK:VERIFY_OK] Transaction verified via MisticPay API", { transactionId });
        } else {
          // If verification API is unavailable, log warning but still process
          // (fail-open to avoid blocking legitimate payments if API is down)
          console.warn("[WEBHOOK:VERIFY_UNAVAILABLE] Could not verify with MisticPay API, proceeding cautiously", {
            transactionId,
            httpStatus: verifyResponse.status,
          });
        }
      } catch (verifyErr) {
        console.warn("[WEBHOOK:VERIFY_ERROR] MisticPay API verification error, proceeding cautiously", {
          transactionId,
          error: verifyErr.message,
        });
      }
    } else {
      console.warn("[WEBHOOK:VERIFY_SKIP] MisticPay credentials not configured for server-side verification");
    }

    console.log("[WEBHOOK:PAYMENT_FOUND]", { id: payment.id, amount: payment.amount, created_at: payment.created_at });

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
      console.log("[WEBHOOK:VERIFIED_BADGE]", { user_id: maskPII(payment.user_id) });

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
        console.error("[WEBHOOK:VERIFIED_ERROR]", { error: verifyError.message });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:VERIFIED_OK]");

        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Perfil verificado! ✅",
          p_message: "Parabéns! Seu perfil agora possui o selo de verificado.",
          p_type: "success",
          p_action_url: "/profile",
        });
      }
    } else if (paymentType === "business_renewal") {
      const businessId = sellItemData.business_id as number;
      const businessName = sellItemData.business_name as string;

      console.log("[WEBHOOK:RENEWAL]", { businessId });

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

        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Loja renovada!",
          p_message: `Sua loja "${businessName}" foi renovada com sucesso e está visível novamente.`,
          p_type: "success",
          p_action_url: "/gerenciar-loja",
        });
      }
    } else if (paymentType === "promotion_ad") {
      const adTitle = sellItemData.title as string;
      const adImageUrl = sellItemData.image_url as string;
      const adRedirectUrl = sellItemData.redirect_url as string | null;

      console.log("[WEBHOOK:PROMOTION_AD]", { title: adTitle });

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
        console.error("[WEBHOOK:PROMOTION_AD_ERROR]", { error: adError.message });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:PROMOTION_AD_OK]", { title: adTitle });

        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Anúncio enviado para análise! 📣",
          p_message: `Seu banner "${adTitle}" foi enviado para revisão. Em breve estará no carrossel da página inicial.`,
          p_type: "success",
          p_action_url: "/",
        });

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

      console.log("[WEBHOOK:CREATE_ITEM]", { title: itemToCreate.title, price: itemToCreate.price, item_type: itemToCreate.item_type });

      const { error: insertError } = await serviceClient
        .from("sell_items")
        .insert(itemToCreate);

      if (insertError) {
        console.error("[WEBHOOK:ITEM_ERROR]", { payment_id: payment.id, error: insertError.message, code: insertError.code });
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed_error" })
          .eq("id", payment.id);
      } else {
        console.log("[WEBHOOK:ITEM_CREATED]", { payment_id: payment.id, title: itemToCreate.title });

        const { error: notifError } = await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Anúncio publicado!",
          p_message: `Seu anúncio "${sellItemData.title}" foi publicado com sucesso após confirmação do pagamento.`,
          p_type: "success",
          p_action_url: "/sell-items",
        });

        if (notifError) {
          console.error("[WEBHOOK:NOTIFICATION_ERROR]", { error: notifError.message });
        }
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
      transactionId,
      elapsed_ms: elapsed,
    });
    return new Response(JSON.stringify({ error: "Internal error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
