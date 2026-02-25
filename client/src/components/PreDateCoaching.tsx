import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Star, Heart, ChevronRight, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { User as UserType } from "@shared/schema";

interface PreDateCoachingProps {
  matchedUser?: UserType | null;
  activityType: "speed_date" | "watch_party" | "event" | "real_date";
  onContinue: () => void;
  onCancel: () => void;
}

const coachingByType = {
  speed_date: {
    title: "Before Your Speed Date",
    tips: [
      { icon: Star, text: "Start with genuine curiosity. Ask about something you truly want to know." },
      { icon: Heart, text: "Mirror their energy but stay authentic to yourself." },
      { icon: Sparkles, text: "Don't overthink silences - they create space for connection." },
      { icon: Star, text: "End with something memorable. A light joke or sincere compliment." },
    ],
    matchTips: {
      intro: "Based on their profile, here's what might resonate:",
      tips: [
        "They value deep conversation - skip small talk",
        "Show genuine interest in their passions",
        "Be authentic, they can sense pretense",
      ],
    },
  },
  watch_party: {
    title: "Before Your Watch Party",
    tips: [
      { icon: Star, text: "Pick a movie or show you're genuinely interested in discussing." },
      { icon: Heart, text: "Share your reactions naturally - laughter, surprise, commentary." },
      { icon: Sparkles, text: "Use the movie as a springboard for deeper conversations." },
      { icon: Star, text: "Keep some attention on them, not just the screen." },
    ],
    matchTips: null,
  },
  event: {
    title: "Before Your Cosmic Event",
    tips: [
      { icon: Star, text: "Dress to express yourself, not impress others." },
      { icon: Heart, text: "Stand tall. Shoulders back. Open posture invites connection." },
      { icon: Sparkles, text: "Arrive with intention but without attachment to outcomes." },
      { icon: Star, text: "Make eye contact before approaching. Wait for reciprocation." },
    ],
    matchTips: null,
  },
  real_date: {
    title: "Before Your Date",
    tips: [
      { icon: Star, text: "Breathe. They're nervous too, and they already like you." },
      { icon: Heart, text: "Have 2-3 genuine questions ready, but let conversation flow." },
      { icon: Sparkles, text: "Create shared experiences - suggest a walk, try something new." },
      { icon: Star, text: "Physical presence matters. Put your phone away completely." },
    ],
    matchTips: {
      intro: "Personalized tips for this connection:",
      tips: [
        "Remember what you've already connected over",
        "Build on your previous conversations",
        "They're excited to see you - let that calm your nerves",
      ],
    },
  },
};

export function PreDateCoaching({ matchedUser, activityType, onContinue, onCancel }: PreDateCoachingProps) {
  const [currentTip, setCurrentTip] = useState(0);
  const [showAllTips, setShowAllTips] = useState(false);
  
  const coaching = coachingByType[activityType];

  useEffect(() => {
    if (!showAllTips) {
      const timer = setInterval(() => {
        setCurrentTip(prev => {
          if (prev < coaching.tips.length - 1) return prev + 1;
          setShowAllTips(true);
          return prev;
        });
      }, 2500);
      return () => clearInterval(timer);
    }
  }, [showAllTips, coaching.tips.length]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#0A0A0F]/95 backdrop-blur-lg flex flex-col items-center justify-center p-6"
    >
      <button
        onClick={onCancel}
        className="absolute top-4 right-4 text-[#A97142]/80 hover:text-white transition-colors"
      >
        <X className="h-6 w-6" />
      </button>

      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-2xl font-display font-bold text-white mb-2">
            {coaching.title}
          </h2>
          <p className="text-[#A97142]/80 text-sm">
            Saphira's guidance for you
          </p>
        </div>

        {matchedUser && (
          <div className="luxury-card p-4 mb-6 flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 flex items-center justify-center overflow-hidden">
              {matchedUser.profileImageUrl ? (
                <img src={matchedUser.profileImageUrl} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-[#8B0000]">
                  {matchedUser.firstName?.[0] || matchedUser.username?.[0] || "?"}
                </span>
              )}
            </div>
            <div className="flex-1">
              <p className="text-xs text-[#A97142]/60">Meeting</p>
              <p className="font-medium text-white">
                {matchedUser.firstName || matchedUser.username}
              </p>
            </div>
          </div>
        )}

        <div className="space-y-3 mb-8">
          <AnimatePresence mode="popLayout">
            {coaching.tips.slice(0, showAllTips ? undefined : currentTip + 1).map((tip, idx) => {
              const Icon = tip.icon;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: showAllTips ? 0 : 0.2 }}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#120808]/50 border border-[#CD7F32]/15/50"
                >
                  <div className="w-8 h-8 rounded-full bg-[#8B0000]/20 flex items-center justify-center flex-shrink-0">
                    <Icon className="h-4 w-4 text-[#8B0000]" />
                  </div>
                  <p className="text-sm text-[#A97142] pt-1">{tip.text}</p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {showAllTips && matchedUser && coaching.matchTips && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="luxury-card p-5 mb-8 border-[#8B0000]/20"
          >
            <p className="text-sm text-[#8B0000] font-medium mb-3">{coaching.matchTips.intro}</p>
            <ul className="space-y-2">
              {coaching.matchTips.tips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-[#A97142]">
                  <span className="text-[#8B0000] mt-0.5">•</span>
                  {tip}
                </li>
              ))}
            </ul>
          </motion.div>
        )}

        {showAllTips && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Button
              onClick={onContinue}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90 py-6"
              data-testid="button-start-date"
            >
              I'm Ready
              <ChevronRight className="h-5 w-5 ml-2" />
            </Button>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
