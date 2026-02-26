import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { LucideIcon } from "lucide-react";
import { 
  Crown, Sparkles, MessageCircle, Heart, Lock, Check, Star, 
  Zap, ArrowRight, Shield, Infinity, Gift, Upload, Send,
  Calendar, Brain, TrendingUp, Target, GraduationCap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import handsImage from "@assets/generated_images/elegant_hands_almost_touching.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";
import champagneImage from "@assets/generated_images/champagne_glass_elegant_fingers.png";
import mirrorImage from "@assets/generated_images/mirror_reflection_self_discovery.png";

interface PremiumFeature {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  image: string;
  highlights: string[];
}

const premiumFeatures: PremiumFeature[] = [
  {
    id: "saphira_coach",
    title: "Saphira Coach Chat",
    description: "Your personal AI dating coach. Chat directly with Saphira about your dating journey, relationships, and attraction. She tracks your progress through the 5-rung attraction ladder and 5-phase relationship arc.",
    icon: Sparkles,
    image: mirrorImage,
    highlights: ["Direct AI Coaching", "Attraction Ladder Tracking", "Relationship Arc Guidance", "Conversation History"],
  },
  {
    id: "text_muse",
    title: "Text Message Muse",
    description: "Upload screenshots of your conversations. Saphira analyzes sentiment, reads between the lines, and crafts the perfect reply to climb the conversation ladder toward a date.",
    icon: MessageCircle,
    image: lipsImage,
    highlights: ["AI Sentiment Analysis", "Reply Suggestions", "Conversation Ladder", "Success Tracking"],
  },
  {
    id: "date_evaluator", 
    title: "Date Evaluator",
    description: "After your date, have an intimate conversation with Saphira. She'll help you understand what went well, what could improve, and give you personalized advice for next time.",
    icon: Heart,
    image: handsImage,
    highlights: ["Post-Date Analysis", "Pattern Recognition", "Personalized Coaching", "Progress Tracking"],
  },
  {
    id: "unlimited_sessions",
    title: "Unlimited Voice Sessions",
    description: "Practice your charm as much as you desire. No limits, no restrictions. Your journey to magnetic presence has no ceiling.",
    icon: Infinity,
    image: champagneImage,
    highlights: ["Unlimited Practice", "Advanced Analytics", "Priority Support", "Exclusive Muses"],
  },
];

const pricingTiers = [
  {
    id: "monthly",
    name: "Monthly Ritual",
    price: 19,
    period: "month",
    description: "Begin your transformation",
    features: ["All Premium Features", "Text Message Muse", "Date Evaluator", "Unlimited Sessions", "Priority Support"],
  },
  {
    id: "yearly",
    name: "Annual Devotion",
    price: 149,
    period: "year",
    description: "Save 35% with yearly commitment",
    features: ["Everything in Monthly", "2 Months Free", "Early Access Features", "Exclusive Muses", "Personal Coach Sessions"],
    badge: "Best Value",
  },
];

export default function Premium() {
  const { user, isAuthenticated } = useAuth();
  const [selectedTier, setSelectedTier] = useState<string>("yearly");
  const isPremium = user?.tier === "premium" || user?.tier === "yearly" || user?.tier === "monthly";

  const checkoutMutation = useMutation({
    mutationFn: async (tier: string) => {
      const res = await apiRequest("POST", "/api/stripe/checkout", { tier });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.url) {
        window.location.href = data.url;
      }
    },
  });

  return (
    <div className="min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden h-32 sm:h-48"
      >
        <img src={crownImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0B0714]/30 via-[#0B0714]/60 to-[#0B0714]" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 30%, rgba(212, 175, 55, 0.3) 0%, transparent 60%)' }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(212, 175, 55, 0.2), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex flex-col items-center justify-center text-center p-4 sm:p-6">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", delay: 0.2 }}
            className="mb-2 sm:mb-4"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-600 flex items-center justify-center shadow-xl shadow-amber-500/30">
              <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-black" />
            </div>
          </motion.div>
          <h1 className="text-xl sm:text-4xl font-display font-bold text-white mb-1 text-glow-strong">
            The Amara Collective
          </h1>
          <p className="text-white/80 text-sm sm:text-lg italic-whisper max-w-xl hidden sm:block">
            Unlock the full power of your allure.
          </p>
        </div>
      </motion.div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-4 sm:-mt-8">
        {/* Premium Tools - Show first on mobile */}
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-lg sm:text-2xl font-display font-bold text-center mb-4 sm:mb-6 text-glow"
        >
          Premium Tools
        </motion.h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 mb-8 sm:mb-12">
          <Link href="/premium/saphira-coach" data-testid="link-saphira-coach-top">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden cursor-pointer h-32 sm:h-40 glow-pulse sm:col-span-2"
              style={{ borderRadius: '16px' }}
            >
              <img src={mirrorImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/90 via-[#0B0714]/60 to-transparent" />
              <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center shadow-lg shadow-[#F04D98]/30">
                    <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-1 text-glow-strong">Saphira Coach Chat</h3>
                    <p className="text-white/70 text-xs sm:text-sm italic-whisper">Direct AI coaching with attraction ladder tracking</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="hidden sm:inline-block px-3 py-1 bg-[#F04D98]/20 border border-[#F04D98]/50 rounded-full text-[#F04D98] text-xs font-medium">NEW</span>
                  <ArrowRight className="h-6 w-6 text-[#F04D98]" />
                </div>
              </div>
            </motion.div>
          </Link>

          <Link href="/premium/text-muse" data-testid="link-text-muse-top">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden cursor-pointer h-32 sm:h-40 glow-pulse"
              style={{ borderRadius: '16px' }}
            >
              <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/80 via-[#0B0714]/50 to-transparent" />
              <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-1 text-glow-strong">Text Message Muse</h3>
                  <p className="text-white/70 text-xs sm:text-sm italic-whisper">AI-powered text game coach</p>
                </div>
                <ArrowRight className="h-6 w-6 text-[#F04D98]" />
              </div>
            </motion.div>
          </Link>

          <Link href="/premium/date-evaluator" data-testid="link-date-evaluator-top">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden cursor-pointer h-32 sm:h-40 glow-pulse"
              style={{ borderRadius: '16px' }}
            >
              <img src={handsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/80 via-[#0B0714]/50 to-transparent" />
              <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-1 text-glow-strong">Date Evaluator</h3>
                  <p className="text-white/70 text-xs sm:text-sm italic-whisper">Post-date coaching with Saphira</p>
                </div>
                <ArrowRight className="h-6 w-6 text-purple-400" />
              </div>
            </motion.div>
          </Link>

          <motion.div
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => window.location.href = '/course'}
            data-testid="link-rizz-course-top"
            className="relative overflow-hidden cursor-pointer h-32 sm:h-40 glow-pulse sm:col-span-2"
            style={{ borderRadius: '16px' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-purple-900/90 via-[#F04D98]/40 to-amber-900/80" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/60 via-transparent to-[#0B0714]/60" />
            <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-[#F04D98] to-purple-600 flex items-center justify-center shadow-lg shadow-[#F04D98]/30">
                  <GraduationCap className="h-6 w-6 sm:h-7 sm:w-7 text-white" />
                </div>
                <div>
                  <h3 className="text-lg sm:text-xl font-display font-bold text-white mb-1 text-glow-strong">Rizz Mastery Course</h3>
                  <p className="text-white/70 text-xs sm:text-sm italic-whisper">5-level voice training to transform your presence</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block px-3 py-1 bg-amber-500/20 border border-amber-500/50 rounded-full text-amber-400 text-xs font-medium">NEW</span>
                <ArrowRight className="h-6 w-6 text-amber-400" />
              </div>
            </div>
          </motion.div>
        </div>

        {isPremium ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative overflow-hidden mb-8 p-4 sm:p-6 text-center glow-pulse"
            style={{ borderRadius: '16px' }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/20 via-yellow-500/20 to-amber-500/20" />
            <div className="absolute inset-0 border border-amber-500/30 rounded-2xl" />
            <div className="relative z-10 flex items-center justify-center gap-3">
              <Crown className="h-8 w-8 text-amber-400" />
              <div className="text-left">
                <h2 className="text-lg font-display font-bold text-white">You're Part of the Collective</h2>
                <p className="text-white/70 text-sm italic-whisper">All premium features unlocked</p>
              </div>
            </div>
          </motion.div>
        ) : null}

        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-lg sm:text-2xl font-display font-bold text-center mb-4 sm:mb-6 text-glow hidden sm:block"
        >
          Feature Details
        </motion.h2>

        <div className="hidden sm:grid md:grid-cols-3 gap-6 mb-16">
          {premiumFeatures.map((feature, index) => (
            <motion.div
              key={feature.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.15 }}
              whileHover={{ scale: 1.02, y: -5 }}
              className="relative overflow-hidden group cursor-pointer"
              style={{ borderRadius: '24px' }}
            >
              <img src={feature.image} alt="" className="absolute inset-0 w-full h-full object-cover opacity-80" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714]/90 via-[#0B0714]/50 to-transparent" />
              <motion.div
                className="absolute inset-0"
                style={{ background: 'radial-gradient(circle at 50% 100%, rgba(240, 77, 152, 0.3) 0%, transparent 60%)' }}
                animate={{ opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <div className="absolute inset-0 border border-white/10 rounded-3xl group-hover:border-[#F04D98]/50 transition-colors" />
              
              <div className="relative z-10 p-6 h-full min-h-[400px] flex flex-col">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center mb-4 shadow-lg shadow-[#F04D98]/30">
                  <feature.icon className="h-7 w-7 text-white" />
                </div>
                
                <h3 className="text-xl font-display font-bold text-white mb-2 text-glow">{feature.title}</h3>
                <p className="text-white/70 text-sm italic-whisper mb-6 flex-1">{feature.description}</p>
                
                <div className="space-y-2">
                  {feature.highlights.map((highlight, i) => (
                    <div key={i} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-[#F04D98]" />
                      <span className="text-white/80">{highlight}</span>
                    </div>
                  ))}
                </div>
                
                {!isPremium && (
                  <div className="mt-6 flex items-center gap-2 text-amber-400">
                    <Lock className="h-4 w-4" />
                    <span className="text-sm font-medium">Premium Only</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="hidden sm:grid md:grid-cols-2 gap-6 mb-16">
          <Link href="/premium/text-muse" data-testid="link-text-muse">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden cursor-pointer h-48 glow-pulse"
              style={{ borderRadius: '24px' }}
            >
              <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/70 via-[#0B0714]/40 to-transparent" />
              <motion.div
                className="absolute inset-0"
                style={{ background: 'radial-gradient(circle at 80% 50%, rgba(240, 77, 152, 0.4) 0%, transparent 50%)' }}
                animate={{ opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <div className="relative z-10 h-full flex items-center justify-between p-8">
                <div>
                  <h3 className="text-2xl font-display font-bold text-white mb-2 text-glow-strong">Text Message Muse</h3>
                  <p className="text-white/80 italic-whisper">Master your text game...</p>
                </div>
                {isPremium ? (
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="h-8 w-8 text-white" />
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-2 bg-amber-500/20 px-4 py-2 rounded-full">
                    <Lock className="h-5 w-5 text-amber-400" />
                    <span className="text-amber-400 font-medium">Premium</span>
                  </div>
                )}
              </div>
            </motion.div>
          </Link>

          <Link href="/premium/date-evaluator" data-testid="link-date-evaluator">
            <motion.div
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden cursor-pointer h-48 glow-pulse"
              style={{ borderRadius: '24px' }}
            >
              <img src={handsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-90" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/70 via-[#0B0714]/40 to-transparent" />
              <motion.div
                className="absolute inset-0"
                style={{ background: 'radial-gradient(circle at 80% 50%, rgba(139, 92, 246, 0.4) 0%, transparent 50%)' }}
                animate={{ opacity: [0.4, 0.8, 0.4] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <div className="relative z-10 h-full flex items-center justify-between p-8">
                <div>
                  <h3 className="text-2xl font-display font-bold text-white mb-2 text-glow-strong">Date Evaluator</h3>
                  <p className="text-white/80 italic-whisper">Analyze and improve...</p>
                </div>
                {isPremium ? (
                  <motion.div
                    animate={{ x: [0, 5, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ArrowRight className="h-8 w-8 text-white" />
                  </motion.div>
                ) : (
                  <div className="flex items-center gap-2 bg-purple-500/20 px-4 py-2 rounded-full">
                    <Lock className="h-5 w-5 text-purple-400" />
                    <span className="text-purple-400 font-medium">Premium</span>
                  </div>
                )}
              </div>
            </motion.div>
          </Link>
        </div>

        {!isPremium && (
          <div id="subscribe-section">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-2xl sm:text-3xl font-display font-bold text-center mb-8 text-glow"
            >
              Choose Your Path
            </motion.h2>

            <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-16">
              {pricingTiers.map((tier, index) => (
                <motion.div
                  key={tier.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.15 + 0.3 }}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedTier(tier.id)}
                  className={`relative overflow-hidden cursor-pointer p-6 transition-all ${
                    selectedTier === tier.id 
                      ? "ring-2 ring-[#F04D98] shadow-xl shadow-[#F04D98]/20" 
                      : "border border-white/10 hover:border-white/20"
                  }`}
                  style={{ borderRadius: '24px' }}
                >
                  {tier.badge && (
                    <div className="absolute top-4 right-4 px-3 py-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-xs font-bold rounded-full">
                      {tier.badge}
                    </div>
                  )}
                  
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent" />
                  
                  {selectedTier === tier.id && (
                    <motion.div
                      className="absolute inset-0"
                      style={{ background: 'radial-gradient(circle at 50% 50%, rgba(240, 77, 152, 0.1) 0%, transparent 70%)' }}
                      animate={{ opacity: [0.5, 0.8, 0.5] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  )}
                  
                  <div className="relative z-10">
                    <h3 className="text-xl font-display font-bold text-white mb-1">{tier.name}</h3>
                    <p className="text-white/60 text-sm mb-4">{tier.description}</p>
                    
                    <div className="flex items-baseline gap-1 mb-6">
                      <span className="text-4xl font-display font-bold text-white">${tier.price}</span>
                      <span className="text-white/60">/{tier.period}</span>
                    </div>
                    
                    <div className="space-y-3">
                      {tier.features.map((feature, i) => (
                        <div key={i} className="flex items-center gap-2 text-sm">
                          <Check className="h-4 w-4 text-[#F04D98]" />
                          <span className="text-white/80">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center mb-16"
            >
              <Button
                data-testid="button-subscribe"
                onClick={() => checkoutMutation.mutate(selectedTier)}
                disabled={checkoutMutation.isPending || !isAuthenticated}
                className="px-12 py-6 text-lg bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700 shadow-xl shadow-[#F04D98]/30"
                style={{ borderRadius: '20px' }}
              >
                {checkoutMutation.isPending ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Sparkles className="h-5 w-5" />
                  </motion.div>
                ) : (
                  <>
                    <Crown className="h-5 w-5 mr-2" />
                    {isAuthenticated ? "Unlock Premium Access" : "Sign In to Subscribe"}
                  </>
                )}
              </Button>
              
              <p className="mt-4 text-white/50 text-sm">
                Cancel anytime. Your journey, your pace.
              </p>
            </motion.div>
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="relative overflow-hidden p-8 mb-16"
          style={{ borderRadius: '24px' }}
        >
          <img src={mirrorImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/80 to-[#0B0714]/60" />
          <div className="relative z-10 text-center max-w-2xl mx-auto">
            <Sparkles className="h-10 w-10 mx-auto mb-4 text-[#F04D98]" />
            <h3 className="text-xl font-display font-bold text-white mb-3">
              "The Amara Collective changed everything for me"
            </h3>
            <p className="text-white/70 italic-whisper mb-4">
              "I went from nervous texts to confident conversations. The Text Muse helped me secure 3 dates in my first week. 
              Saphira's date analysis helped me understand patterns I never noticed before."
            </p>
            <p className="text-[#F04D98] font-medium">— Alex, Member since 2024</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
