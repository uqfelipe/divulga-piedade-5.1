import { createClient } from "https://esm.sh/@supabase/supabase-js@2.95.3";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
};

const BASE_URL = "https://divulgacaratinga.com";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const today = new Date().toISOString().split("T")[0];

    // Fetch all dynamic content in parallel
    const [newsResult, businessResult, profilesResult, driversResult] =
      await Promise.all([
        supabase
          .from("news")
          .select("slug, id, updated_at")
          .eq("is_active", true)
          .order("created_at", { ascending: false })
          .limit(500),
        supabase
          .from("business_profiles_public")
          .select("slug, business_id, created_at")
          .or("oculto.is.null,oculto.eq.false")
          .limit(500),
        supabase
          .from("profiles_public")
          .select("username, id, created_at")
          .not("username", "is", null)
          .or("is_hidden.is.null,is_hidden.eq.false")
          .limit(500),
        supabase
          .from("drivers_public")
          .select("id, created_at")
          .limit(500),
      ]);

    let urls = "";

    // News articles
    if (newsResult.data) {
      for (const item of newsResult.data) {
        const slug = item.slug || item.id;
        const lastmod = item.updated_at
          ? item.updated_at.split("T")[0]
          : today;
        urls += `
  <url>
    <loc>${BASE_URL}/n/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
      }
    }

    // Business profiles
    if (businessResult.data) {
      for (const item of businessResult.data) {
        const slug = item.slug || item.business_id;
        const lastmod = item.created_at
          ? item.created_at.split("T")[0]
          : today;
        urls += `
  <url>
    <loc>${BASE_URL}/c/${slug}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`;
      }
    }

    // User profiles
    if (profilesResult.data) {
      for (const item of profilesResult.data) {
        if (!item.username) continue;
        const lastmod = item.created_at
          ? item.created_at.split("T")[0]
          : today;
        urls += `
  <url>
    <loc>${BASE_URL}/u/${item.username}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>`;
      }
    }

    // Driver profiles
    if (driversResult.data) {
      for (const item of driversResult.data) {
        const lastmod = item.created_at
          ? item.created_at.split("T")[0]
          : today;
        urls += `
  <url>
    <loc>${BASE_URL}/driver/${item.id}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>`;
      }
    }

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}
</urlset>`;

    return new Response(sitemap, { headers: corsHeaders });
  } catch (error) {
    console.error("Error generating sitemap:", error);
    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"></urlset>`,
      { headers: corsHeaders }
    );
  }
});
