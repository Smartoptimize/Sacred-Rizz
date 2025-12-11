import { Router } from "express";
import { prisma } from "../db";
import path from "path";

const router = Router();

// Export user data
router.get("/export/:userId", async (req, res) => {
  const id = Number(req.params.userId);

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      scores: true, // sessions in user prompt mapped to scores in schema
      stats: true, // gameStats mapped to stats
      roles: true,
      subscription: true,
      userAchievements: true // achievements mapped to userAchievements
    }
  });

  res.json(user);
});

// Delete user account
router.post("/delete", async (req, res) => {
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "Missing userId" });

  // In real app, cascade delete relations first or use cascade in schema
  // For now simple delete (might fail if foreign keys exist without cascade)
  try {
      await prisma.user.delete({ where: { id: userId } });
      res.json({ success: true });
  } catch (e: any) {
      res.status(500).json({ error: e.message });
  }
});

// Privacy policy & ToS
router.get("/privacy", (_, res) => {
  res.sendFile(path.resolve(process.cwd(), "server/policies/privacy.html"));
});

router.get("/terms", (_, res) => {
  res.sendFile(path.resolve(process.cwd(), "server/policies/terms.html"));
});

export default router;
