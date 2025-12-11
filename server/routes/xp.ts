import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.post("/add", async (req, res) => {
  const { email, xp } = req.body;

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }

  let record = await prisma.xPProgress.findUnique({
    where: { userId: user.id }
  });

  if (!record) {
    record = await prisma.xPProgress.create({
      data: { userId: user.id, xp, level: 1 }
    });
  } else {
    const newXP = record.xp + xp;
    const newLevel = Math.floor(newXP / 100) + 1;

    record = await prisma.xPProgress.update({
      where: { userId: user.id },
      data: { xp: newXP, level: newLevel }
    });
  }

  res.json({ xp: record.xp, level: record.level });
});

router.get("/:email", async (req, res) => {
  const { email } = req.params;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { xp: true }
  });

  if (!user || !user.xp) return res.json({ xp: 0, level: 1 });

  res.json({ xp: user.xp.xp, level: user.xp.level });
});

export default router;
