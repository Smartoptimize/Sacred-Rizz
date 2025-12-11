import { Router } from "express";
import { prisma } from "../db";

const router = Router();

const Modes = {
  SOFT_ROSE: 50,
  FIERCE_FLAME: 120,
  ORACLE: 200,
  TEMPTRESS: 300
};

router.post("/unlock", async (req, res) => {
  const { userId, mode } = req.body;

  const cost = Modes[mode as keyof typeof Modes];
  if (!cost) return res.status(400).json({ error: "Invalid mode" });

  const stats = await prisma.userGameStats.findUnique({ where: { userId } });

  if (!stats || stats.ap < cost)
    return res.json({ success: false, message: "Not enough AP" });

  await prisma.userGameStats.update({
    where: { userId },
    data: { ap: stats.ap - cost }
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });
  let unlockedModes: string[] = [];
  try {
    unlockedModes = JSON.parse(user?.unlockedModes || "[]");
  } catch (e) {
    unlockedModes = [];
  }
  
  if (!unlockedModes.includes(mode)) {
    unlockedModes.push(mode);
  }

  await prisma.user.update({
    where: { id: userId },
    data: { unlockedModes: JSON.stringify(unlockedModes) }
  });

  res.json({ success: true });
});

export default router;
