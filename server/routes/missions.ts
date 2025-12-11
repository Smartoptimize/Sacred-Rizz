import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/available/:userId", async (req, res) => {
  const missions = await prisma.mission.findMany();
  const userMissions = await prisma.userMission.findMany({
    where: { userId: Number(req.params.userId) }
  });

  res.json({ missions, userMissions });
});

router.post("/progress", async (req, res) => {
  const { userId, missionId, amount } = req.body;

  const um = await prisma.userMission.upsert({
    where: { userId_missionId: { userId, missionId } },
    create: { userId, missionId, progress: amount },
    update: { progress: { increment: amount } }
  });

  // check completion
  const m = await prisma.mission.findUnique({ where: { id: missionId } });
  
  if (!m) return res.status(404).json({error: "Mission not found"});

  if (um.progress >= m.target && !um.completed) {
    await prisma.userMission.update({
      where: { id: um.id },
      data: { completed: true }
    });

    // give rewards
    const stats = await prisma.userGameStats.findUnique({
      where: { userId }
    });
    
    if (stats) {
      const newStats = { ...stats };
      newStats.xp += m.rewardXP;
      newStats.ap += m.rewardAP;

      await prisma.userGameStats.update({
        where: { userId },
        data: { xp: newStats.xp, ap: newStats.ap }
      });
    }

    return res.json({ completed: true });
  }

  res.json({ progress: um.progress });
});

export default router;
