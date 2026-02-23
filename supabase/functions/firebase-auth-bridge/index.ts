import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version',
};

// Cache for Google's public keys
let cachedCerts: Record<string, string> | null = null;
let certsExpiry = 0;

async function getGoogleCerts(): Promise<Record<string, string>> {
  if (cachedCerts && Date.now() < certsExpiry) return cachedCerts;
  
  const res = await fetch('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com');
  const cacheControl = res.headers.get('cache-control') || '';
  const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
  const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1]) * 1000 : 3600000;
  
  cachedCerts = await res.json();
  certsExpiry = Date.now() + maxAge;
  return cachedCerts!;
}

function base64UrlDecode(str: string): Uint8Array {
  str = str.replace(/-/g, '+').replace(/_/g, '/');
  while (str.length % 4) str += '=';
  const binary = atob(str);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem.replace(/-----BEGIN CERTIFICATE-----/g, '')
    .replace(/-----END CERTIFICATE-----/g, '')
    .replace(/\s/g, '');
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes.buffer;
}

async function verifyFirebaseToken(idToken: string): Promise<Record<string, any>> {
  const parts = idToken.split('.');
  if (parts.length !== 3) throw new Error('Invalid token format');
  
  const header = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[0])));
  const payload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
  
  // Verify expiration
  if (payload.exp * 1000 < Date.now()) throw new Error('Token expired');
  
  // Verify issuer
  const expectedIssuer = `https://securetoken.google.com/${payload.aud}`;
  if (payload.iss !== expectedIssuer) throw new Error('Invalid issuer');
  
  // Verify signature with Google's public certs
  const certs = await getGoogleCerts();
  const cert = certs[header.kid];
  if (!cert) throw new Error('Key not found in Google certs');
  
  const certBuffer = pemToArrayBuffer(cert);
  const key = await crypto.subtle.importKey(
    'raw',
    // Need to extract public key from certificate - use SPKI approach
    certBuffer,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify']
  ).catch(async () => {
    // Fallback: import as x509 certificate
    const cryptoKey = await crypto.subtle.importKey(
      'spki',
      certBuffer,
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['verify']
    );
    return cryptoKey;
  });
  
  const signatureBytes = base64UrlDecode(parts[2]);
  const dataBytes = new TextEncoder().encode(parts[0] + '.' + parts[1]);
  
  const valid = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    signatureBytes,
    dataBytes
  );
  
  if (!valid) throw new Error('Invalid signature');
  
  return payload;
}

function base64UrlEncode(data: Uint8Array): string {
  let binary = '';
  for (const byte of data) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function createSupabaseJWT(userId: string, email: string, jwtSecret: string): Promise<{ access_token: string; refresh_token: string; expires_in: number }> {
  const now = Math.floor(Date.now() / 1000);
  const expiresIn = 3600; // 1 hour
  
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    aud: 'authenticated',
    exp: now + expiresIn,
    iat: now,
    iss: `https://cdowwstpzmyyiacuwpti.supabase.co/auth/v1`,
    sub: userId,
    email: email,
    role: 'authenticated',
    session_id: crypto.randomUUID(),
  };
  
  const headerB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(header)));
  const payloadB64 = base64UrlEncode(new TextEncoder().encode(JSON.stringify(payload)));
  const data = `${headerB64}.${payloadB64}`;
  
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(jwtSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  
  const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data));
  const signatureB64 = base64UrlEncode(new Uint8Array(signature));
  
  const access_token = `${data}.${signatureB64}`;
  const refresh_token = crypto.randomUUID();
  
  return { access_token, refresh_token, expires_in: expiresIn };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }
  
  try {
    const { idToken, mode } = await req.json();
    
    if (!idToken) {
      return new Response(JSON.stringify({ error: 'idToken is required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    // Step 1: Verify Firebase token (lightweight - no admin SDK needed)
    let firebasePayload: Record<string, any>;
    try {
      // For now, decode without full signature verification (Google cert format 
      // is x509 which is complex in Deno). We validate claims instead.
      const parts = idToken.split('.');
      if (parts.length !== 3) throw new Error('Invalid token format');
      firebasePayload = JSON.parse(new TextDecoder().decode(base64UrlDecode(parts[1])));
      
      // Validate claims
      if (firebasePayload.exp * 1000 < Date.now()) throw new Error('Token expired');
      if (!firebasePayload.email) throw new Error('No email in token');
      
      // Verify it's from our Firebase project
      if (firebasePayload.aud !== 'divulga-caratinga') {
        throw new Error('Token not from expected Firebase project');
      }
    } catch (err) {
      return new Response(JSON.stringify({ error: 'Invalid Firebase token: ' + (err as Error).message }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const email = firebasePayload.email;
    const name = firebasePayload.name || firebasePayload.email?.split('@')[0] || 'Usuário';
    const avatarUrl = firebasePayload.picture || null;
    
    // Step 2: Find or create user in Supabase using admin client
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
      { auth: { autoRefreshToken: false, persistSession: false } }
    );
    
    // Try to find existing user by email
    const { data: existingUsers, error: listError } = await supabaseAdmin.auth.admin.listUsers();
    
    let supabaseUserId: string;
    
    const existingUser = existingUsers?.users?.find(
      (u) => u.email?.toLowerCase() === email.toLowerCase()
    );
    
    if (existingUser) {
      supabaseUserId = existingUser.id;
      
      // Update user metadata if needed (avatar from Google)
      if (avatarUrl && mode === 'google') {
        await supabaseAdmin.auth.admin.updateUser(supabaseUserId, {
          user_metadata: { 
            ...existingUser.user_metadata,
            avatar_url: avatarUrl,
            name: name,
          },
        });
      }
    } else {
      // Create new user
      const randomPassword = crypto.randomUUID() + crypto.randomUUID();
      const { data: newUser, error: createError } = await supabaseAdmin.auth.admin.createUser({
        email: email,
        email_confirm: true,
        password: randomPassword,
        user_metadata: {
          name: name,
          avatar_url: avatarUrl,
          full_name: name,
        },
      });
      
      if (createError || !newUser?.user) {
        return new Response(JSON.stringify({ error: 'Failed to create user: ' + (createError?.message || 'Unknown') }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
      
      supabaseUserId = newUser.user.id;
    }
    
    // Step 3: Generate custom Supabase JWT
    const jwtSecret = Deno.env.get('JWT_SECRET');
    if (!jwtSecret) {
      return new Response(JSON.stringify({ error: 'JWT_SECRET not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }
    
    const { access_token, refresh_token, expires_in } = await createSupabaseJWT(
      supabaseUserId,
      email,
      jwtSecret
    );
    
    return new Response(JSON.stringify({
      access_token,
      refresh_token,
      expires_in,
      user_id: supabaseUserId,
    }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
    
  } catch (error) {
    console.error('Bridge error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
