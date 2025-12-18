import { Router } from "express";
import express from "express";
import Stripe from "stripe";
import { storage } from "../storage";

const router = Router();

const stripe = process.env.STRIPE_SECRET 
    ? new Stripe(process.env.STRIPE_SECRET) 
    : null;

const PRICE_IDS: Record<string, string> = {
  paid: process.env.STRIPE_PRICE_PAID || "price_paid_mock",
  premium: process.env.STRIPE_PRICE_PREMIUM || "price_premium_mock",
};

const TIER_NAMES: Record<string, string> = {
  paid: "Rizz+",
  premium: "Ascendant",
};

router.post("/checkout", async (req, res) => {
  try {
    const user = (req as any).user;
    if (!user) {
      return res.status(401).json({ error: "Not authenticated" });
    }

    const { tier } = req.body;
    
    if (!tier || !PRICE_IDS[tier]) {
      return res.status(400).json({ error: "Invalid tier" });
    }

    if (!stripe) {
      return res.json({ 
        url: `/pricing?mock=true&tier=${tier}`,
        message: "Stripe not configured - mock checkout" 
      });
    }

    const priceId = PRICE_IDS[tier];
    const appUrl = process.env.REPLIT_DEPLOYMENT_URL 
      ? `https://${process.env.REPLIT_DEPLOYMENT_URL}`
      : process.env.APP_URL || "http://localhost:5000";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      mode: "subscription",
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${appUrl}/pricing?success=true&tier=${tier}`,
      cancel_url: `${appUrl}/pricing?canceled=true`,
      client_reference_id: user.id,
      customer_email: user.email || undefined,
      subscription_data: {
        metadata: {
          userId: user.id,
          tier: tier,
        },
        trial_period_days: 7,
      },
      metadata: {
        userId: user.id,
        tier: tier,
      },
    });

    res.json({ url: session.url });
  } catch (error: any) {
    console.error("Checkout error:", error);
    res.status(500).json({ error: error.message || "Failed to create checkout session" });
  }
});

router.post("/webhook", express.raw({ type: "application/json" }), async (req, res) => {
  if (!stripe) {
    return res.status(400).json({ error: "Stripe not configured" });
  }

  const sig = req.headers["stripe-signature"];
  let event;

  try {
    if (process.env.STRIPE_WEBHOOK_SECRET && sig) {
      event = stripe.webhooks.constructEvent(
        req.body, 
        sig as string, 
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } else {
      return res.status(400).json({ error: "Missing webhook signature" });
    }
  } catch (err: any) {
    console.error("Webhook signature verification failed:", err.message);
    return res.status(400).send(`Webhook error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as any;
        const userId = session.client_reference_id || session.metadata?.userId;
        const tier = session.metadata?.tier || "paid";
        
        if (userId) {
          await storage.updateUser(userId, { tier });
          console.log(`User ${userId} upgraded to ${tier}`);
        }
        break;
      }

      case "customer.subscription.updated": {
        const subscription = event.data.object as any;
        const userId = subscription.metadata?.userId;
        const status = subscription.status;
        
        if (userId && status === "active") {
          const tier = subscription.metadata?.tier || "paid";
          await storage.updateUser(userId, { tier });
        } else if (userId && (status === "canceled" || status === "unpaid")) {
          await storage.updateUser(userId, { tier: "free" });
        }
        break;
      }

      case "customer.subscription.deleted": {
        const subscription = event.data.object as any;
        const userId = subscription.metadata?.userId;
        
        if (userId) {
          await storage.updateUser(userId, { tier: "free" });
          console.log(`User ${userId} subscription canceled, reverted to free`);
        }
        break;
      }
    }

    res.json({ received: true });
  } catch (error: any) {
    console.error("Webhook processing error:", error);
    res.status(500).json({ error: "Webhook processing failed" });
  }
});

router.get("/subscription", async (req, res) => {
  const user = (req as any).user;
  if (!user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  res.json({
    tier: user.tier || "free",
    tierName: user.tier === "premium" ? "Ascendant" : user.tier === "paid" ? "Rizz+" : "Free",
  });
});

export default router;
