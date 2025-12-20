import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  Mic, Trophy, Activity, Users, Swords, Flame, Zap, 
  TrendingUp, Star, Target, Gift, GraduationCap, Sparkles, Sun,
  Heart, Video, Compass, Eye, MessageCircle, Calendar
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { useToast } from "@/hooks/use-toast";
import { InviteModal } from "@/components/InviteModal";
import { apiRequest } from "@/lib/queryClient";
import type { User, Activity as ActivityType, RizzScore } from "@shared/schema";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import champagneImage from "@assets/generated_images/champagne_glass_elegant_fingers.png";
import energyImage from "@assets/generated_images/golden_lightning_velvet_energy.png";
import starsImage from "@assets/generated_images/reaching_for_stars_silhouette.png";
import fireImage from "@assets/generated_images/fire_reflected_in_eyes.png";
import hourglassImage from "@assets/generated_images/golden_hourglass_flowing_sand.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";

export default function Home() {
  const { user } = useAuth();
  const [showInviteModal, setShowInviteModal] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  useSEO('/');

  const { data: leaderboard = [] } = useQuery<User[]>({
    queryKey: ["/api/leaderboard/daily"],
    queryFn: async () => {
      const res = await fetch("/api/leaderboard/daily");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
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

  const { data: affirmations } = useQuery({
    queryKey: ["/api/spiritual/affirmations"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/affirmations", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const dailyAffirmation = affirmations?.[0] || null;

  const completeAffirmationMutation = useMutation({
    mutationFn: async (affirmationId: number) => {
      return apiRequest("POST", `/api/spiritual/affirmations/${affirmationId}/use`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spiritual/affirmations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Affirmation complete!", description: "+5 XP earned" });
    },
  });

  return (
    <div className="p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 sm:mb-8"
      >
        <h1 className="text-2xl sm:text-4xl font-display font-semibold mb-2 sm:mb-3 text-shimmer">
          Welcome back, {user?.username || user?.firstName || "beautiful"}
        </h1>
        <p className="text-gray-400 text-base sm:text-lg">
          Train your charisma with AI voice coaching. Level up your dating life.
        </p>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <ImageStatCard 
          image={energyImage}
          label="XP"
          value={user?.xp?.toLocaleString() || "0"}
          subtext={`Level ${user?.level || 1}`}
        />
        <ImageStatCard 
          image={starsImage}
          label="Best Score"
          value={user?.highestScore?.toString() || "0"}
          subtext="Sacred Rizz"
        />
        <ImageStatCard 
          image={fireImage}
          label="Streak"
          value={user?.streak?.toString() || "0"}
          subtext="days"
        />
        <ImageStatCard 
          image={hourglassImage}
          label="Sessions"
          value={user?.totalSessions?.toString() || "0"}
          subtext="completed"
        />
      </div>

      {/* Primary CTAs - Practice & Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6 sm:mb-8">
        <Link href="/score" data-testid="button-start-session">
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden cursor-pointer h-36 sm:h-44 glow-pulse"
            style={{ borderRadius: '24px' }}
          >
            <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
            <motion.div 
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(240, 77, 152, 0.3), transparent)', backgroundSize: '200% 100%' }}
              animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            />
            <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Mic className="h-4 w-4 text-[#F04D98]" />
                  <span className="text-xs uppercase tracking-wider text-[#F04D98]">Practice</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white text-glow-strong">Voice Training</h2>
                <p className="text-white/70 text-sm mt-1 hidden sm:block">Train with Saphira AI</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#F04D98]/30 backdrop-blur-sm flex items-center justify-center border border-[#F04D98]/50"
              >
                <Mic className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </motion.div>
            </div>
          </motion.div>
        </Link>

        <Link href="/speed-dates" data-testid="button-speed-dates">
          <motion.div
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="relative overflow-hidden cursor-pointer h-36 sm:h-44"
            style={{ borderRadius: '24px' }}
          >
            <img src={champagneImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
            <motion.div 
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.3), transparent)', backgroundSize: '200% 100%' }}
              animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
              transition={{ duration: 2.5, repeat: Infinity, ease: "linear" }}
            />
            <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-6">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <Video className="h-4 w-4 text-purple-400" />
                  <span className="text-xs uppercase tracking-wider text-purple-400">Live</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-display font-bold text-white text-glow-strong">Speed Dates</h2>
                <p className="text-white/70 text-sm mt-1 hidden sm:block">3-min video matches</p>
              </div>
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2.2, repeat: Infinity }}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-purple-500/30 backdrop-blur-sm flex items-center justify-center border border-purple-500/50"
              >
                <Heart className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
              </motion.div>
            </div>
          </motion.div>
        </Link>
      </div>

      {/* Feature Grid - Aligned with Navigation */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8">
        <QuickLinkCard 
          href="/feed" 
          icon={Activity}
          title="Feed"
          description="See what's happening"
          color="text-purple-400"
        />
        <QuickLinkCard 
          href="/leaderboard" 
          icon={Trophy}
          title="Ranks"
          description="Climb the leaderboard"
          color="text-amber-400"
        />
        <QuickLinkCard 
          href="/cosmic-identity" 
          icon={Eye}
          title="Cosmic ID"
          description="Discover your archetype"
          color="text-cyan-400"
        />
        <QuickLinkCard 
          href="/mentorship" 
          icon={GraduationCap}
          title="Mentors"
          description="Get expert guidance"
          color="text-rose-400"
        />
      </div>

      {dailyAffirmation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mb-6 sm:mb-8"
        >
          <div className="flex items-center gap-2 mb-3">
            <Sun className="w-5 h-5 text-amber-400" />
            <h3 className="text-lg font-display font-semibold text-white">Daily Habits</h3>
          </div>
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-600/20 to-orange-600/20 border border-amber-500/30 p-5"
          >
            <div className="text-center">
              <div className="text-3xl mb-3">✨</div>
              <p className="text-lg font-medium text-white italic mb-3">
                "{dailyAffirmation.text}"
              </p>
              <Badge className="bg-white/10 text-gray-300 mb-4">{dailyAffirmation.category}</Badge>
              <Button
                onClick={() => completeAffirmationMutation.mutate(dailyAffirmation.id)}
                disabled={completeAffirmationMutation.isPending}
                className="w-full mt-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400"
                data-testid="button-complete-affirmation"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Speak This Affirmation (+5 XP)
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mb-6 sm:mb-8"
      >
        <Button
          onClick={() => setShowInviteModal(true)}
          className="w-full h-14 sm:h-16 bg-gradient-to-r from-amber-600 via-amber-500 to-amber-600 hover:from-amber-500 hover:via-amber-400 hover:to-amber-500 text-black font-display font-bold text-lg glow-pulse"
          data-testid="button-invite-friends"
        >
          <Gift className="w-5 h-5 mr-2" />
          Invite Friends & Earn 250 XP + 50 AP
        </Button>
      </motion.div>

      <InviteModal open={showInviteModal} onOpenChange={setShowInviteModal} />

      <div className="grid lg:grid-cols-2 gap-6">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="relative overflow-hidden glow-border"
          style={{ borderRadius: '24px' }}
        >
          <img src={crownImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-br from-[#0B0714]/90 via-[#0B0714]/75 to-[#0B0714]/60" />
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 80% 20%, rgba(240, 77, 152, 0.2) 0%, transparent 50%)' }}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3, repeat: Infinity }}
          />
          <div className="relative z-10 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-display font-semibold flex items-center gap-2 text-glow">
                <TrendingUp className="h-5 w-5 text-[#F04D98] animate-candlelight" />
                Tonight's Most Irresistible
              </h3>
              <Link href="/leaderboard" className="text-sm text-[#F04D98] hover:underline">View All</Link>
            </div>
            
            {leaderboard.length === 0 ? (
              <p className="text-gray-400 text-center py-8 italic-whisper">No scores today yet. Be the first...</p>
            ) : (
              <div className="space-y-3">
                {leaderboard.slice(0, 5).map((u, i) => (
                  <motion.div 
                    key={u.id} 
                    data-testid={`leaderboard-row-${i}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all"
                    whileHover={{ x: 4 }}
                  >
                    <span className={`w-7 h-7 flex items-center justify-center rounded-full font-bold text-sm ${
                      i === 0 ? "bg-gradient-to-r from-yellow-400 to-amber-500 text-black" :
                      i === 1 ? "bg-gradient-to-r from-gray-300 to-gray-400 text-black" :
                      i === 2 ? "bg-gradient-to-r from-amber-600 to-amber-700 text-white" :
                      "bg-white/10 text-gray-400"
                    }`}>{i + 1}</span>
                    <Avatar className="h-9 w-9 border border-[#F04D98]/30">
                      <AvatarImage src={u.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-[#F04D98] text-white text-sm">
                        {(u.firstName?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 font-medium text-white">{u.username || u.firstName || "Anonymous"}</span>
                    <span className="text-[#F04D98] font-bold text-lg">{u.highestScore}</span>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="relative overflow-hidden glow-border"
          style={{ borderRadius: '24px' }}
        >
          <img src={toastImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-50" />
          <div className="absolute inset-0 bg-gradient-to-bl from-[#0B0714]/90 via-[#0B0714]/75 to-[#0B0714]/60" />
          <motion.div
            className="absolute inset-0"
            style={{ background: 'radial-gradient(circle at 20% 80%, rgba(139, 92, 246, 0.2) 0%, transparent 50%)' }}
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 3.5, repeat: Infinity }}
          />
          <div className="relative z-10 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xl font-display font-semibold flex items-center gap-2 text-glow">
                <Activity className="h-5 w-5 text-purple-400 animate-candlelight" />
                Recent Activity
              </h3>
              <Link href="/feed" className="text-sm text-[#F04D98] hover:underline">View All</Link>
            </div>

            {feed.length === 0 ? (
              <p className="text-gray-400 text-center py-8 italic-whisper">The room is quiet... make the first move</p>
            ) : (
              <div className="space-y-3">
                {feed.slice(0, 5).map((activity) => (
                  <motion.div 
                    key={activity.id}
                    data-testid={`feed-item-${activity.id}`}
                    className="flex items-center gap-3 p-3 rounded-xl bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all"
                    whileHover={{ x: 4 }}
                  >
                    <Avatar className="h-9 w-9 border border-purple-500/30">
                      <AvatarImage src={activity.user.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-purple-500 text-white text-sm">
                        {(activity.user.firstName?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-sm text-white">
                        <strong className="text-[#F04D98]">{activity.user.username || activity.user.firstName}</strong>
                        {" "}
                        {activity.type === "score" && <span>scored <span className="text-yellow-400 font-semibold">{(activity.metadata as any)?.score}</span></span>}
                        {activity.type === "follow" && <span className="text-purple-300">followed someone</span>}
                        {activity.type === "challenge" && <span className="text-orange-400">issued a duel</span>}
                        {activity.type === "club_joined" && <span className="text-blue-300">joined a club</span>}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function ImageStatCard({ image, label, value, subtext }: { image: string; label: string; value: string; subtext: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.98 }}
      className="relative overflow-hidden h-28 sm:h-32 glow-border"
      style={{ borderRadius: '20px' }}
    >
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 90%, rgba(240, 77, 152, 0.25) 0%, transparent 60%)' }}
        animate={{ opacity: [0.4, 0.8, 0.4] }}
        transition={{ duration: 2.5, repeat: Infinity }}
      />
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{ 
          background: 'linear-gradient(135deg, transparent 40%, rgba(255,255,255,0.08) 50%, transparent 60%)',
          backgroundSize: '200% 200%'
        }}
        animate={{ backgroundPosition: ['0% 0%', '200% 200%'] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end p-3 sm:p-4">
        <span className="text-gray-300 text-[10px] sm:text-xs font-body uppercase tracking-wider">{label}</span>
        <p className="text-xl sm:text-2xl font-display font-bold text-white text-glow-strong">{value}</p>
        <p className="text-[10px] sm:text-xs text-gray-400 italic-whisper">{subtext}</p>
      </div>
    </motion.div>
  );
}

function QuickLinkCard({ href, icon: Icon, title, description, color }: { 
  href: string; 
  icon: React.ComponentType<{ className?: string }>; 
  title: string; 
  description: string;
  color: string;
}) {
  return (
    <Link href={href} data-testid={`quick-${title.toLowerCase().replace(/\s/g, "-")}`}>
      <motion.div
        whileHover={{ scale: 1.03, y: -2 }}
        whileTap={{ scale: 0.97 }}
        className="relative overflow-hidden cursor-pointer p-4 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all h-full"
      >
        <div className="flex items-start gap-3">
          <div className={`p-2 rounded-xl bg-white/10 ${color}`}>
            <Icon className="h-5 w-5" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-sm font-semibold text-white mb-0.5">{title}</h3>
            <p className="text-xs text-gray-400 line-clamp-2">{description}</p>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}
