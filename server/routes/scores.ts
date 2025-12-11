import { Router } from "express";
import { prisma } from "../db";

const router = Router();

// Mock scoring endpoint
router.post("/mock", async (req, res) => {
  const { email } = req.body;

  // Ensure user exists
  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }

  const randomScore = Math.floor(Math.random() * 101);

  const score = await prisma.rizzScore.create({
    data: {
      userId: user.id,
      score: randomScore
    }
  });

  res.json({ score: randomScore, entry: score });
});

// Get all scores for a user
router.get("/:email", async (req, res) => {
  const { email } = req.params;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { scores: true }
  });

  if (!user) return res.json({ scores: [] });

  res.json({ scores: user.scores });
});

export default router;
