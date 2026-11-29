import { supabase, isSupabaseConfigured } from './supabase';
import type { EligibilityResult } from './eligibility';
import type { Opportunity } from '../types/database';

export interface AIResponse {
  reply: string;
  provider: string;
  grounded: boolean;
}

export async function askPathBridgeAI(params: {
  action: 'chat' | 'explain_eligibility' | 'application_draft' | 'roadmap_tips';
  prompt: string;
  language: 'en' | 'hi';
  opportunity?: Opportunity;
  eligibility?: EligibilityResult;
}): Promise<AIResponse> {
  if (isSupabaseConfigured) {
    try {
      const { data, error } = await supabase.functions.invoke('pathbridge-ai', {
        body: {
          action: params.action,
          prompt: params.prompt,
          language: params.language,
          opportunityId: params.opportunity?.id,
          eligibilityContext: params.eligibility,
        },
      });
      if (!error && data?.reply) {
        return data as AIResponse;
      }
    } catch {
      // Fall through to deterministic grounded local fallback
    }
  }

  return buildGroundedLocalFallback(params);
}

function buildGroundedLocalFallback(params: {
  action: string;
  prompt: string;
  language: 'en' | 'hi';
  opportunity?: Opportunity;
  eligibility?: EligibilityResult;
}): AIResponse {
  const isHi = params.language === 'hi';
  const opp = params.opportunity;
  const elig = params.eligibility;

  if (opp && elig) {
    const missingDocs = elig.missingDocuments.length > 0 ? elig.missingDocuments.join(', ') : 'None';
    const missingSkills = elig.missingSkills.length > 0 ? elig.missingSkills.join(', ') : 'None';
    const reply = isHi
      ? `[Verified Platform Data — ${opp.title}]\n• स्थिति: ${elig.state}\n• लाभ: ${opp.benefits}\n• लापता दस्तावेज़: ${missingDocs}\n• लापता कौशल: ${missingSkills}\n• आधिकारिक लिंक: ${opp.official_url}\n\n[General Guidance] आवेदन से पहले Document Centre में अपने दस्तावेज़ तैयार करें और आधिकारिक पोर्टल पर अंतिम तिथि की पुष्टि करें।`
      : `[Verified Platform Data — ${opp.title}]\n• Eligibility State: ${elig.state.replace('_', ' ').toUpperCase()} (${elig.matchScore}% match)\n• Benefits: ${opp.benefits}\n• Missing Documents: ${missingDocs}\n• Missing Skills: ${missingSkills}\n• Official Portal: ${opp.official_url}\n\n[General Guidance] Complete any uncertain profile fields or missing documents in Document Centre before submitting on the official portal.`;

    return { reply, provider: 'deterministic-grounded', grounded: true };
  }

  const reply = isHi
    ? `[Verified Platform Data]\nPathBridge केवल सत्यापित अवसरों, आपकी प्रोफ़ाइल और Document Centre के आधार पर मार्गदर्शन देता है।\n\n• पात्रता जांचने के लिए किसी भी अवसर का विवरण खोलें।\n• कौशल की कमी पूरी करने के लिए 'Skill Roadmap' टैब का उपयोग करें।\n\n[General Guidance] आप अपना प्रश्न किसी विशिष्ट छात्रवृत्ति या इंटर्नशिप के नाम के साथ पूछ सकते हैं।`
    : `[Verified Platform Data]\nPathBridge grounds every recommendation in verified opportunity records and deterministic eligibility rules.\n\n• Open any opportunity to see exact Met / Missing / Uncertain conditions.\n• Visit Document Centre to raise your Apply-Confidence Score.\n• Use Opportunity Gap Detector to convert missing skills into a 30-day plan.\n\n[General Guidance] Tip: Deploy the \`pathbridge-ai\` Supabase Edge Function with \`GEMINI_API_KEY\` or \`OPENAI_API_KEY\` for conversational LLM responses.`;

  return { reply, provider: 'deterministic-grounded', grounded: true };
}
