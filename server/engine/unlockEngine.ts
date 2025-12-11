import { AudioEmotion } from "./emotionEngine";

export function checkHotSpringsUnlock(finalScore: number, emotionalAverages: AudioEmotion): boolean {
  const { toneWarmth, vocalConfidence, pitchPlayful } = emotionalAverages;

  const vibe = toneWarmth + vocalConfidence + pitchPlayful;

  if (finalScore > 72 && vibe > 40) return true;
  return false;
}
