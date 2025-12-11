import { Router } from "express";
import { prisma } from "../db";
import { requireRole } from "../middleware/authRole";

const router = Router();

// Admin Dashboard summary
router.post("/overview", requireRole("ADMIN"), async (req, res) => {
  const users = await prisma.user.count();
  const sessions = await prisma.rizzScore.count();
  const premium = await prisma.subscription.count({ where: { active: true } });

  res.json({
    users,
    sessions,
    premium,
    timestamp: new Date()
  });
});

// List users
router.post("/users", requireRole("ADMIN"), async (req, res) => {
  const data = await prisma.user.findMany({
    include: { stats: true, scores: true } // relations renamed in schema: gameStats -> stats, sessions -> scores
  });
  res.json(data);
});

// Deactivate user
router.post("/deactivate", requireRole("ADMIN"), async (req, res) => {
  const { userId } = req.body;
  await prisma.user.update({
    where: { id: userId },
    data: { active: false }
  });
  res.json({ success: true });
});

export default router;
