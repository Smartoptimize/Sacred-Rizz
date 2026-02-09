import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Crown, Flame, TrendingUp, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useSEO } from "@/hooks/useSEO";
import type { User } from "@shared/schema";

import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";

type Period = "all" | "weekly" | "daily";

export default function Leaderboard() {
  const [period, setPeriod] = useState<Period>("all");
  useSEO('/leaderboard');
  
  const { data: users = [], isLoading } = useQuery<User[]>({
    queryKey: ["/api/leaderboard", period],
    queryFn: async () => {
      const res = await fetch(`/api/leaderboard/${period}`);
      if (!res.ok) throw new Error("Failed to fetch leaderboard");
      return res.json();
    },
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="h-6 w-6 text-yellow-400" />;
    if (rank === 2) return <Medal className="h-6 w-6 text-gray-300" />;
    if (rank === 3) return <Medal className="h-6 w-6 text-amber-600" />;
    return <span className="text-gray-500 font-mono w-6 text-center">{rank}</span>;
  };

  const getRankStyle = (rank: number) => {
    if (rank === 1) return "bg-gradient-to-r from-yellow-500/20 to-amber-500/10 border-yellow-500/30";
    if (rank === 2) return "bg-gradient-to-r from-gray-400/20 to-gray-500/10 border-gray-400/30";
    if (rank === 3) return "bg-gradient-to-r from-amber-600/20 to-amber-700/10 border-amber-600/30";
    return "bg-white/5 border-white/10 hover:bg-white/10";
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={crownImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(245, 158, 11, 0.25) 0%, transparent 50%)' }}
          animate={{ opacity: [0.5, 0.9, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(255,215,0,0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">The Most Desired</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper mb-1">Where legends rise and hearts surrender...</p>
            <p className="text-white/50 text-xs sm:text-sm max-w-md">See who's earning the most XP and AP. Compete for the top spot daily, weekly, or all-time. Practice more to climb the ranks!</p>
          </div>
        </div>
      </motion.div>
      
      <div className="flex justify-center sm:justify-end mb-4 sm:mb-6">
        <div className="flex gap-2 overflow-x-auto">
          <Button
            data-testid="button-period-all"
            variant={period === "all" ? "default" : "outline"}
            onClick={() => setPeriod("all")}
            className={`btn-luxury text-sm ${period === "all" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <TrendingUp className="h-4 w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">All Time</span>
            <span className="sm:hidden">All</span>
          </Button>
          <Button
            data-testid="button-period-weekly"
            variant={period === "weekly" ? "default" : "outline"}
            onClick={() => setPeriod("weekly")}
            className={`btn-luxury text-sm ${period === "weekly" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <Calendar className="h-4 w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Weekly</span>
            <span className="sm:hidden">Week</span>
          </Button>
          <Button
            data-testid="button-period-daily"
            variant={period === "daily" ? "default" : "outline"}
            onClick={() => setPeriod("daily")}
            className={`btn-luxury text-sm ${period === "daily" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <Clock className="h-4 w-4 mr-1 sm:mr-2" />
            <span className="hidden sm:inline">Daily</span>
            <span className="sm:hidden">Day</span>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-indigo-400"
          >
            <Flame className="h-6 w-6 animate-bounce" />
            <span className="italic">Revealing who captivates...</span>
          </motion.div>
        </div>
      ) : users.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Trophy className="h-16 w-16 mx-auto mb-4 opacity-20" />
          <p className="italic">The stage awaits someone magnetic...</p>
        </div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={period}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-3"
          >
            {users.map((user, index) => (
              <motion.a
                key={user.id}
                href={`/profile/${user.id}`}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                data-testid={`row-leaderboard-${index + 1}`}
                className={`flex items-center gap-4 p-4 rounded-xl border transition-all cursor-pointer ${getRankStyle(index + 1)}`}
              >
                <div className="flex items-center justify-center w-8">
                  {getRankIcon(index + 1)}
                </div>
                
                <Avatar className="h-12 w-12 border-2 border-white/20">
                  <AvatarImage src={user.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-[#6366F1] text-white">
                    {(user.firstName?.[0] || user.email?.[0] || "?").toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <p className="font-semibold text-white">
                    {user.username || user.firstName || "Anonymous"}
                  </p>
                  <p className="text-sm text-gray-400">
                    Level {user.level} • {user.title}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-2xl font-bold bg-gradient-to-r from-[#6366F1] to-indigo-400 bg-clip-text text-transparent">
                    {user.highestScore}
                  </p>
                  <p className="text-xs text-gray-500">Highest Score</p>
                </div>

                {user.streak && user.streak > 0 && (
                  <div className="flex items-center gap-1 bg-orange-500/20 px-3 py-1 rounded-full">
                    <Flame className="h-4 w-4 text-orange-400" />
                    <span className="text-orange-400 font-semibold">{user.streak}</span>
                  </div>
                )}
              </motion.a>
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
