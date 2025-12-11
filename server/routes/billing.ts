import { Router } from "express";
import express from "express";
import Stripe from "stripe";
import { prisma } from "../db";

const router = Router();
// Mock Stripe if key is missing to prevent crash
const stripe = process.env.STRIPE_SECRET 
    ? new Stripe(process.env.STRIPE_SECRET) 
    : { checkout: { sessions: { create: async () => ({ url: "/billing/success?mock=true" }) } }, webhooks: { constructEvent: () => ({ type: "mock" }) } } as any;

const PRICE_IDS = {
  BASIC: process.env.PRICE_BASIC || "price_basic_mock",
  PREMIUM: process.env.PRICE_PREMIUM || "price_premium_mock",
  ASCENDANT: process.env.PRICE_ASCENDANT || "price_ascendant_mock"
};

// Create checkout session
router.post("/checkout", async (req, res) => {
  const { userId, tier } = req.body;

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ["card"],
    mode: "subscription",
    line_items: [
      {
        price: PRICE_IDS[tier as keyof typeof PRICE_IDS],
        quantity: 1
      }
    ],
    success_url: `${process.env.APP_URL || "http://localhost:5000"}/billing/success?uid=${userId}`,
    cancel_url: `${process.env.APP_URL || "http://localhost:5000"}/billing/cancel`
  });

  res.json({ url: session.url });
});

// Stripe webhook → activate subscription
router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  const sig = req.headers["stripe-signature"];
  let event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET) {
        event = stripe.webhooks.constructEvent(req.body, sig as string, process.env.STRIPE_WEBHOOK_SECRET);
    } else {
        // Dev mode mock event
        event = { type: "checkout.session.completed", data: { object: { success_url: `?uid=1` } } }; 
    }
  } catch (err: any) {
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as any;
    const uidStr = new URL(session.success_url, "http://localhost").searchParams.get("uid");
    
    if (uidStr) {
        const userId = Number(uidStr);
        await prisma.subscription.upsert({
        where: { userId },
        update: { active: true },
        create: { userId, tier: "PREMIUM", active: true }
        });
    }
  }

  res.json({ received: true });
});

export default router;
