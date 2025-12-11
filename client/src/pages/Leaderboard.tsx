import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Trophy, Medal, Crown, Flame, TrendingUp, Calendar, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import type { User } from "@shared/schema";

type Period = "all" | "weekly" | "daily";

export default function Leaderboard() {
  const [period, setPeriod] = useState<Period>("all");
  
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
    <div className="max-w-4xl mx-auto p-6">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Trophy className="h-8 w-8 text-amber-400" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white via-rose-200 to-amber-300 bg-clip-text text-transparent">The Most Desired</h1>
        </div>
        
        <div className="flex gap-2">
          <Button
            data-testid="button-period-all"
            variant={period === "all" ? "default" : "outline"}
            onClick={() => setPeriod("all")}
            className={period === "all" ? "bg-[#F04D98]" : ""}
          >
            <TrendingUp className="h-4 w-4 mr-2" />
            All Time
          </Button>
          <Button
            data-testid="button-period-weekly"
            variant={period === "weekly" ? "default" : "outline"}
            onClick={() => setPeriod("weekly")}
            className={period === "weekly" ? "bg-[#F04D98]" : ""}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Weekly
          </Button>
          <Button
            data-testid="button-period-daily"
            variant={period === "daily" ? "default" : "outline"}
            onClick={() => setPeriod("daily")}
            className={period === "daily" ? "bg-[#F04D98]" : ""}
          >
            <Clock className="h-4 w-4 mr-2" />
            Daily
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-rose-400"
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
                  <AvatarFallback className="bg-[#F04D98] text-white">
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
                  <p className="text-2xl font-bold bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">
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
