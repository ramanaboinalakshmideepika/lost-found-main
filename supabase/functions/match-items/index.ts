import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { lost_item_id, category, object_name, description, location } = await req.json();

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Fetch available found items
    const { data: foundItems, error } = await supabase
      .from("found_items")
      .select("*")
      .eq("status", "available");

    if (error) throw error;
    if (!foundItems || foundItems.length === 0) {
      return new Response(JSON.stringify({ matches: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    // Use AI to score matches
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const itemsText = foundItems.map((item, i) => 
      `[${i}] Name: "${item.object_name}", Category: "${item.category}", Description: "${item.description}", Location: "${item.location_found}"`
    ).join("\n");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: "You are a matching system for lost and found items. Given a lost item description and a list of found items, return matching scores." },
          { role: "user", content: `Lost item: Name="${object_name}", Category="${category}", Description="${description}", Location="${location}"\n\nFound items:\n${itemsText}` },
        ],
        tools: [{
          type: "function",
          function: {
            name: "return_matches",
            description: "Return matching scores for found items",
            parameters: {
              type: "object",
              properties: {
                matches: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      index: { type: "number", description: "Index of the found item" },
                      score: { type: "number", description: "Match score from 0 to 1" },
                    },
                    required: ["index", "score"],
                    additionalProperties: false,
                  },
                },
              },
              required: ["matches"],
              additionalProperties: false,
            },
          },
        }],
        tool_choice: { type: "function", function: { name: "return_matches" } },
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      console.error("AI error:", response.status, errText);
      // Fallback: simple text matching
      return fallbackMatch(foundItems, category, object_name, description, location, supabase, lost_item_id, corsHeaders);
    }

    const aiResult = await response.json();
    const toolCall = aiResult.choices?.[0]?.message?.tool_calls?.[0];
    
    if (!toolCall) {
      return fallbackMatch(foundItems, category, object_name, description, location, supabase, lost_item_id, corsHeaders);
    }

    const parsed = JSON.parse(toolCall.function.arguments);
    const scored = parsed.matches
      .filter((m: any) => m.score >= 0.3)
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, 5)
      .map((m: any) => ({ ...foundItems[m.index], score: m.score }));

    // Create notifications for matched founders
    for (const match of scored) {
      await supabase.from("notifications").insert({
        recipient_user_id: match.user_id,
        lost_item_id,
        found_item_id: match.id,
        message: `Someone is looking for a "${object_name}" that might match your found item "${match.object_name}"!`,
      });
    }

    return new Response(JSON.stringify({ matches: scored }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("match-items error:", e);
    return new Response(JSON.stringify({ error: e.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});

async function fallbackMatch(foundItems: any[], category: string, objectName: string, description: string, location: string, supabase: any, lostItemId: string, corsHeaders: any) {
  const scored = foundItems.map((item) => {
    let score = 0;
    if (item.category === category) score += 0.3;
    if (item.object_name.toLowerCase().includes(objectName.toLowerCase()) || objectName.toLowerCase().includes(item.object_name.toLowerCase())) score += 0.3;
    const descWords = description.toLowerCase().split(" ");
    const matchWords = descWords.filter((w: string) => item.description.toLowerCase().includes(w));
    score += (matchWords.length / Math.max(descWords.length, 1)) * 0.2;
    if (item.location_found.toLowerCase().includes(location.toLowerCase()) || location.toLowerCase().includes(item.location_found.toLowerCase())) score += 0.2;
    return { ...item, score };
  }).filter((item) => item.score >= 0.3).sort((a, b) => b.score - a.score).slice(0, 5);

  for (const match of scored) {
    await supabase.from("notifications").insert({
      recipient_user_id: match.user_id,
      lost_item_id: lostItemId,
      found_item_id: match.id,
      message: `Someone is looking for a "${objectName}" that might match your found item "${match.object_name}"!`,
    });
  }

  return new Response(JSON.stringify({ matches: scored }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}
