import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/:email", async (req, res) => {
  const { email } = req.params;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { 
      userAchievements: {
        include: {
          achievement: true
        }
      }
    }
  });

  if (!user) return res.json({ achievements: [] });

  const achievements = user.userAchievements.map(ua => ua.achievement);
  res.json({ achievements });
});

router.post("/", async (req, res) => {
  const { email, achievementCode } = req.body;

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }

  // Find the achievement by code
  const achievement = await prisma.achievement.findUnique({
    where: { code: achievementCode }
  });

  if (!achievement) {
    return res.status(404).json({ error: "Achievement not found" });
  }

  // Create user achievement if it doesn't exist
  const userAchievement = await prisma.userAchievement.upsert({
    where: {
      userId_achievementId: {
        userId: user.id,
        achievementId: achievement.id
      }
    },
    create: {
      userId: user.id,
      achievementId: achievement.id
    },
    update: {},
    include: {
      achievement: true
    }
  });

  res.json({ achievement: userAchievement.achievement });
});

export default router;
