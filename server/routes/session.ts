import { Router } from "express";
import { prisma } from "../db";
import { analyzeUtterance } from "../engine/rizzEngine";
import { decodeAudioEmotion } from "../engine/emotionEngine";
import { saphiraRespond } from "../engine/saphiraPersonality";

const router = Router();

// Start session
router.post("/start", async (req, res) => {
  const { email } = req.body;

  let user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
      user = await prisma.user.create({ data: { email } });
      // Create stats for new user
      await prisma.userGameStats.create({ data: { userId: user.id }});
  }

  // Create a placeholder RizzScore to link transcript? 
  // User's schema has SessionTranscript linked to RizzScore via scoreId.
  // So we probably need to create RizzScore first or create transcript independently then link?
  // Schema: SessionTranscript has scoreId @unique.
  // We can create a temporary RizzScore or just create transcript if schema allows?
  // Schema: scoreId Int @unique. Relation is mandatory.
  // So we create a "pending" score.
  
  const score = await prisma.rizzScore.create({
      data: {
          userId: user.id,
          score: 0 // pending
      }
  });

  const session = await prisma.sessionTranscript.create({
    data: { 
        content: "",
        scoreId: score.id
    }
  });

  res.json({ sessionId: session.id });
});

// Receive Vapi utterances (Basic Phase 3)
router.post("/utterance", async (req, res) => {
  const { sessionId, text } = req.body;

  // score that single line
  const score = analyzeUtterance(text);

  // append to transcript
  const transcript = await prisma.sessionTranscript.findUnique({ where: { id: sessionId }});
  if (transcript) {
    await prisma.sessionTranscript.update({
        where: { id: sessionId },
        data: {
        content: transcript.content + text + "\n"
        }
    });
  }

  res.json({ score });
});

// Advanced Vapi Event (Phase 4)
router.post("/vapi-event", async (req, res) => {
  const { sessionId, event } = req.body;

  if (event.type === "user_speech") {
    // Mock features if missing (for testing without real Vapi stream)
    const features = event.audioFeatures || {
        loudness: -10,
        pitch: 220,
        tempo: 120,
        speakingRate: 1.2,
        confidence: 0.8
    };

    const audioEmotion = decodeAudioEmotion(features);
    const text = event.text || "";

    const reply = await saphiraRespond(text, audioEmotion);

    // log the event
    await prisma.eventLog.create({
      data: {
        sessionId,
        event: "speech",
        detail: JSON.stringify({ text, audioEmotion })
      }
    });

    return res.json({ reply });
  }

  res.json({ ok: true });
});

// End session & compute final rizz
router.post("/end", async (req, res) => {
  const { email, sessionId } = req.body;

  const transcript = await prisma.sessionTranscript.findUnique({
    where: { id: sessionId }
  });
  
  if (!transcript) return res.status(404).json({ error: "Session not found" });

  const lines = transcript.content.split("\n").filter(Boolean);
  let total = 0;

  lines.forEach(l => {
    total += analyzeUtterance(l).score;
  });

  const finalScore = lines.length > 0 
    ? Math.floor((total / (lines.length * 100)) * 100)
    : 0;

  // Update the RizzScore created at start
  await prisma.rizzScore.update({
      where: { id: transcript.scoreId },
      data: { score: finalScore }
  });
  
  // Award XP (Phase 5 integration)
  // We can call xpEngine logic here if we imported it, or just let client call /xp/add?
  // Better to do it here for security.
  // Simplified for now.

  res.json({
    finalScore,
    transcript: transcript.content
  });
});

export default router;
