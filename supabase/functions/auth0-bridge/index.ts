import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Cache JWKS keys
let jwksCache: any = null;
let jwksCacheTime = 0;
const JWKS_CACHE_TTL = 3600_000;

const rawDomain = Deno.env.get("VITE_AUTH0_DOMAIN") || "divulgapiedade.us.auth0.com";
const AUTH0_DOMAIN = rawDomain
  .replace(/^https?:\/\//, "")
  .replace(/\/.*$/, "")
  .replace(/\/+$/, "");
const JWKS_URL = `https://${AUTH0_DOMAIN}/.well-known/jwks.json`;

async function getJwks() {
  if (jwksCache && Date.now() - jwksCacheTime < JWKS_CACHE_TTL) {
    return jwksCache;
  }
  const res = await fetch(JWKS_URL);
  if (!res.ok) throw new Error("Failed to fetch JWKS");
  jwksCache = await res.json();
  jwksCacheTime = Date.now();
  return jwksCache;
}

function base64UrlToArrayBuffer(base64url: string): ArrayBuffer {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  const pad = base64.length % 4;
  const padded = pad ? base64 + "=".repeat(4 - pad) : base64;
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function verifyAuth0Token(token: string): Promise<any> {
  const parts = token.split(".");
  if (parts.length !== 3) throw new Error("Invalid JWT format");

  const headerJson = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(parts[0].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
    )
  );

  const jwks = await getJwks();
  const key = jwks.keys.find((k: any) => k.kid === headerJson.kid);
  if (!key) throw new Error("Signing key not found");

  const cryptoKey = await crypto.subtle.importKey(
    "jwk",
    { kty: key.kty, n: key.n, e: key.e },
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["verify"]
  );

  const signatureBuffer = base64UrlToArrayBuffer(parts[2]);
  const dataBuffer = new TextEncoder().encode(`${parts[0]}.${parts[1]}`);

  const valid = await crypto.subtle.verify(
    "RSASSA-PKCS1-v1_5",
    cryptoKey,
    signatureBuffer,
    dataBuffer
  );

  if (!valid) throw new Error("Invalid JWT signature");

  const payload = JSON.parse(
    new TextDecoder().decode(
      Uint8Array.from(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0))
    )
  );

  if (payload.exp && payload.exp < Date.now() / 1000) {
    throw new Error("Token expired");
  }

  return payload;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { auth0Token } = await req.json();
    if (!auth0Token) {
      return new Response(
        JSON.stringify({ error: "auth0Token is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 1. Validate Auth0 JWT
    const payload = await verifyAuth0Token(auth0Token);
    const email = payload.email;
    const name = payload.name || payload.nickname || email?.split("@")[0] || "Usuário";
    const picture = payload.picture || null;
    const auth0Sub = payload.sub;

    let finalEmail = email;
    if (!finalEmail) {
      const sanitizedSub = auth0Sub.replace(/[^a-zA-Z0-9]/g, '_');
      finalEmail = `${sanitizedSub}@noemail.divulgapiedade.app`;
      console.log("No email from provider, using generated:", finalEmail);
    }

    console.log("Auth0 bridge: processing login for", finalEmail);

    // 2. Create admin Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 3. Check if user already exists in profiles table (efficient lookup)
    const { data: existingProfile } = await adminClient
      .from("profiles")
      .select("id, email")
      .eq("email", finalEmail.toLowerCase())
      .maybeSingle();

    let supabaseUserId: string;

    if (existingProfile) {
      // User already exists, use their ID directly
      supabaseUserId = existingProfile.id;
      console.log("Found existing user:", supabaseUserId);
    } else {
      // User doesn't exist, create in Supabase Auth
      console.log("Creating new user for:", finalEmail);
      const randomPassword = crypto.randomUUID() + crypto.randomUUID();
      const { data: newUser, error: createError } =
        await adminClient.auth.admin.createUser({
          email: finalEmail.toLowerCase(),
          password: randomPassword,
          email_confirm: true,
          user_metadata: {
            name,
            full_name: name,
            avatar_url: picture,
            auth0_sub: auth0Sub,
          },
        });

      if (createError) {
        // Handle race condition: user might have been created by another request
        if (createError.message?.includes("already been registered") || 
            createError.message?.includes("already exists")) {
          console.log("User already exists (race condition), looking up...");
          const { data: raceProfile } = await adminClient
            .from("profiles")
            .select("id")
            .eq("email", finalEmail.toLowerCase())
            .maybeSingle();
          
          if (raceProfile) {
            supabaseUserId = raceProfile.id;
          } else {
            return new Response(
              JSON.stringify({ error: "User exists but profile not found" }),
              { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
            );
          }
        } else {
          console.error("Error creating user:", createError);
          return new Response(
            JSON.stringify({ error: "Failed to create Supabase user", details: createError.message }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
      } else {
        supabaseUserId = newUser.user.id;
        console.log("Created new user:", supabaseUserId);
      }
    }

    // 4. Generate a session via magic link + OTP verification
    const { data: linkData, error: linkError } =
      await adminClient.auth.admin.generateLink({
        type: "magiclink",
        email: finalEmail.toLowerCase(),
      });

    if (linkError || !linkData) {
      console.error("Error generating link:", linkError);
      return new Response(
        JSON.stringify({ error: "Failed to generate session", details: linkError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const hashed_token = linkData.properties?.hashed_token;
    if (!hashed_token) {
      return new Response(
        JSON.stringify({ error: "Could not extract token from magic link" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 5. Verify OTP to get a real session
    const anonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const anonClient = createClient(supabaseUrl, anonKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: sessionData, error: verifyError } =
      await anonClient.auth.verifyOtp({
        token_hash: hashed_token,
        type: "magiclink",
      });

    if (verifyError || !sessionData?.session) {
      console.error("Error verifying OTP:", verifyError);
      return new Response(
        JSON.stringify({ error: "Failed to create session", details: verifyError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    console.log("Session created successfully for:", finalEmail);

    // 6. Update avatar if user has no avatar and Auth0 provides one
    if (picture) {
      const { data: profileData } = await adminClient
        .from("profiles")
        .select("avatar_url")
        .eq("id", supabaseUserId)
        .maybeSingle();

      if (profileData && !profileData.avatar_url) {
        await adminClient
          .from("profiles")
          .update({ avatar_url: picture })
          .eq("id", supabaseUserId);
        console.log("Updated avatar for user:", supabaseUserId);
      }
    }

    // 7. Return the session tokens
    return new Response(
      JSON.stringify({
        access_token: sessionData.session.access_token,
        refresh_token: sessionData.session.refresh_token,
        user: {
          id: sessionData.session.user.id,
          email: sessionData.session.user.email,
        },
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("auth0-bridge error:", err);
    return new Response(
      JSON.stringify({ error: err.message || "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
