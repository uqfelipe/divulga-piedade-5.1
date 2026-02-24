import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

// Cache JWKS keys
let jwksCache: any = null;
let jwksCacheTime = 0;
const JWKS_CACHE_TTL = 3600_000; // 1 hour

// Sanitize domain: remove protocol, trailing slashes, and paths like /api/v2/
const rawDomain = Deno.env.get("VITE_AUTH0_DOMAIN") || "divulgapiedade.us.auth0.com";
const AUTH0_DOMAIN = rawDomain
  .replace(/^https?:\/\//, "")
  .replace(/\/.*$/, "")
  .replace(/\/+$/, "");
const JWKS_URL = `https://${AUTH0_DOMAIN}/.well-known/jwks.json`;
console.log("JWKS URL:", JWKS_URL);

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

  // Check expiration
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

    if (!email) {
      return new Response(
        JSON.stringify({ error: "Auth0 token must contain an email claim" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 2. Create admin Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 3. Find or create user in Supabase Auth
    let supabaseUserId: string;

    // Search by email
    const { data: existingUsers, error: listError } =
      await adminClient.auth.admin.listUsers({ perPage: 1 });

    // Use a more targeted approach - get user by email
    let existingUser = null;
    
    // Try to find user by email using admin API
    const { data: usersList } = await adminClient.auth.admin.listUsers({ perPage: 1000 });
    if (usersList?.users) {
      existingUser = usersList.users.find(
        (u: any) => u.email?.toLowerCase() === email.toLowerCase()
      );
    }

    if (existingUser) {
      supabaseUserId = existingUser.id;
      
      // Update user metadata if needed
      await adminClient.auth.admin.updateUser(supabaseUserId, {
        user_metadata: {
          ...existingUser.user_metadata,
          auth0_sub: auth0Sub,
          name: name,
          avatar_url: picture,
        },
      });
    } else {
      // Create new user with random password
      const randomPassword = crypto.randomUUID() + crypto.randomUUID();
      const { data: newUser, error: createError } =
        await adminClient.auth.admin.createUser({
          email: email.toLowerCase(),
          password: randomPassword,
          email_confirm: true,
          user_metadata: {
            name,
            full_name: name,
            avatar_url: picture,
            auth0_sub: auth0Sub,
          },
        });

      if (createError || !newUser?.user) {
        console.error("Error creating user:", createError);
        return new Response(
          JSON.stringify({ error: "Failed to create Supabase user", details: createError?.message }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      supabaseUserId = newUser.user.id;
    }

    // 4. Generate a session for this user using magic link
    const { data: linkData, error: linkError } =
      await adminClient.auth.admin.generateLink({
        type: "magiclink",
        email: email.toLowerCase(),
      });

    if (linkError || !linkData) {
      console.error("Error generating link:", linkError);
      return new Response(
        JSON.stringify({ error: "Failed to generate session", details: linkError?.message }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Extract the token from the link and verify it to get a session
    const hashed_token = linkData.properties?.hashed_token;
    if (!hashed_token) {
      // Fallback: use verifyOtp with the token_hash
      return new Response(
        JSON.stringify({ error: "Could not extract token from magic link" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Use the anon client to verify the OTP and get a real session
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

    // 5. Return the session tokens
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
