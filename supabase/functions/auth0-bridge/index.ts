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

const rawDomain = Deno.env.get("VITE_AUTH0_DOMAIN") || "dev-6idwd13ynlinm63q.us.auth0.com";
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
  console.log("JWT kid:", headerJson.kid, "JWKS kids:", jwks.keys?.map((k: any) => k.kid));
  const key = jwks.keys.find((k: any) => k.kid === headerJson.kid);
  if (!key) {
    // Force refresh JWKS cache and retry
    jwksCache = null;
    const freshJwks = await getJwks();
    const freshKey = freshJwks.keys.find((k: any) => k.kid === headerJson.kid);
    if (!freshKey) {
      console.error("Signing key not found. JWT kid:", headerJson.kid, "Available kids:", freshJwks.keys?.map((k: any) => k.kid));
      throw new Error("Signing key not found");
    }
    return freshKey;
  }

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

/** Derive provider name from Auth0 sub (e.g. "google-oauth2|123" -> "google") */
function deriveProvider(auth0Sub: string): string {
  if (auth0Sub.startsWith("google-oauth2")) return "google";
  if (auth0Sub.startsWith("apple")) return "apple";
  return auth0Sub.split("|")[0] || "unknown";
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
    const emailVerified = payload.email_verified ?? false;
    const name = payload.name || payload.nickname || email?.split("@")[0] || "Usuário";
    const picture = payload.picture || null;
    const auth0Sub = payload.sub;
    const provider = deriveProvider(auth0Sub);

    let finalEmail = email;
    if (!finalEmail) {
      const sanitizedSub = auth0Sub.replace(/[^a-zA-Z0-9]/g, '_');
      finalEmail = `${sanitizedSub}@noemail.divulgacaratinga.app`;
      console.log("No email from provider, using generated:", finalEmail);
    }

    console.log("Auth0 bridge: processing login for", finalEmail, "provider:", provider);

    // 2. Create admin Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    // 3. Check if a user with this email already exists in auth.users
    const { data: existingUsers } = await adminClient.auth.admin.listUsers({
      perPage: 1,
      page: 1,
    });

    // Search by email across all users
    let existingUserId: string | null = null;
    const { data: profileMatch } = await adminClient
      .from("profiles")
      .select("id")
      .eq("email", finalEmail.toLowerCase())
      .maybeSingle();

    if (profileMatch) {
      existingUserId = profileMatch.id;
      console.log("Found existing user by email in profiles:", existingUserId);
    }

    // 4. If no existing user, try to create one
    if (!existingUserId) {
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
            sign_up_method: provider,
          },
        });

      if (createError) {
        const msg = createError.message || "";
        const isAlreadyExists = msg.includes("already been registered") || msg.includes("already exists");
        if (!isAlreadyExists) {
          console.error("Error creating user:", createError);
          return new Response(
            JSON.stringify({ error: "Failed to create Supabase user", details: msg }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        console.log("User already exists in auth, proceeding to generate session");
        // Try to find by auth listing
        const { data: listData } = await adminClient.auth.admin.listUsers({ perPage: 50, page: 1 });
        const found = listData?.users?.find(u => u.email?.toLowerCase() === finalEmail.toLowerCase());
        if (found) existingUserId = found.id;
      } else {
        existingUserId = newUser.user.id;
        console.log("Created new user:", existingUserId);
      }
    }

    // If we still don't have a user ID, search auth users directly
    if (!existingUserId) {
      const { data: listData } = await adminClient.auth.admin.listUsers({ perPage: 50, page: 1 });
      const found = listData?.users?.find(u => u.email?.toLowerCase() === finalEmail.toLowerCase());
      if (found) existingUserId = found.id;
    }

    if (!existingUserId) {
      return new Response(
        JSON.stringify({ error: "Could not find or create user" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // 5. Generate a magic link to get a session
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

    // 6. Verify OTP to get a real session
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

    const supabaseUserId = sessionData.session.user.id;
    console.log("Session created successfully for:", finalEmail, "userId:", supabaseUserId);

    // 7. Ensure profile exists and link provider
    const providerEntry = {
      provider,
      provider_user_id: auth0Sub,
      linked_at: new Date().toISOString(),
    };

    const { data: currentProfile } = await adminClient
      .from("profiles")
      .select("linked_providers, avatar_url, sign_up_method, whatsapp, city")
      .eq("id", supabaseUserId)
      .maybeSingle();

    if (!currentProfile) {
      // Profile row doesn't exist — create it
      console.log("No profile row found, inserting for:", supabaseUserId);
      await adminClient.from("profiles").insert({
        id: supabaseUserId,
        name: name,
        email: finalEmail.toLowerCase(),
        avatar_url: picture || null,
        sign_up_method: provider,
        linked_providers: [providerEntry],
      });
    } else {
      const existingProviders: any[] = Array.isArray(currentProfile.linked_providers)
        ? currentProfile.linked_providers
        : [];

      const alreadyLinked = existingProviders.some(
        (p: any) => p.provider === provider
      );

      const updates: Record<string, any> = {};

      if (!alreadyLinked) {
        updates.linked_providers = [...existingProviders, providerEntry];
      }

      // Update avatar if user has none
      if (!currentProfile.avatar_url && picture) {
        updates.avatar_url = picture;
      }

      if (Object.keys(updates).length > 0) {
        await adminClient
          .from("profiles")
          .update(updates)
          .eq("id", supabaseUserId);
        console.log("Updated profile for user:", supabaseUserId, "updates:", Object.keys(updates));
      }
    }

    // 8. Return the session tokens

    // 8. Return the session tokens
    return new Response(
      JSON.stringify({
        access_token: sessionData.session.access_token,
        refresh_token: sessionData.session.refresh_token,
        user: {
          id: sessionData.session.user.id,
          email: sessionData.session.user.email,
          name: name,
          avatar_url: picture,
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
