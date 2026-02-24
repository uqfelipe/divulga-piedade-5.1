import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, svix-id, svix-timestamp, svix-signature',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const webhookSecret = Deno.env.get('CLERK_WEBHOOK_SECRET');
    if (!webhookSecret) {
      console.error('CLERK_WEBHOOK_SECRET not configured');
      return new Response(JSON.stringify({ error: 'Webhook secret not configured' }), {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Get Svix headers for verification
    const svixId = req.headers.get('svix-id');
    const svixTimestamp = req.headers.get('svix-timestamp');
    const svixSignature = req.headers.get('svix-signature');

    if (!svixId || !svixTimestamp || !svixSignature) {
      console.error('Missing Svix headers');
      return new Response(JSON.stringify({ error: 'Missing verification headers' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = await req.text();

    // Verify webhook signature manually (Svix protocol)
    const signedContent = `${svixId}.${svixTimestamp}.${body}`;
    
    // Parse the secret - remove "whsec_" prefix and decode base64
    const secretBytes = Uint8Array.from(
      atob(webhookSecret.replace('whsec_', '')),
      (c) => c.charCodeAt(0)
    );

    const key = await crypto.subtle.importKey(
      'raw',
      secretBytes,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );

    const signatureBytes = await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(signedContent)
    );

    const computedSignature = btoa(String.fromCharCode(...new Uint8Array(signatureBytes)));

    // Svix sends multiple signatures separated by space, each prefixed with "v1,"
    const expectedSignatures = svixSignature.split(' ').map((sig: string) => sig.replace('v1,', ''));
    const isValid = expectedSignatures.some((sig: string) => sig === computedSignature);

    if (!isValid) {
      console.error('Invalid webhook signature');
      return new Response(JSON.stringify({ error: 'Invalid signature' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Check timestamp tolerance (5 minutes)
    const now = Math.floor(Date.now() / 1000);
    const timestamp = parseInt(svixTimestamp, 10);
    if (Math.abs(now - timestamp) > 300) {
      console.error('Webhook timestamp too old');
      return new Response(JSON.stringify({ error: 'Timestamp too old' }), {
        status: 401,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const payload = JSON.parse(body);
    const eventType = payload.type;

    console.log(`Received Clerk webhook: ${eventType}`);

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    if (eventType === 'user.created' || eventType === 'user.updated') {
      const userData = payload.data;
      const clerkUserId = userData.id;
      const email = userData.email_addresses?.[0]?.email_address || '';
      const firstName = userData.first_name || '';
      const lastName = userData.last_name || '';
      const fullName = `${firstName} ${lastName}`.trim() || email.split('@')[0];
      const avatarUrl = userData.image_url || userData.profile_image_url || '';

      // Find the Supabase user linked to this Clerk user
      // The clerk-auth-bridge creates users with email, so find by email
      const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
      
      if (authError) {
        console.error('Error listing users:', authError);
        return new Response(JSON.stringify({ error: 'Failed to find user' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      const supabaseUser = authUsers.users.find((u: any) => u.email === email);

      if (supabaseUser) {
        console.log(`Syncing profile for user ${supabaseUser.id} (${email})`);

        if (eventType === 'user.created') {
          // Upsert profile on creation
          const { error: profileError } = await supabase
            .from('profiles')
            .upsert({
              id: supabaseUser.id,
              name: fullName,
              email: email,
              avatar_url: avatarUrl || null,
            }, { onConflict: 'id' });

          if (profileError) {
            console.error('Error upserting profile:', profileError);
          } else {
            console.log('Profile created/updated successfully');
          }
        } else if (eventType === 'user.updated') {
          // Update only non-null fields
          const updateData: Record<string, any> = {};
          if (fullName) updateData.name = fullName;
          if (avatarUrl) updateData.avatar_url = avatarUrl;

          if (Object.keys(updateData).length > 0) {
            const { error: updateError } = await supabase
              .from('profiles')
              .update(updateData)
              .eq('id', supabaseUser.id);

            if (updateError) {
              console.error('Error updating profile:', updateError);
            } else {
              console.log('Profile updated successfully');
            }
          }
        }
      } else {
        console.log(`No Supabase user found for email ${email} - will be synced on first login`);
      }
    }

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Webhook error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
