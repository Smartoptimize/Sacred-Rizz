import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import {
  Zap, Flame, Star, Trophy, Gift, Crown, Sparkles, Target,
  Shield, Clock, TrendingUp, Award, Sword, ChevronRight, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { InviteModal } from "@/components/InviteModal";

import giftImage from "@assets/generated_images/satin_ribbon_gift_unwrapping.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import phoenixImage from "@assets/generated_images/golden_phoenix_rising_flames.png";
import starsImage from "@assets/generated_images/reaching_for_stars_silhouette.png";
import fireImage from "@assets/generated_images/fire_reflected_in_eyes.png";
import hourglassImage from "@assets/generated_images/golden_hourglass_flowing_sand.png";
import energyImage from "@assets/generated_images/golden_lightning_velvet_energy.png";

interface GameStatus {
  level: number;
  xp: number;
  xpToNextLevel: number;
  totalXp: number;
  ap: number;
  streak: number;
  longestStreak: number;
  currentCombo: number;
  highestCombo: number;
  totalSessions: number;
  highestScore: number;
  perfectScores: number;
  prestigeLevel: number;
  godModeActive: boolean;
  godModeExpires: string | null;
  dailyBonusAvailable: boolean;
  dailyBonusDay: number;
  activePowerUps: any[];
  quests: any[];
}

interface ReferralStats {
  totalReferrals: number;
  pendingReferrals: number;
  completedReferrals: number;
  totalXpEarned: number;
  totalApEarned: number;
  rewardPerReferral: { xp: number; ap: number };
}

export default function Gamification() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showGodModeModal, setShowGodModeModal] = useState(false);
  const [showInviteModal, setShowInviteModal] = useState(false);

  const { data: gameStatus, isLoading } = useQuery<GameStatus>({
    queryKey: ["/api/game/status"],
    queryFn: async () => {
      const res = await fetch("/api/game/status", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch");
      return res.json();
    },
  });

  const { data: referralStats } = useQuery<ReferralStats>({
    queryKey: ["/api/referral/stats"],
    queryFn: async () => {
      const res = await fetch("/api/referral/stats", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch referral stats");
      return res.json();
    },
  });

  const claimDailyMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/game/daily-reward"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const activateGodModeMutation = useMutation({
    mutationFn: (hours: number) => apiRequest("POST", "/api/game/god-mode", { durationHours: hours }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setShowGodModeModal(false);
    },
  });

  const claimQuestMutation = useMutation({
    mutationFn: (questId: number) => apiRequest("POST", `/api/game/quests/${questId}/claim`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/game/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 text-[#DC143C]"
        >
          <Sparkles className="h-6 w-6 animate-bounce" />
          <span className="italic">Preparing your temptations...</span>
        </motion.div>
      </div>
    );
  }

  if (!gameStatus) {
    return (
      <div className="text-center py-20 text-[#A97142]/80">
        <Sparkles className="h-16 w-16 mx-auto mb-4 opacity-20" />
        <p className="italic">Something irresistible is brewing... try again</p>
      </div>
    );
  }

  const xpProgress = (gameStatus.xp / gameStatus.xpToNextLevel) * 100;

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-44 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={giftImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(245, 158, 11, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(245, 158, 11, 0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Tonight's Temptations</h1>
            <p className="text-white/70 text-sm sm:text-lg italic-whisper">Indulge in your rewards... you've earned them</p>
          </div>
        </div>
      </motion.div>

      {/* God Mode Banner */}
      {gameStatus.godModeActive && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-6 bg-gradient-to-r from-[#A97142]/20 via-[#CD7F32]/20 to-[#A97142]/20 border border-[#CD7F32]/50 rounded-2xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="text-3xl animate-pulse">⚡👑⚡</div>
            <div>
              <h3 className="font-bold text-yellow-400">DIVINE PRESENCE ACTIVATED</h3>
              <p className="text-sm text-yellow-300/70 italic">Your aura is irresistible. 2x everything.</p>
            </div>
          </div>
          <div className="text-right text-sm text-yellow-300/70">
            Expires: {gameStatus.godModeExpires ? new Date(gameStatus.godModeExpires).toLocaleString() : "Never"}
          </div>
        </motion.div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {/* Level & XP Card */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="col-span-2 luxury-card p-4 sm:p-6"
        >
          <div className="flex items-center justify-between mb-3 sm:mb-4">
            <div className="flex items-center gap-2 sm:gap-3">
              <motion.div 
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#8B0000] flex items-center justify-center text-lg sm:text-2xl font-bold glow-pulse"
                animate={{ boxShadow: ['0 0 20px rgba(139, 0, 0, 0.3)', '0 0 40px rgba(139, 0, 0, 0.5)', '0 0 20px rgba(139, 0, 0, 0.3)'] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {gameStatus.level}
              </motion.div>
              <div>
                <p className="text-xs sm:text-sm text-[#A97142]/80">Level</p>
                <p className="text-xl sm:text-2xl font-bold text-glow-strong">{gameStatus.level}</p>
                {gameStatus.prestigeLevel > 0 && (
                  <p className="text-xs text-yellow-400">Prestige {gameStatus.prestigeLevel}</p>
                )}
              </div>
            </div>
            <div className="text-right">
              <p className="text-xs sm:text-sm text-[#A97142]/80">Total XP</p>
              <p className="text-lg sm:text-xl font-bold text-[#8B0000]">{gameStatus.totalXp.toLocaleString()}</p>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-xs sm:text-sm">
              <span className="text-[#A97142]/80">Progress to Level {gameStatus.level + 1}</span>
              <span className="text-[#8B0000]">{gameStatus.xp} / {gameStatus.xpToNextLevel}</span>
            </div>
            <Progress value={xpProgress} className="h-2 sm:h-3 bg-[#120808]/10" />
          </div>
        </motion.div>

        {/* AP Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="luxury-card p-3 sm:p-6"
        >
          <div className="flex items-center gap-2 mb-1 sm:mb-2">
            <Star className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-400" />
            <span className="text-xs sm:text-sm text-[#A97142]/80">AP</span>
          </div>
          <p className="text-xl sm:text-3xl font-bold text-yellow-400 text-glow-strong">{gameStatus.ap.toLocaleString()}</p>
          <p className="text-[10px] sm:text-xs text-[#A97142]/60 mt-1 hidden sm:block">Spend on power-ups</p>
        </motion.div>

        {/* Streak Card */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="luxury-card p-3 sm:p-6"
        >
          <div className="flex items-center gap-2 mb-1 sm:mb-2">
            <Flame className="h-5 w-5 sm:h-6 sm:w-6 text-orange-400" />
            <span className="text-xs sm:text-sm text-[#A97142]/80">Streak</span>
          </div>
          <p className="text-xl sm:text-3xl font-bold text-orange-400 text-glow-strong">{gameStatus.streak} days</p>
          <p className="text-[10px] sm:text-xs text-[#A97142]/60 mt-1">Best: {gameStatus.longestStreak}</p>
        </motion.div>
      </div>

      {/* Daily Reward & Combo */}
      <div className="grid md:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
        {/* Daily Reward */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="luxury-card p-4 sm:p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <Gift className="h-5 w-5 text-[#8B0000]" />
              Daily Reward
            </h3>
            <span className="text-sm text-[#A97142]/80">Day {gameStatus.dailyBonusDay + 1} of 7</span>
          </div>
          
          <div className="flex justify-between mb-4">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <div
                key={day}
                className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold ${
                  day <= gameStatus.dailyBonusDay
                    ? "bg-[#8B0000] text-white"
                    : day === gameStatus.dailyBonusDay + 1 && gameStatus.dailyBonusAvailable
                    ? "bg-[#CD7F32] text-black animate-pulse"
                    : "bg-[#120808]/10 text-[#A97142]/80"
                }`}
              >
                {day === 7 ? "🎁" : day}
              </div>
            ))}
          </div>
          
          <Button
            data-testid="button-claim-daily"
            onClick={() => claimDailyMutation.mutate()}
            disabled={!gameStatus.dailyBonusAvailable || claimDailyMutation.isPending}
            className={`w-full ${gameStatus.dailyBonusAvailable ? "bg-[#8B0000]" : "bg-[#3D0808]"}`}
          >
            {claimDailyMutation.isPending ? "Claiming..." : gameStatus.dailyBonusAvailable ? "Claim Reward!" : "Already Claimed Today"}
          </Button>
        </motion.div>

        {/* Combo Tracker */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-[#120808]/5 border border-white/10 rounded-2xl p-6"
        >
          <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-[#DC143C]" />
            Combo Multiplier
          </h3>
          
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-4xl font-bold text-[#DC143C]">{gameStatus.currentCombo}x</p>
              <p className="text-sm text-[#A97142]/80">Current Combo</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-[#A97142]/80">{gameStatus.highestCombo}x</p>
              <p className="text-sm text-[#A97142]/80">Best Combo</p>
            </div>
          </div>
          
          <div className="grid grid-cols-5 gap-2">
            {[1, 3, 5, 10, 25].map((threshold) => (
              <div
                key={threshold}
                className={`text-center p-2 rounded ${
                  gameStatus.currentCombo >= threshold ? "bg-[#8B0000]/30" : "bg-[#120808]/5"
                }`}
              >
                <p className="text-sm font-bold">{threshold}x</p>
                <p className="text-xs text-[#A97142]/80">
                  {threshold === 1 ? "1.0x" : threshold === 3 ? "1.25x" : threshold === 5 ? "1.5x" : threshold === 10 ? "2x" : "3x"}
                </p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Quests Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-[#120808]/5 border border-white/10 rounded-2xl p-6 mb-8"
      >
        <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
          <Target className="h-5 w-5 text-green-400" />
          Daily Quests
        </h3>
        
        <div className="space-y-3">
          {gameStatus.quests.filter(q => q.type === "daily").map((quest) => (
            <div
              key={quest.id}
              data-testid={`quest-${quest.id}`}
              className="flex items-center justify-between p-4 bg-[#120808]/5 rounded-xl"
            >
              <div className="flex items-center gap-4">
                <div className="text-2xl">{quest.icon}</div>
                <div>
                  <p className="font-medium">{quest.title}</p>
                  <p className="text-sm text-[#A97142]/80">{quest.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-[#8B0000]">+{quest.xpReward} XP</p>
                  <p className="text-xs text-yellow-400">+{quest.apReward} AP</p>
                </div>
                {quest.completed && !quest.claimed ? (
                  <Button
                    size="sm"
                    onClick={() => claimQuestMutation.mutate(quest.id)}
                    className="bg-green-500"
                  >
                    Claim
                  </Button>
                ) : quest.claimed ? (
                  <span className="text-green-400 text-sm">Claimed!</span>
                ) : (
                  <span className="text-[#A97142]/80 text-sm">{quest.progress}/{quest.requirement}</span>
                )}
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Referral Rewards Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="relative overflow-hidden glow-border mb-6"
        style={{ borderRadius: '24px' }}
      >
        <img src={giftImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#0A0505]/95 via-[#0A0505]/85 to-[#0A0505]/75" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 70% 30%, rgba(245, 158, 11, 0.2) 0%, transparent 50%)' }}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        <div className="relative z-10 p-6">
          <h3 className="text-xl font-display font-semibold flex items-center gap-2 mb-4 text-glow">
            <Users className="h-5 w-5 text-#CD7F32" />
            Referral Rewards
          </h3>
          
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="luxury-card p-4 text-center">
              <p className="text-3xl font-display font-bold text-glow">{referralStats?.totalReferrals || 0}</p>
              <p className="text-xs text-[#A97142]/80 italic-whisper">Friends Invited</p>
            </div>
            <div className="luxury-card p-4 text-center">
              <p className="text-3xl font-display font-bold text-#CD7F32">{referralStats?.totalXpEarned || 0}</p>
              <p className="text-xs text-[#A97142]/80 italic-whisper">XP Earned</p>
            </div>
            <div className="luxury-card p-4 text-center">
              <p className="text-3xl font-display font-bold text-[#DC143C]">{referralStats?.totalApEarned || 0}</p>
              <p className="text-xs text-[#A97142]/80 italic-whisper">AP Earned</p>
            </div>
          </div>
          
          <Button
            onClick={() => setShowInviteModal(true)}
            className="w-full bg-gradient-to-r from-[#8C5E32] via-#A97142 to-[#8C5E32] hover:from-[#A97142] hover:via-#CD7F32 hover:to-[#A97142] text-black font-display font-bold glow-pulse"
            data-testid="button-invite-friends-gamification"
          >
            <Gift className="w-4 h-4 mr-2" />
            Invite Friends - Earn {referralStats?.rewardPerReferral?.xp || 250} XP + {referralStats?.rewardPerReferral?.ap || 50} AP Each
          </Button>
        </div>
      </motion.div>

      {/* God Mode Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-[#2A0202]/30 to-[#2A0202]/30 border border-[#CD7F32]/30 rounded-2xl p-6"
      >
        <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
          <Crown className="h-5 w-5 text-yellow-400" />
          God Mode
        </h3>
        
        <div className="grid md:grid-cols-3 gap-4">
          <div className="bg-black/30 rounded-xl p-4 text-center">
            <p className="text-4xl mb-2">⚡</p>
            <p className="font-bold">2x XP</p>
            <p className="text-xs text-[#A97142]/80">Double all experience</p>
          </div>
          <div className="bg-black/30 rounded-xl p-4 text-center">
            <p className="text-4xl mb-2">💎</p>
            <p className="font-bold">2x AP</p>
            <p className="text-xs text-[#A97142]/80">Double all points</p>
          </div>
          <div className="bg-black/30 rounded-xl p-4 text-center">
            <p className="text-4xl mb-2">👑</p>
            <p className="font-bold">Exclusive</p>
            <p className="text-xs text-[#A97142]/80">God Mode badge</p>
          </div>
        </div>
        
        <div className="mt-4 flex gap-4">
          <Button
            data-testid="button-god-mode-24h"
            onClick={() => activateGodModeMutation.mutate(24)}
            disabled={gameStatus.godModeActive || gameStatus.ap < 500}
            className="flex-1 bg-gradient-to-r from-yellow-600 to-[#8C5E32] hover:from-[#CD7F32] hover:to-[#A97142]"
          >
            24 Hours - 500 AP
          </Button>
          <Button
            data-testid="button-god-mode-week"
            onClick={() => activateGodModeMutation.mutate(168)}
            disabled={gameStatus.godModeActive || gameStatus.ap < 2500}
            className="flex-1 bg-gradient-to-r from-[#A97142] to-orange-500 hover:from-[#CD7F32] hover:to-orange-400"
          >
            7 Days - 2500 AP
          </Button>
        </div>
      </motion.div>

      {/* Stats Summary */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
      >
        <ImageStatCard image={crownImage} label="Highest Score" value={gameStatus.highestScore} />
        <ImageStatCard image={starsImage} label="Perfect Scores" value={gameStatus.perfectScores} />
        <ImageStatCard image={hourglassImage} label="Total Sessions" value={gameStatus.totalSessions} />
        <ImageStatCard image={phoenixImage} label="Prestige Level" value={gameStatus.prestigeLevel} />
      </motion.div>

      <InviteModal open={showInviteModal} onOpenChange={setShowInviteModal} />
    </div>
  );
}

function ImageStatCard({ image, label, value }: { image: string; label: string; value: number }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(139, 0, 0, 0.2)" }}
      className="relative overflow-hidden h-28"
      style={{ borderRadius: '20px' }}
    >
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0505]/95 via-[#0A0505]/60 to-[#0A0505]/30" />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 80%, rgba(139, 0, 0, 0.15) 0%, transparent 50%)' }}
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end p-4 text-center">
        <p className="text-2xl font-display font-bold text-white text-shadow-glow">{value.toLocaleString()}</p>
        <p className="text-xs text-[#A97142] italic-whisper">{label}</p>
      </div>
    </motion.div>
  );
}
