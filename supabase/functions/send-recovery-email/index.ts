import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SMTPClient } from "https://deno.land/x/denomailer@1.6.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Decode password from format: XXXX|password|XXXXX
function decodePassword(encoded: string): string {
  const parts = encoded.split("|");
  if (parts.length === 3) {
    return parts[1];
  }
  return encoded;
}

// Generic success message to prevent email enumeration
const GENERIC_SUCCESS_MESSAGE = "Se este email estiver cadastrado, você receberá as instruções de recuperação em breve.";

serve(async (req) => {
  // Handle CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { email } = await req.json();

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Email é obrigatório" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email) || email.length > 255) {
      return new Response(
        JSON.stringify({ error: "Formato de email inválido" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Processing recovery request");

    // Create Supabase client with service role for admin access
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    // Fetch recovery data
    const { data: recoveryData, error: fetchError } = await supabaseAdmin
      .from("account_recovery")
      .select("name, email, encoded_password")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (fetchError) {
      console.error("Erro ao buscar dados:", fetchError);
      // Return generic message even on database error to prevent information leakage
      return new Response(
        JSON.stringify({ success: true, message: GENERIC_SUCCESS_MESSAGE }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // SECURITY: Always return the same response regardless of whether email exists
    // This prevents attackers from enumerating valid email addresses
    if (!recoveryData) {
      console.log("No recovery data found - returning generic message");
      // Return same success response to prevent email enumeration
      return new Response(
        JSON.stringify({ success: true, message: GENERIC_SUCCESS_MESSAGE }),
        { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Decode password
    const decodedPassword = decodePassword(recoveryData.encoded_password);

    console.log("Configurando cliente SMTP...");

    // SMTP Configuration
    const smtpClient = new SMTPClient({
      connection: {
        hostname: Deno.env.get("SMTP_HOST") ?? "mail.vtrini.site",
        port: parseInt(Deno.env.get("SMTP_PORT") ?? "465"),
        tls: true,
        auth: {
          username: Deno.env.get("SMTP_USER") ?? "",
          password: Deno.env.get("SMTP_PASSWORD") ?? "",
        },
      },
    });

    // Email HTML template (minified to avoid quoted-printable encoding issues like =20)
    const emailHtml = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1.0"><title>Recuperação de Senha - Divulga Piedade</title></head><body style="margin:0;padding:0;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;background-color:#f4f4f4;"><table role="presentation" style="width:100%;border-collapse:collapse;"><tr><td align="center" style="padding:40px 0;"><table role="presentation" style="width:600px;max-width:100%;border-collapse:collapse;background-color:#ffffff;border-radius:12px;box-shadow:0 4px 20px rgba(0,0,0,0.1);"><tr><td style="background:linear-gradient(135deg,#8B5CF6 0%,#6366F1 100%);padding:30px 40px;border-radius:12px 12px 0 0;"><h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold;">📱 Divulga Piedade</h1></td></tr><tr><td style="padding:40px;"><h2 style="margin:0 0 20px 0;color:#1f2937;font-size:22px;">Olá, ${recoveryData.name}! 👋</h2><p style="margin:0 0 25px 0;color:#4b5563;font-size:16px;line-height:1.6;">Você solicitou a recuperação da sua conta no <strong>Divulga Piedade</strong>. Aqui estão seus dados de acesso:</p><div style="background-color:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:25px;margin-bottom:25px;"><table style="width:100%;border-collapse:collapse;"><tr><td style="padding:8px 0;color:#6b7280;font-size:14px;width:80px;"><strong>Email:</strong></td><td style="padding:8px 0;color:#1f2937;font-size:16px;">${recoveryData.email}</td></tr><tr><td style="padding:8px 0;color:#6b7280;font-size:14px;"><strong>Senha:</strong></td><td style="padding:8px 0;"><span style="background-color:#fef3c7;color:#92400e;padding:4px 12px;border-radius:4px;font-family:monospace;font-size:16px;font-weight:bold;">${decodedPassword}</span></td></tr></table></div><table role="presentation" style="width:100%;"><tr><td align="center"><a href="https://divulgapiedade.com/login" style="display:inline-block;background:linear-gradient(135deg,#8B5CF6 0%,#6366F1 100%);color:#ffffff;text-decoration:none;padding:14px 40px;border-radius:8px;font-size:16px;font-weight:bold;">Acessar Minha Conta</a></td></tr></table><p style="margin:30px 0 0 0;color:#9ca3af;font-size:13px;line-height:1.5;">⚠️ <strong>Dica de segurança:</strong> Recomendamos que você altere sua senha após fazer login.</p></td></tr><tr><td style="background-color:#f8fafc;padding:25px 40px;border-radius:0 0 12px 12px;border-top:1px solid #e2e8f0;"><p style="margin:0;color:#6b7280;font-size:13px;text-align:center;">Este email foi enviado automaticamente pelo sistema Divulga Piedade.<br>Se você não solicitou esta recuperação, ignore este email.</p></td></tr></table></td></tr></table></body></html>`;

    console.log("Enviando email...");

    // Send email
    await smtpClient.send({
      from: Deno.env.get("SMTP_USER") ?? "suporte@vtrini.site",
      to: recoveryData.email,
      subject: "🔐 Recuperação de Senha - Divulga Piedade",
      content: `Olá ${recoveryData.name},\n\nVocê solicitou a recuperação da sua conta.\n\nEmail: ${recoveryData.email}\nSenha: ${decodedPassword}\n\nAcesse: https://divulgapiedade.com/login`,
      html: emailHtml,
    });

    await smtpClient.close();

    console.log("Email enviado com sucesso!");

    // Return same generic message for security
    return new Response(
      JSON.stringify({ success: true, message: GENERIC_SUCCESS_MESSAGE }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : "Erro desconhecido";
    console.error("Erro na função send-recovery-email:", error);
    // Return generic message even on error to prevent information leakage
    return new Response(
      JSON.stringify({ success: true, message: GENERIC_SUCCESS_MESSAGE }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
