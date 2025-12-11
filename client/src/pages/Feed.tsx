import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Heart, MessageCircle, Flame, Zap, Users, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";
import type { Activity as ActivityType, User } from "@shared/schema";

import handsImage from "@assets/generated_images/elegant_hands_almost_touching.png";

type FeedMode = "following" | "global";

export default function Feed() {
  const [mode, setMode] = useState<FeedMode>("global");
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: activities = [], isLoading } = useQuery<(ActivityType & { user: User })[]>({
    queryKey: ["/api/feed", mode],
    queryFn: async () => {
      const endpoint = mode === "following" ? "/api/feed" : "/api/feed/global";
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json();
    },
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "score": return <Zap className="h-5 w-5 text-yellow-400" />;
      case "follow": return <Users className="h-5 w-5 text-blue-400" />;
      case "challenge": return <Flame className="h-5 w-5 text-orange-400" />;
      case "club_joined": return <Users className="h-5 w-5 text-purple-400" />;
      case "club_created": return <Users className="h-5 w-5 text-[#F04D98]" />;
      default: return <Activity className="h-5 w-5 text-gray-400" />;
    }
  };

  const getActivityText = (activity: ActivityType & { user: User }) => {
    const name = activity.user.username || activity.user.firstName || "Someone";
    const meta = activity.metadata as any;
    
    switch (activity.type) {
      case "score":
        return <><strong>{name}</strong> scored <span className="text-[#F04D98] font-bold">{meta?.score}</span> in a session</>;
      case "follow":
        return <><strong>{name}</strong> followed a new charmer</>;
      case "challenge":
        return <><strong>{name}</strong> issued a Rizz Duel challenge!</>;
      case "club_joined":
        return <><strong>{name}</strong> joined a club</>;
      case "club_created":
        return <><strong>{name}</strong> created the club <strong>{meta?.clubName}</strong></>;
      default:
        return <><strong>{name}</strong> did something mysterious</>;
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={handsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(168, 85, 247, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(168, 85, 247, 0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">The Pulse</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper">Feel the heartbeat of the community...</p>
          </div>
        </div>
      </motion.div>

      {isAuthenticated && (
        <div className="flex justify-center sm:justify-end gap-2 mb-4 sm:mb-6">
          <Button
            data-testid="button-feed-following"
            variant={mode === "following" ? "default" : "outline"}
            onClick={() => setMode("following")}
            className={`btn-luxury text-sm ${mode === "following" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <Users className="h-4 w-4 mr-1 sm:mr-2" />
            Following
          </Button>
          <Button
            data-testid="button-feed-global"
            variant={mode === "global" ? "default" : "outline"}
            onClick={() => setMode("global")}
            className={`btn-luxury text-sm ${mode === "global" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <Globe className="h-4 w-4 mr-1 sm:mr-2" />
            Global
          </Button>
        </div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-rose-400"
          >
            <Activity className="h-6 w-6 animate-spin" />
            <span className="italic">Sensing the energy...</span>
          </motion.div>
        </div>
      ) : activities.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Activity className="h-16 w-16 mx-auto mb-4 opacity-20" />
          <p className="italic">The room is quiet... be the first to make waves</p>
        </div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              data-testid={`card-activity-${activity.id}`}
              className="bg-white/5 border border-white/10 rounded-xl p-4 hover:bg-white/10 transition-colors"
            >
              <div className="flex items-start gap-4">
                <Avatar className="h-10 w-10 border border-white/20">
                  <AvatarImage src={activity.user.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-[#F04D98] text-white">
                    {(activity.user.firstName?.[0] || "?").toUpperCase()}
                  </AvatarFallback>
                </Avatar>

                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {getActivityIcon(activity.type)}
                    <p className="text-white">{getActivityText(activity)}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {activity.createdAt ? formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true }) : "just now"}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
