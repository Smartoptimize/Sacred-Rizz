export const Challenges = [
  {
    id: 1,
    prompt: "Make me smile in under 7 seconds. Go.",
    weight: 1.2
  },
  {
    id: 2,
    prompt: "Tell me something bold you normally wouldn't say.",
    weight: 1.4
  },
  {
    id: 3,
    prompt: "Tease me with one sentence — but keep it classy.",
    weight: 1.6
  },
  {
    id: 4,
    prompt: "Use your voice to show confidence. Say something decisive.",
    weight: 1.9
  }
];

export function pickChallenge(level: number) {
  return Challenges[Math.min(level, Challenges.length - 1)];
}
