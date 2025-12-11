interface ScoreResult {
  confidence: number;
  warmth: number;
  playfulness: number;
  courage: number;
  presence: number;
  score: number;
}

export function analyzeUtterance(text: string): ScoreResult {
  const t = text.toLowerCase();

  let confidence = 10;
  let warmth = 10;
  let playfulness = 10;
  let courage = 10;
  let presence = 10;

  // Confidence keywords
  if (t.includes("i know") || t.includes("let me tell you")) confidence += 6;
  if (t.includes("honestly") || t.includes("truth is")) confidence += 4;

  // Warmth
  if (t.includes("sweet") || t.includes("beautiful") || t.includes("kind")) warmth += 8;
  if (t.includes("love")) warmth += 4;

  // Playfulness
  if (t.includes("maybe") || t.includes("what if")) playfulness += 6;
  if (t.includes("flirt") || t.includes("rizz")) playfulness += 8;

  // Courage
  if (t.includes("i want") || t.includes("i desire")) courage += 7;
  if (t.includes("i'm not afraid")) courage += 10;

  // Presence
  if (t.includes("i hear you") || t.includes("i feel you")) presence += 8;
  if (t.length > 30) presence += 4;

  // normalize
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
