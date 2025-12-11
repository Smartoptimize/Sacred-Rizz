import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  Mic, Trophy, Activity, Users, Swords, Flame, Zap, 
  TrendingUp, Star, Target
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import type { User, Activity as ActivityType, RizzScore } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();

  const { data: leaderboard = [] } = useQuery<User[]>({
    queryKey: ["/api/leaderboard/daily"],
    queryFn: async () => {
      const res = await fetch("/api/leaderboard/daily");
      return res.json();
    },
  });

  const { data: feed = [] } = useQuery<(ActivityType & { user: User })[]>({
    queryKey: ["/api/feed/global"],
    queryFn: async () => {
      const res = await fetch("/api/feed/global");
      return res.json();
    },
  });

  const { data: publicScores = [] } = useQuery<(RizzScore & { user: User })[]>({
    queryKey: ["/api/scores/public"],
    queryFn: async () => {
      const res = await fetch("/api/scores/public");
      return res.json();
    },
  });

  return (
    <div className="p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-4xl font-display font-semibold mb-3 text-gradient-warm text-shadow-glow">
          The night awaits, {user?.username || user?.firstName || "beautiful"}
        </h1>
        <p className="text-gray-400 italic-whisper text-lg">Let your voice work its magic...</p>
      </motion.div>

      <div className="grid lg:grid-cols-4 gap-4 mb-8">
        <StatCard 
          icon={<Zap className="h-6 w-6 text-yellow-400" />}
          label="XP"
          value={user?.xp?.toLocaleString() || "0"}
          subtext={`Level ${user?.level || 1}`}
        />
        <StatCard 
          icon={<Star className="h-6 w-6 text-[#F04D98]" />}
          label="Best Score"
          value={user?.highestScore?.toString() || "0"}
          subtext="Sacred Rizz"
        />
        <StatCard 
          icon={<Flame className="h-6 w-6 text-orange-400" />}
          label="Streak"
          value={user?.streak?.toString() || "0"}
          subtext="days"
        />
        <StatCard 
          icon={<Target className="h-6 w-6 text-purple-400" />}
          label="Sessions"
          value={user?.totalSessions?.toString() || "0"}
          subtext="completed"
        />
      </div>

      <div className="mb-8">
        <Link href="/score">
          <a data-testid="button-start-session">
            <motion.div
              whileHover={{ scale: 1.02, boxShadow: "0 0 40px rgba(240, 77, 152, 0.4)" }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden bg-gradient-to-r from-[#F04D98] via-rose-500 to-amber-500 p-6 rounded-2xl flex items-center justify-between cursor-pointer"
            >
              <motion.div 
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent"
                animate={{ x: ["-100%", "100%"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              <div className="relative z-10">
                <h2 className="text-2xl font-bold mb-1">Begin the Ritual</h2>
                <p className="text-white/90">Let Saphira trace your voice and ignite your charm</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="relative z-10"
              >
                <Mic className="h-12 w-12 text-white" />
              </motion.div>
            </motion.div>
          </a>
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <QuickAction 
          href="/gamification" 
          icon={<Zap className="h-8 w-8" />}
          title="Tonight's Temptations"
          description="Claim your rewards"
          color="#F59E0B"
        />
        <QuickAction 
          href="/leaderboard" 
          icon={<Trophy className="h-8 w-8" />}
          title="The Elite"
          description="Who has the magic?"
          color="#F04D98"
        />
        <QuickAction 
          href="/challenges" 
          icon={<Swords className="h-8 w-8" />}
          title="Intimate Duels"
          description="Test your allure"
          color="#8B5CF6"
        />
        <QuickAction 
          href="/clubs" 
          icon={<Users className="h-8 w-8" />}
          title="Inner Circle"
          description="Find your tribe"
          color="#EC4899"
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="card-seductive bg-silk p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-display font-semibold flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-[#F04D98] animate-candlelight" />
              Tonight's Most Irresistible
            </h3>
            <Link href="/leaderboard">
              <a className="text-sm text-[#F04D98] hover:underline">View All</a>
            </Link>
          </div>
          
          {leaderboard.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No scores today yet. Be the first!</p>
          ) : (
            <div className="space-y-3">
              {leaderboard.slice(0, 5).map((u, i) => (
                <div 
                  key={u.id} 
                  data-testid={`leaderboard-row-${i}`}
                  className="flex items-center gap-3 p-2 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <span className="w-6 text-center font-bold text-gray-400">{i + 1}</span>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={u.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-[#F04D98] text-white text-sm">
                      {(u.firstName?.[0] || "?").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <span className="flex-1 font-medium">{u.username || u.firstName || "Anonymous"}</span>
                  <span className="text-[#F04D98] font-bold">{u.highestScore}</span>
                </div>
              ))}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="card-seductive bg-candlelight p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-display font-semibold flex items-center gap-2">
              <Activity className="h-5 w-5 text-purple-400 animate-candlelight" />
              Recent Activity
            </h3>
            <Link href="/feed">
              <a className="text-sm text-[#F04D98] hover:underline">View All</a>
            </Link>
          </div>

          {feed.length === 0 ? (
            <p className="text-gray-400 text-center py-8">No activity yet. Start a session!</p>
          ) : (
            <div className="space-y-3">
              {feed.slice(0, 5).map((activity) => (
                <div 
                  key={activity.id}
                  data-testid={`feed-item-${activity.id}`}
                  className="flex items-center gap-3 p-2 rounded-lg"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={activity.user.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-purple-500 text-white text-sm">
                      {(activity.user.firstName?.[0] || "?").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm">
                      <strong>{activity.user.username || activity.user.firstName}</strong>
                      {" "}
                      {activity.type === "score" && `scored ${(activity.metadata as any)?.score}`}
                      {activity.type === "follow" && "followed someone"}
                      {activity.type === "challenge" && "issued a duel"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, subtext }: { icon: React.ReactNode; label: string; value: string; subtext: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02, boxShadow: "0 0 30px rgba(240, 77, 152, 0.15)" }}
      className="card-seductive bg-silk p-4 hover-caress"
    >
      <div className="flex items-center gap-3 mb-2">
        {icon}
        <span className="text-gray-400 text-sm font-body">{label}</span>
      </div>
      <p className="text-2xl font-display font-semibold">{value}</p>
      <p className="text-xs text-gray-500 italic-whisper">{subtext}</p>
    </motion.div>
  );
}

function QuickAction({ href, icon, title, description, color }: { href: string; icon: React.ReactNode; title: string; description: string; color: string }) {
  return (
    <Link href={href}>
      <a data-testid={`quick-action-${title.toLowerCase().replace(/\s/g, "-")}`}>
        <motion.div
          whileHover={{ scale: 1.02, boxShadow: `0 0 40px ${color}30` }}
          whileTap={{ scale: 0.98 }}
          className="card-seductive bg-candlelight p-5 cursor-pointer hover-caress"
        >
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center mb-3 glow-merlot"
            style={{ backgroundColor: `${color}20`, color }}
          >
            {icon}
          </div>
          <h3 className="font-display font-semibold mb-1">{title}</h3>
          <p className="text-sm text-gray-400 italic-whisper">{description}</p>
        </motion.div>
      </a>
    </Link>
  );
}
