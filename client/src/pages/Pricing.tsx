import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Check, Sparkles, Zap, Crown, Loader2, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const TIERS = [
  {
    id: "free",
    name: "Free",
    price: 0,
    priceLabel: "Forever Free",
    description: "Get started with basic features",
    icon: Star,
    color: "from-[#4A0404] to-[#3D0808]",
    features: [
      "3 AI practice sessions/day",
      "Basic Connection Score tracking",
      "View Leaderboard",
      "Join 1 Club",
      "Daily Horoscope",
      "Basic personality tests",
    ],
    notIncluded: [
      "Saphira Muse (Text Coach)",
      "Unlimited practice sessions",
      "Speed dating access",
      "Premium cosmic features",
      "Priority matching",
    ],
  },
  {
    id: "paid",
    name: "Rizz+",
    price: 9.99,
    priceLabel: "$9.99/month",
    description: "Unlock your full potential",
    icon: Zap,
    color: "from-[#8B0000] to-[#DC143C]",
    popular: true,
    features: [
      "15 AI practice sessions/day",
      "Advanced Rizz Analytics",
      "Full Leaderboard access",
      "Join 5 Clubs",
      "All Horoscope traditions",
      "All personality assessments",
      "Human Design reading",
      "Tarot readings (3/day)",
      "Speed dating access",
      "Priority support",
    ],
    notIncluded: [
      "Saphira Muse (Text Coach)",
      "Unlimited sessions",
      "VIP event access",
    ],
  },
  {
    id: "premium",
    name: "Ascendant",
    price: 24.99,
    priceLabel: "$24.99/month",
    description: "The ultimate dating mastery",
    icon: Crown,
    color: "from-[#A97142] to-[#8B0000]",
    features: [
      "Unlimited AI practice sessions",
      "Saphira Muse Text Coach",
      "Date evaluation & coaching",
      "Full analytics dashboard",
      "Unlimited Club memberships",
      "All cosmic features unlocked",
      "Unlimited Tarot readings",
      "VIP speed dating events",
      "Priority matching algorithm",
      "1-on-1 coaching sessions",
      "Early access to features",
      "Exclusive Ascendant badge",
    ],
    notIncluded: [],
  },
];

export default function Pricing() {
  const { toast } = useToast();
  const [selectedTier, setSelectedTier] = useState<string | null>(null);

  const { data: user } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      const res = await fetch("/api/auth/user", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: async (tier: string) => {
      const res = await apiRequest("POST", "/api/billing/checkout", { tier });
      return res;
    },
    onSuccess: (data: any) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start checkout. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubscribe = (tierId: string) => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Please sign in to subscribe",
        variant: "destructive",
      });
      return;
    }

    if (tierId === "free") {
      toast({
        title: "You're on Free!",
        description: "Enjoy your free features",
      });
      return;
    }

    setSelectedTier(tierId);
    checkoutMutation.mutate(tierId);
  };

  const currentTier = user?.tier || "free";

  return (
    <div className="min-h-screen bg-[#0A0505] p-4 sm:p-6 pb-24">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-8 h-8 text-[#8B0000]" />
            <h1 className="text-3xl sm:text-4xl font-bold font-display text-glow-strong">
              Choose Your Path
            </h1>
          </div>
          <p className="text-[#A97142]/80 max-w-2xl mx-auto">
            Unlock your full charisma potential with Sacred Rizz. From free practice 
            to premium coaching, we have a plan for every journey.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TIERS.map((tier, index) => {
            const Icon = tier.icon;
            const isCurrentTier = currentTier === tier.id;
            const isUpgrade = 
              (currentTier === "free" && tier.id !== "free") ||
              (currentTier === "paid" && tier.id === "premium");

            return (
              <motion.div
                key={tier.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative rounded-2xl border ${
                  tier.popular
                    ? "border-[#8B0000] bg-gradient-to-b from-[#8B0000]/10 to-transparent"
                    : "border-white/10 bg-white/5"
                } p-6 flex flex-col`}
                data-testid={`pricing-card-${tier.id}`}
              >
                {tier.popular && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-[#8B0000] to-[#DC143C] text-white border-0">
                    Most Popular
                  </Badge>
                )}

                <div className="mb-6">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${tier.color} flex items-center justify-center mb-4`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-2xl font-bold text-white mb-1">{tier.name}</h2>
                  <p className="text-[#A97142]/80 text-sm mb-4">{tier.description}</p>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-bold text-white">
                      {tier.price === 0 ? "Free" : `$${tier.price}`}
                    </span>
                    {tier.price > 0 && (
                      <span className="text-[#A97142]/80 text-sm">/month</span>
                    )}
                  </div>
                </div>

                <div className="flex-1 space-y-3 mb-6">
                  {tier.features.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                      <span className="text-[#A97142] text-sm">{feature}</span>
                    </div>
                  ))}
                  {tier.notIncluded.map((feature, i) => (
                    <div key={i} className="flex items-start gap-2 opacity-50">
                      <span className="w-5 h-5 flex items-center justify-center text-[#A97142]/60 flex-shrink-0">✕</span>
                      <span className="text-[#A97142]/60 text-sm line-through">{feature}</span>
                    </div>
                  ))}
                </div>

                <Button
                  onClick={() => handleSubscribe(tier.id)}
                  disabled={isCurrentTier || checkoutMutation.isPending}
                  className={`w-full ${
                    tier.popular
                      ? "bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                      : tier.id === "premium"
                      ? "bg-gradient-to-r from-[#A97142] to-[#8B0000] hover:from-[#8C5E32] hover:to-orange-700"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                  data-testid={`button-subscribe-${tier.id}`}
                >
                  {checkoutMutation.isPending && selectedTier === tier.id ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : null}
                  {isCurrentTier
                    ? "Current Plan"
                    : isUpgrade
                    ? "Upgrade"
                    : tier.id === "free"
                    ? "Get Started"
                    : "Subscribe"}
                </Button>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-12 text-center"
        >
          <p className="text-[#A97142]/60 text-sm">
            All plans include a 7-day free trial. Cancel anytime. No hidden fees.
          </p>
          <p className="text-[#A97142]/50 text-xs mt-2">
            Payments secured by Stripe. Your data is protected.
          </p>
        </motion.div>
      </div>
    </div>
  );
}
