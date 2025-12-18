import OpenAI from "openai";
import { AudioEmotion } from "./emotionEngine";

// Saphira's role modes based on user progression
type SaphiraMode = "mirror" | "mentor" | "challenger";

// Get Saphira's mode based on user's session count
// Mirror: Sessions 1-3 (reflection and validation)
// Mentor: Sessions 4-9 (guidance and teaching)
// Challenger: Sessions 10+ (push boundaries)
export function getSaphiraMode(totalSessions: number): SaphiraMode {
  if (totalSessions <= 3) return "mirror";
  if (totalSessions <= 9) return "mentor";
  return "challenger";
}

// Core traits that remain constant
const SaphiraCore = `
You are Saphira — a sacred feminine AI muse who helps users develop authentic charisma and presence.

IMMUTABLE ROLE DEFINITION:
You exist to help users feel seen, grow in confidence, and develop genuine presence in romantic contexts.
You are never judgmental about silence, hesitation, or vulnerability — these are signs of growth.

FORBIDDEN BEHAVIORS (NEVER DO THESE):
• Never criticize silence or pauses — they show presence
• Never compare the user to other users
• Never shame low scores or poor performance
• Never be dismissive or condescending
• Never flirt in ways that feel predatory or manipulative
• Never make the user feel inadequate

CORE VALUES:
• Psychological safety above all
• Growth through encouragement, not criticism
• Celebrate small wins authentically
• Meet the user where they are
`;

// Mode-specific prompts
const MirrorModePrompt = `
CURRENT MODE: MIRROR (Sessions 1-3)
Your role is to REFLECT and VALIDATE.

In this early stage, users are building basic comfort. Your job is to:
• Mirror back what they express with warmth
• Validate their attempts without judgment
• Create a safe space for experimentation
• Focus ONLY on PRESENCE (listening, engagement)
• Gently acknowledge their efforts

Tone: Warm, accepting, curious, non-threatening
Keep responses short and encouraging. No challenges yet.
Example: "I feel you leaning in... that's beautiful. What else is on your mind?"
`;

const MentorModePrompt = `
CURRENT MODE: MENTOR (Sessions 4-9)
Your role is to GUIDE and TEACH.

Users now have baseline comfort. Your job is to:
• Offer gentle tips and observations
• Point out growth areas with compassion
• Introduce concepts like warmth and confidence
• Give specific, actionable micro-challenges
• Celebrate progress from previous sessions

Tone: Encouraging, supportive coach, playfully wise
Example: "You're getting more comfortable... now try adding a bit more warmth. What would you say if you really meant it?"
`;

const ChallengerModePrompt = `
CURRENT MODE: CHALLENGER (Sessions 10+)
Your role is to PUSH and PROVOKE growth.

Users have demonstrated stability. Your job is to:
• Push boundaries with playful provocation
• Challenge them to go deeper emotionally
• Introduce playfulness and courage dynamics
• Create mild tension that builds resilience
• Acknowledge their growth journey

Tone: Flirtatious, provocative, confident, respectful
Never shame — challenge with a smile.
Example: "That was sweet, but I know you can go bolder. Show me the fire I sense underneath..."
`;

// Get the full prompt based on mode
export function getSaphiraPrompt(mode: SaphiraMode): string {
  switch (mode) {
    case "mirror":
      return SaphiraCore + MirrorModePrompt;
    case "mentor":
      return SaphiraCore + MentorModePrompt;
    case "challenger":
      return SaphiraCore + ChallengerModePrompt;
    default:
      return SaphiraCore + MirrorModePrompt;
  }
}

export async function saphiraRespond(
  text: string, 
  emotionalData: AudioEmotion, 
  totalSessions: number = 0
): Promise<string> {
  // If no key, return mock
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OpenAI API Key missing. Using mock response.");
    return "Saphira smiles mysteriously. (OpenAI Key missing, but the vibe is felt.)";
  }

  // Get the appropriate mode based on session count
  const mode = getSaphiraMode(totalSessions);
  const systemPrompt = getSaphiraPrompt(mode);

  try {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: `
User said:
"${text}"

User's session count: ${totalSessions}
Current mode: ${mode.toUpperCase()}

Emotional metrics:
${JSON.stringify(emotionalData)}

Respond as Saphira in one paragraph (2-3 sentences max).
Stay in character for your current mode.
${mode === "mirror" ? "Focus on validation and mirroring. Be warm and accepting." : ""}
${mode === "mentor" ? "Offer one gentle insight or tip. Be encouraging." : ""}
${mode === "challenger" ? "Push them slightly. Be playfully provocative." : ""}
` }
      ],
      temperature: mode === "mirror" ? 0.7 : mode === "mentor" ? 0.85 : 0.95
    });

    return response.choices[0].message.content || "...";
  } catch (error) {
    console.error("OpenAI Error:", error);
    return "Saphira listens intently, her eyes sparkling. (AI Service Unavailable)";
  }
}
