import { useState } from "react";
import { useLocation, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  Sparkles, Mic, Play, Check, Lock, Heart, 
  ChevronRight, Star, Trophy, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

export default function JourneyPractice() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [showPreCoaching, setShowPreCoaching] = useState(false);

  const { data: journeyData } = useQuery({
    queryKey: ["/api/journey/stage"],
    enabled: !!user,
  });

  const sessionsCompleted = journeyData?.practiceSessionsCompleted || user?.totalSessions || 0;
  const sessionsRequired = 3;
  const canUnlockHumanDates = sessionsCompleted >= sessionsRequired;

  const preCoachingTips = [
    "Take a deep breath before speaking. Your voice carries your energy.",
    "Start with curiosity, not performance. Ask questions you genuinely want answers to.",
    "Pause before responding. It shows confidence and thoughtfulness.",
    "Share something personal when it feels natural. Vulnerability creates connection.",
  ];

  if (showPreCoaching) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0A0A0F] to-[#1A1A2F]">
        <div className="p-4 border-b border-[#CD7F32]/10/30">
          <button 
            onClick={() => setShowPreCoaching(false)}
            className="text-[#A97142]/80 hover:text-white transition-colors"
          >
            ← Back
          </button>
        </div>

        <div className="flex-1 flex flex-col justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md mx-auto text-center"
          >
            <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
              <Sparkles className="h-10 w-10 text-white" />
            </div>
            
            <h2 className="text-2xl font-display font-bold text-white mb-2">
              Before You Begin...
            </h2>
            <p className="text-[#A97142]/80 mb-8">
              Saphira's tips for your practice session
            </p>

            <div className="space-y-4 text-left mb-8">
              {preCoachingTips.map((tip, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.15 }}
                  className="flex items-start gap-3 p-4 rounded-xl bg-[#120808]/50 border border-[#CD7F32]/15/50"
                >
                  <div className="w-6 h-6 rounded-full bg-[#8B0000]/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Star className="h-3 w-3 text-[#8B0000]" />
                  </div>
                  <p className="text-sm text-[#A97142]">{tip}</p>
                </motion.div>
              ))}
            </div>

            <Link href="/score">
              <Button 
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90 py-6 text-lg"
                data-testid="button-start-practice"
              >
                <Mic className="h-5 w-5 mr-2" />
                Start Practice Session
              </Button>
            </Link>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gradient-to-b from-[#0A0A0F] to-[#1A1A2F]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
            <Target className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-2">
            Practice Arena
          </h1>
          <p className="text-[#A97142]/80 text-sm">
            Train with AI before meeting real people
          </p>
        </div>

        <div className="luxury-card p-6 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-medium text-white">Progress to Real Dates</h3>
            <span className="text-sm text-[#8B0000]">
              {sessionsCompleted}/{sessionsRequired}
            </span>
          </div>
          
          <div className="flex gap-2 mb-4">
            {[...Array(sessionsRequired)].map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-3 rounded-full ${
                  idx < sessionsCompleted 
                    ? "bg-gradient-to-r from-[#8B0000] to-[#DC143C]" 
                    : "bg-[#1a0b0c]"
                }`}
              />
            ))}
          </div>

          {canUnlockHumanDates ? (
            <div className="flex items-center gap-2 text-green-400 text-sm">
              <Check className="h-4 w-4" />
              <span>Human speed dates unlocked!</span>
            </div>
          ) : (
            <p className="text-sm text-[#A97142]/60">
              Complete {sessionsRequired - sessionsCompleted} more practice session{sessionsRequired - sessionsCompleted !== 1 ? "s" : ""} to unlock real speed dates
            </p>
          )}
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => setShowPreCoaching(true)}
          className="luxury-card p-6 cursor-pointer border-[#8B0000]/30 hover:border-[#8B0000]/50 transition-all mb-6"
          data-testid="card-start-practice"
        >
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
              <Mic className="h-7 w-7 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-medium text-white mb-1">
                AI Speed Date Practice
              </h3>
              <p className="text-sm text-[#A97142]/80">
                Saphira will coach you, then role-play a speed date
              </p>
            </div>
            <Play className="h-6 w-6 text-[#8B0000]" />
          </div>
        </motion.div>

        {canUnlockHumanDates && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Link href="/speed-dates">
              <div className="luxury-card p-6 cursor-pointer bg-gradient-to-r from-green-900/30 to-emerald-900/30 border-green-500/30 hover:border-green-500/50 transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-green-500/20 flex items-center justify-center">
                    <Heart className="h-7 w-7 text-green-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-medium text-white">
                        Real Speed Dates
                      </h3>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-500/20 text-green-400">
                        UNLOCKED
                      </span>
                    </div>
                    <p className="text-sm text-[#A97142]/80">
                      Meet real people matched to your personality
                    </p>
                  </div>
                  <ChevronRight className="h-6 w-6 text-green-400" />
                </div>
              </div>
            </Link>
          </motion.div>
        )}

        {!canUnlockHumanDates && (
          <div className="luxury-card p-6 opacity-50 cursor-not-allowed">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-[#1a0b0c] flex items-center justify-center">
                <Lock className="h-6 w-6 text-[#A97142]/60" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-medium text-[#A97142]/80">
                  Real Speed Dates
                </h3>
                <p className="text-sm text-[#A97142]/60">
                  Complete {sessionsRequired} practice sessions to unlock
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 text-center">
          <Link href="/journey" className="text-[#A97142]/80 hover:text-white text-sm transition-colors">
            ← Back to Journey
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
