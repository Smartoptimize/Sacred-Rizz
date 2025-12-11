import { Router } from "express";
import crypto from "crypto";
import { prisma } from "../db";

const router = Router();

router.post("/token", async (req, res) => {
  const { partnerId, secret } = req.body;

  const partner = await prisma.partner.findUnique({ where: { id: partnerId } });

  if (!partner || partner.secret !== secret)
    return res.status(403).json({ error: "Invalid credentials" });

  const token = crypto.randomBytes(32).toString("hex");

  await prisma.partner.update({
    where: { id: partnerId },
    data: { token }
  });

  res.json({ token });
});

router.get("/scores", async (req, res) => {
  const token = req.headers.authorization;

  if (!token) return res.status(403).json({ error: "Missing token" });

  const partner = await prisma.partner.findUnique({ where: { token } }); // Schema has @unique on token

  if (!partner) return res.status(403).json({ error: "Unauthorized" });

  const scores = await prisma.rizzScore.findMany({
    take: 50,
    orderBy: { createdAt: "desc" }
  });

  res.json(scores);
});

export default router;
