import { Router } from "express";
import { prisma } from "../db";
import { requireRole } from "../middleware/authRole";

const router = Router();

// List muses
router.get("/", async (req, res) => {
  const muses = await prisma.muse.findMany();
  res.json(muses);
});

// Create muse
router.post("/create", requireRole("CREATOR"), async (req, res) => {
  const { name, modeCode, description, personality, welcomeLine, apCost } = req.body;

  const muse = await prisma.muse.create({
    data: {
      name,
      modeCode,
      description,
      personality,
      welcomeLine,
      apCost
    }
  });

  res.json(muse);
});

// Update muse
router.post("/update", requireRole("CREATOR"), async (req, res) => {
  const { id, ...updates } = req.body;

  const muse = await prisma.muse.update({
    where: { id },
    data: updates
  });

  res.json(muse);
});

export default router;
