import { Router } from "express";
import { prisma } from "../db";

const router = Router();

router.get("/:email", async (req, res) => {
  const { email } = req.params;

  const user = await prisma.user.findUnique({
    where: { email },
    include: { achievements: true }
  });

  if (!user) return res.json({ achievements: [] });

  res.json({ achievements: user.achievements });
});

router.post("/", async (req, res) => {
  const { email, title } = req.body;

  let user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    user = await prisma.user.create({ data: { email } });
  }

  const achievement = await prisma.achievement.create({
    data: {
      userId: user.id,
      title
    }
  });

  res.json({ achievement });
});

export default router;
