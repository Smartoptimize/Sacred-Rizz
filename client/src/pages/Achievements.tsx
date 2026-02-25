import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Trophy, Lock, Star, Sparkles, Award, Crown, Flame, Target, Zap } from "lucide-react";
import { Progress } from "@/components/ui/progress";

import phoenixImage from "@assets/generated_images/golden_phoenix_rising_flames.png";
import crystalImage from "@assets/generated_images/glowing_purple_crystal_orb.png";
import moonImage from "@assets/generated_images/moonlit_profile_silhouette_rare.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";

const RARITY_IMAGES: Record<string, string> = {
  common: roseImage,
  uncommon: moonImage,
  rare: crystalImage,
  epic: crownImage,
  legendary: phoenixImage,
};

interface Achievement {
  id: number;
  code: string;
  title: string;
  description: string;
  icon: string;
  rarity: string;
  xpReward: number;
}

interface UserAchievement {
  id: number;
  achievementId: number;
  userId: string;
  unlockedAt: string;
  achievement?: Achievement;
}

const RARITY_COLORS: Record<string, { bg: string; border: string; text: string; glow: string }> = {
  common: { bg: "from-[#3D0808]/30 to-[#1a0b0c]/30", border: "border-[#CD7F32]/30/50", text: "text-[#A97142]", glow: "" },
  uncommon: { bg: "from-green-600/30 to-green-700/30", border: "border-green-500/50", text: "text-green-400", glow: "shadow-green-500/20" },
  rare: { bg: "from-[#DC143C]/30 to-[#8B0000]/30", border: "border-[#DC143C]/50", text: "text-[#DC143C]", glow: "shadow-[#DC143C]/30" },
  epic: { bg: "from-[#8B0000]/30 to-[#6B0000]/30", border: "border-[#8B0000]/50", text: "text-[#DC143C]", glow: "shadow-[#8B0000]/40" },
  legendary: { bg: "from-[#CD7F32]/30 to-yellow-600/30", border: "border-yellow-500/50", text: "text-yellow-400", glow: "shadow-yellow-500/50" },
};

const RARITY_ORDER = ["common", "uncommon", "rare", "epic", "legendary"];

export default function Achievements() {
  const { user } = useAuth();

  const { data: allAchievements, isLoading: loadingAll } = useQuery<Achievement[]>({
    queryKey: ["/api/achievements"],
    queryFn: async () => {
      const res = await fetch("/api/achievements", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: userAchievements, isLoading: loadingUser } = useQuery<UserAchievement[]>({
    queryKey: ["/api/achievements/user", user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      const res = await fetch(`/api/achievements/user/${user.id}`, { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
    enabled: !!user?.id,
  });

  const isLoading = loadingAll || loadingUser;

  const unlockedIds = new Set(userAchievements?.map(ua => ua.achievementId) || []);
  
  const groupedByRarity = RARITY_ORDER.reduce((acc, rarity) => {
    acc[rarity] = (allAchievements || []).filter(a => a.rarity === rarity);
    return acc;
  }, {} as Record<string, Achievement[]>);

  const totalAchievements = allAchievements?.length || 0;
  const unlockedCount = unlockedIds.size;
  const progress = totalAchievements > 0 ? (unlockedCount / totalAchievements) * 100 : 0;

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 text-[#DC143C]"
        >
          <Trophy className="h-6 w-6 animate-bounce" />
          <span className="italic">Unveiling your trophies...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 max-w-6xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-44 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={phoenixImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(205, 127, 50, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(205, 127, 50, 0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Sacred Badges</h1>
            <p className="text-white/70 text-sm sm:text-lg italic-whisper">Trophies of seduction... earned through mastery</p>
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="luxury-card p-4 sm:p-6 mb-6 sm:mb-8"
      >
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <div>
            <p className="text-xl sm:text-2xl font-bold font-display text-glow-strong">{unlockedCount} / {totalAchievements}</p>
            <p className="text-xs sm:text-sm text-[#A97142]/80">Unlocked</p>
          </div>
          <div className="text-right">
            <p className="text-xl sm:text-2xl font-bold text-[#8B0000] text-glow-strong">{Math.round(progress)}%</p>
            <p className="text-xs sm:text-sm text-[#A97142]/80">Complete</p>
          </div>
        </div>
        <Progress value={progress} className="h-2 sm:h-3 bg-white/10" />
        
        <div className="flex flex-wrap justify-between gap-2 mt-3 sm:mt-4 text-[10px] sm:text-xs text-[#A97142]/80">
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#3D0808]" /> Common
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-green-400" /> Uncommon
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#DC143C]" /> Rare
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-[#8B0000]" /> Epic
          </span>
          <span className="flex items-center gap-1">
            <div className="w-2 h-2 rounded-full bg-yellow-400" /> Legendary
          </span>
        </div>
      </motion.div>

      {RARITY_ORDER.map((rarity, rarityIndex) => {
        const achievements = groupedByRarity[rarity];
        if (!achievements?.length) return null;

        return (
          <motion.div
            key={rarity}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + rarityIndex * 0.1 }}
            className="mb-8"
          >
            <h2 className={`text-xl font-semibold mb-4 capitalize flex items-center gap-2 ${RARITY_COLORS[rarity].text}`}>
              {rarity === "legendary" && <Crown className="h-5 w-5" />}
              {rarity === "epic" && <Star className="h-5 w-5" />}
              {rarity === "rare" && <Zap className="h-5 w-5" />}
              {rarity === "uncommon" && <Award className="h-5 w-5" />}
              {rarity === "common" && <Target className="h-5 w-5" />}
              {rarity}
              <span className="text-sm font-normal text-[#A97142]/60 ml-2">
                ({achievements.filter(a => unlockedIds.has(a.id)).length}/{achievements.length})
              </span>
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {achievements.map((achievement, index) => {
                const isUnlocked = unlockedIds.has(achievement.id);
                const colors = RARITY_COLORS[rarity];
                const userAchievement = userAchievements?.find(ua => ua.achievementId === achievement.id);
                const rarityImage = RARITY_IMAGES[rarity];

                return (
                  <motion.div
                    key={achievement.id}
                    data-testid={`achievement-${achievement.code}`}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.05 }}
                    whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(139, 0, 0, 0.2)" }}
                    className={`relative overflow-hidden h-44 ${
                      isUnlocked ? "" : "opacity-60 grayscale"
                    }`}
                    style={{ borderRadius: '20px' }}
                  >
                    <img src={rarityImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0505]/95 via-[#0A0505]/60 to-[#0A0505]/30" />
                    
                    <motion.div
                      className="absolute inset-0"
                      style={{ background: `radial-gradient(circle at 50% 80%, ${rarity === 'legendary' ? 'rgba(205, 127, 50, 0.2)' : rarity === 'epic' ? 'rgba(139, 0, 0, 0.2)' : 'rgba(220, 20, 60, 0.15)'} 0%, transparent 50%)` }}
                      animate={{ opacity: [0.4, 0.7, 0.4] }}
                      transition={{ duration: 3, repeat: Infinity }}
                    />

                    {!isUnlocked && (
                      <div className="absolute top-3 right-3 z-20">
                        <Lock className="h-5 w-5 text-[#A97142]/80" />
                      </div>
                    )}

                    <div className="relative z-10 h-full flex flex-col justify-end p-4 text-center">
                      <div className={`text-3xl mb-2 ${isUnlocked ? "" : "filter grayscale"}`}>
                        {achievement.icon}
                      </div>
                      <h3 className="font-display font-semibold text-sm mb-1 text-white text-shadow-glow">{achievement.title}</h3>
                      <p className="text-xs text-[#A97142] italic-whisper mb-1 line-clamp-2">{achievement.description}</p>
                      
                      <div className={`text-xs ${colors.text} font-medium`}>
                        +{achievement.xpReward} XP
                      </div>

                      {isUnlocked && userAchievement && (
                        <p className="text-xs text-[#A97142]/80 mt-1">
                          Unlocked {new Date(userAchievement.unlockedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>

                    {isUnlocked && rarity === "legendary" && (
                      <motion.div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: "linear-gradient(45deg, transparent 40%, rgba(205,127,50,0.15) 50%, transparent 60%)",
                          backgroundSize: "200% 200%",
                          borderRadius: '20px',
                        }}
                        animate={{
                          backgroundPosition: ["0% 0%", "100% 100%", "0% 0%"],
                        }}
                        transition={{
                          duration: 3,
                          repeat: Infinity,
                          ease: "linear",
                        }}
                      />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        );
      })}

      {totalAchievements === 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <Sparkles className="h-16 w-16 text-[#A97142]/50 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-[#A97142]/80 mb-2">No Achievements Yet</h3>
          <p className="text-[#A97142]/60">Complete practice sessions to start unlocking achievements!</p>
        </motion.div>
      )}
    </div>
  );
}
