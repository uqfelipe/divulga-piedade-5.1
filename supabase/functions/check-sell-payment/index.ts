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
    const misticPayCI = Deno.env.get("MISTICPAY_CLIENT_ID")!;
    const misticPayCS = Deno.env.get("MISTICPAY_CLIENT_SECRET")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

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
    } = await supabaseClient.auth.getUser();

    if (!user) {
      return new Response(JSON.stringify({ error: "Não autorizado" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const { paymentId } = body;

    if (!paymentId) {
      return new Response(JSON.stringify({ error: "paymentId obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Check payment in our DB
    const { data: payment } = await supabaseClient
      .from("sell_item_payments")
      .select("*")
      .eq("id", paymentId)
      .eq("user_id", user.id)
      .single();

    if (!payment) {
      return new Response(JSON.stringify({ error: "Pagamento não encontrado" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // If already completed, return immediately
    if (payment.status === "completed") {
      return new Response(
        JSON.stringify({ status: "completed" }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    // Check with MisticPay API
    if (payment.transaction_id) {
      const checkResponse = await fetch(
        "https://api.misticpay.com/api/transactions/check",
        {
          method: "POST",
          headers: {
            ci: misticPayCI,
            cs: misticPayCS,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            transactionId: payment.transaction_id,
          }),
        }
      );

      const checkData = await checkResponse.json();

      if (
        checkData.transaction?.transactionState === "COMPLETO" &&
        payment.status === "pending"
      ) {
        // Payment confirmed! Create the sell item
        const serviceClient = createClient(supabaseUrl, supabaseServiceKey);
        
        await serviceClient
          .from("sell_item_payments")
          .update({ status: "completed", paid_at: new Date().toISOString() })
          .eq("id", payment.id);

        const sellItemData = payment.sell_item_data as Record<string, unknown>;

        await serviceClient.from("sell_items").insert({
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

        await serviceClient.rpc("create_notification", {
          p_user_id: payment.user_id,
          p_title: "Anúncio publicado!",
          p_message: `Seu anúncio "${sellItemData.title}" foi publicado com sucesso.`,
          p_type: "success",
          p_action_url: "/sell-items",
        });

        return new Response(
          JSON.stringify({ status: "completed" }),
          {
            status: 200,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          }
        );
      }

      return new Response(
        JSON.stringify({
          status: payment.status,
          misticPayStatus: checkData.transaction?.transactionState || "UNKNOWN",
        }),
        {
          status: 200,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    return new Response(
      JSON.stringify({ status: payment.status }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
