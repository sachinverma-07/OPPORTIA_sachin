// Supabase Edge Function: pathbridge-ai
// Securely calls an LLM API (Gemini / OpenAI-compatible) using server-side secrets ONLY.
// Never exposes API keys to the frontend. Grounded strictly in verified platform data.

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface AIRequestPayload {
  action: "chat" | "explain_eligibility" | "application_draft" | "roadmap_tips";
  prompt?: string;
  language?: "en" | "hi";
  opportunityId?: string;
  eligibilityContext?: Record<string, unknown>;
}

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
    const authHeader = req.headers.get("Authorization") ?? "";

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });

    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    const payload: AIRequestPayload = await req.json();
    const language = payload.language === "hi" ? "Hindi (simple, clear Hindi)" : "English (simple, student-friendly)";

    // Fetch grounded context from verified opportunities & student profile
    let profileContext = "Anonymous student";
    if (user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, education_level, course, current_year, location_state, skills, interests, career_goal")
        .eq("id", user.id)
        .single();
      if (profile) {
        profileContext = JSON.stringify(profile);
      }
    }

    let opportunityContext = "";
    if (payload.opportunityId) {
      const { data: opp } = await supabase
        .from("opportunities")
        .select("title, organization, category_slug, benefits, deadline, is_rolling, official_url, required_skills, required_documents, eligibility_summary, application_steps")
        .eq("id", payload.opportunityId)
        .eq("verification_status", "verified")
        .single();
      if (opp) {
        opportunityContext = JSON.stringify(opp);
      }
    } else {
      const { data: opps } = await supabase
        .from("opportunities")
        .select("title, organization, category_slug, benefits, official_url, eligibility_summary")
        .eq("verification_status", "verified")
        .eq("is_published", true)
        .limit(10);
      opportunityContext = JSON.stringify(opps ?? []);
    }

    const geminiKey = Deno.env.get("GEMINI_API_KEY");
    const openAiKey = Deno.env.get("OPENAI_API_KEY");

    const systemInstruction = `You are PathBridge AI, a supportive career and opportunity advisor for Indian students (including first-generation learners and small-town students).
STRICT GROUNDING RULES:
1. Only cite opportunities, URLs, documents, and eligibility rules present in the VERIFIED PLATFORM DATA below.
2. NEVER invent deadlines, stipend amounts, URLs, or eligibility criteria. If data is missing or rolling, say so clearly.
3. Label verified facts as [Verified Platform Data] and general study/career advice as [General Guidance].
4. Respond in ${language}. Keep answers structured, concise, and actionable.

STUDENT PROFILE: ${profileContext}
VERIFIED PLATFORM DATA: ${opportunityContext}
DETERMINISTIC ELIGIBILITY CONTEXT: ${JSON.stringify(payload.eligibilityContext ?? {})}`;

    const userMessage = payload.prompt ?? "Summarize what I should do next.";

    if (geminiKey) {
      const resp = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: systemInstruction }] },
            contents: [{ role: "user", parts: [{ text: userMessage }] }],
            generationConfig: { temperature: 0.3, maxOutputTokens: 700 },
          }),
        }
      );
      const data = await resp.json();
      const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
      if (text) {
        return new Response(JSON.stringify({ reply: text, provider: "gemini", grounded: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (openAiKey) {
      const resp = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [
            { role: "system", content: systemInstruction },
            { role: "user", content: userMessage },
          ],
          temperature: 0.3,
          max_tokens: 700,
        }),
      });
      const data = await resp.json();
      const text = data?.choices?.[0]?.message?.content;
      if (text) {
        return new Response(JSON.stringify({ reply: text, provider: "openai", grounded: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    // Deterministic grounded fallback when no external LLM key is configured on the Edge Function
    const fallbackReply =
      payload.language === "hi"
        ? `[Verified Platform Data] आपके प्रोफ़ाइल और सत्यापित अवसरों के आधार पर:\n\n• कृपया अपने आवश्यक दस्तावेज़ (12वीं की अंकतालिका, आय प्रमाण पत्र, बोनाफाइड, और रिज्यूमे) Document Centre में तैयार रखें।\n• पात्रता जांचने के लिए Eligibility Checker का उपयोग करें — PathBridge केवल सत्यापित शर्तों के आधार पर ही 'Eligible' या 'Potentially Eligible' दिखाता है।\n\n[General Guidance] सटीक AI उत्तरों के लिए Supabase Edge Function में GEMINI_API_KEY सेट करें।`
        : `[Verified Platform Data] Based on your profile and verified PathBridge listings:\n\n• Keep core documents ready in Document Centre (Class 12 Marksheet, Income Certificate, Bonafide, and Resume).\n• Use the deterministic Eligibility Checker before applying so you never waste time on mismatched criteria.\n\n[General Guidance] Note: Live LLM key (GEMINI_API_KEY or OPENAI_API_KEY) is not yet configured in Supabase Edge Function Secrets, so this response is generated by PathBridge's deterministic grounded fallback.`;

    return new Response(
      JSON.stringify({ reply: fallbackReply, provider: "deterministic-fallback", grounded: true }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
