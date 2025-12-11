import { Router } from "express";
import { prisma } from "../db";

const router = Router();

// Activate subscription
router.post("/activate", async (req, res) => {
  const { userId, tier } = req.body;

  const sub = await prisma.subscription.upsert({
    where: { userId },
    update: { tier, active: true, renewedAt: new Date() },
    create: { userId, tier }
  });

  // Assign PREMIUM role
  const premiumRole = await prisma.role.upsert({
    where: { code: "PREMIUM" },
    update: {},
    create: { code: "PREMIUM" }
  });

  await prisma.user.update({
    where: { id: userId },
    data: { roles: { connect: { id: premiumRole.id } } }
  });

  res.json(sub);
});

// Check subscription
router.get("/:userId", async (req, res) => {
  const sub = await prisma.subscription.findUnique({
    where: { userId: Number(req.params.userId) }
  });

  res.json(sub || { active: false });
});

export default router;
