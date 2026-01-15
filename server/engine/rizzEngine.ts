interface ScoreResult {
  confidence: number;
  warmth: number;
  playfulness: number;
  courage: number;
  presence: number;
  score: number;
}

/**
 * Analyzes conversation text for speed dating connection skills.
 * Scores based on qualities that make for great first-date conversations:
 * - Confidence: Self-assured, clear communication
 * - Warmth: Friendly, kind, emotionally available
 * - Playfulness: Fun, lighthearted, good sense of humor
 * - Courage: Willingness to be vulnerable and authentic
 * - Presence: Active listening, engaged, in-the-moment
 */
export function analyzeUtterance(text: string): ScoreResult {
  const t = text.toLowerCase();
  const words = t.split(/\s+/).length;

  let confidence = 10;
  let warmth = 10;
  let playfulness = 10;
  let courage = 10;
  let presence = 10;

  // Confidence indicators - clear, direct communication
  if (t.includes("i think") || t.includes("in my opinion")) confidence += 4;
  if (t.includes("i know") || t.includes("i believe")) confidence += 5;
  if (t.includes("let me tell you") || t.includes("here's what")) confidence += 6;
  if (t.includes("honestly") || t.includes("truth is") || t.includes("actually")) confidence += 4;
  if (t.includes("i'm") || t.includes("i am")) confidence += 2;

  // Warmth indicators - kindness, connection, interest in others
  if (t.includes("thank you") || t.includes("thanks")) warmth += 5;
  if (t.includes("that's sweet") || t.includes("that's kind") || t.includes("so nice")) warmth += 6;
  if (t.includes("i appreciate") || t.includes("love that")) warmth += 5;
  if (t.includes("tell me more") || t.includes("what about you")) warmth += 7;
  if (t.includes("sounds like") || t.includes("i can imagine")) warmth += 4;
  if (t.includes("beautiful") || t.includes("wonderful") || t.includes("amazing")) warmth += 4;

  // Playfulness indicators - humor, flirtation, fun energy
  if (t.includes("haha") || t.includes("lol") || t.includes("funny")) playfulness += 6;
  if (t.includes("maybe") || t.includes("what if") || t.includes("imagine")) playfulness += 5;
  if (t.includes("tease") || t.includes("flirt") || t.includes("charming")) playfulness += 6;
  if (t.includes("adventure") || t.includes("fun") || t.includes("exciting")) playfulness += 5;
  if (t.includes("?") && t.includes("!")) playfulness += 3; // Enthusiastic questions

  // Courage indicators - vulnerability, authenticity, bold moves
  if (t.includes("i want") || t.includes("i'd love to")) courage += 5;
  if (t.includes("to be honest") || t.includes("honestly speaking")) courage += 6;
  if (t.includes("i feel") || t.includes("makes me feel")) courage += 7;
  if (t.includes("i've never") || t.includes("first time")) courage += 5;
  if (t.includes("nervous") || t.includes("excited")) courage += 4;
  if (t.includes("attracted") || t.includes("connection")) courage += 6;

  // Presence indicators - active listening, engagement
  if (t.includes("i hear you") || t.includes("i understand")) presence += 7;
  if (t.includes("that reminds me") || t.includes("speaking of")) presence += 5;
  if (t.includes("you mentioned") || t.includes("earlier you said")) presence += 8;
  if (t.includes("right now") || t.includes("in this moment")) presence += 6;
  if (t.includes("yes") || t.includes("exactly") || t.includes("totally")) presence += 3;
  
  // Longer, more engaged responses show presence
  if (words > 20) presence += 3;
  if (words > 40) presence += 3;
  if (words > 60) presence += 2;

  // Questions show interest and engagement (boosts warmth and presence)
  const questionCount = (t.match(/\?/g) || []).length;
  if (questionCount > 0) {
    warmth += Math.min(questionCount * 2, 6);
    presence += Math.min(questionCount * 2, 6);
  }

  // Normalize each trait to max 20
  const result = {
    confidence: Math.min(confidence, 20),
    warmth: Math.min(warmth, 20),
    playfulness: Math.min(playfulness, 20),
    courage: Math.min(courage, 20),
    presence: Math.min(presence, 20),
  };

  return {
    ...result,
    score: result.confidence + result.warmth + result.playfulness + result.courage + result.presence
  };
}

/**
 * Get speed date feedback based on score
 */
export function getSpeedDateFeedback(overallScore: number): { feedback: string; vibe: string } {
  if (overallScore >= 90) {
    return {
      feedback: "Incredible connection! You brought warmth, playfulness, and genuine presence. Any date would be lucky to match with you!",
      vibe: "Magnetic"
    };
  } else if (overallScore >= 80) {
    return {
      feedback: "Great energy! Your confidence shines through and you know how to keep things fun and engaging.",
      vibe: "Charming"
    };
  } else if (overallScore >= 70) {
    return {
      feedback: "Nice work! You're building real connection skills. Keep practicing vulnerability and playfulness.",
      vibe: "Promising"
    };
  } else if (overallScore >= 60) {
    return {
      feedback: "Good start! Try asking more questions and sharing what makes you unique. Dates love curiosity!",
      vibe: "Growing"
    };
  } else {
    return {
      feedback: "Every practice counts! Focus on being present, showing interest, and letting your personality shine.",
      vibe: "Learning"
    };
  }
}
