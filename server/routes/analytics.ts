import { Router } from "express";
import { prisma } from "../db";
import { requireRole } from "../middleware/authRole";

const router = Router();

router.post("/stats", requireRole("ADMIN"), async (req, res) => {
  const scores = await prisma.rizzScore.findMany();
  
  const avgScore =
    scores.reduce((t, s) => t + s.score, 0) / (scores.length || 1);

  const highScores = scores.filter(s => s.score >= 80).length;
  const lowScores = scores.filter(s => s.score <= 30).length;

  res.json({
    avgScore,
    highScores,
    lowScores,
    totalSessions: scores.length
  });
});

export default router;
