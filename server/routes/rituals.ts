import { Router } from "express";
import { prisma } from "../db";
import { requireRole } from "../middleware/authRole";

const router = Router();

router.get("/", async (req, res) => {
  const rituals = await prisma.ritual.findMany();
  res.json(rituals);
});

router.post("/create", requireRole("CREATOR"), async (req, res) => {
  const { title, description, script, minScore, premiumOnly } = req.body;

  const ritual = await prisma.ritual.create({
    data: { title, description, script, minScore, premiumOnly }
  });

  res.json(ritual);
});

router.post("/update", requireRole("CREATOR"), async (req, res) => {
  const { id, ...updates } = req.body;

  const ritual = await prisma.ritual.update({
    where: { id },
    data: updates
  });

  res.json(ritual);
});

export default router;
