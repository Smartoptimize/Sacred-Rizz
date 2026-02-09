import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, Heart, MessageCircle, Flame, Zap, Users, Globe, Send, 
  Sparkles, Trophy, Star, TrendingUp, Share2, MoreHorizontal, X,
  ThumbsUp, PartyPopper, Crown, Eye
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";
import type { Activity as ActivityType, User, RizzScore, Reaction, Comment } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";

import handsImage from "@assets/generated_images/elegant_hands_almost_touching.png";

type FeedMode = "following" | "global" | "trending";

type EnrichedActivity = ActivityType & { 
  user: User;
  scoreDetails?: RizzScore & { reactions: Reaction[]; comments: Comment[] };
};

const REACTION_TYPES = [
  { type: "fire", emoji: "🔥", label: "Fire" },
  { type: "heart", emoji: "💖", label: "Love" },
  { type: "crown", emoji: "👑", label: "King" },
  { type: "sparkle", emoji: "✨", label: "Magic" },
  { type: "clap", emoji: "👏", label: "Applause" },
];

function ScoreCard({ score, user, onReact, onComment, currentUserId }: { 
  score: RizzScore & { reactions: Reaction[]; comments: Comment[] };
  user: User;
  onReact: (scoreId: number, type: string) => void;
  onComment: (scoreId: number, content: string) => void;
  currentUserId?: string;
}) {
  const [showComments, setShowComments] = useState(false);
  const [newComment, setNewComment] = useState("");
  const [showReactionPicker, setShowReactionPicker] = useState(false);

  const reactionCounts = REACTION_TYPES.map(r => ({
    ...r,
    count: score.reactions?.filter(rx => rx.type === r.type).length || 0,
    hasReacted: score.reactions?.some(rx => rx.type === r.type && rx.userId === currentUserId)
  }));

  const totalReactions = reactionCounts.reduce((sum, r) => sum + r.count, 0);
  const commentCount = score.comments?.length || 0;

  const getScoreColor = (s: number) => {
    if (s >= 90) return "from-yellow-400 to-amber-600";
    if (s >= 75) return "from-indigo-400 to-indigo-600";
    if (s >= 60) return "from-indigo-400 to-violet-600";
    return "from-blue-400 to-indigo-600";
  };

  const getScoreTier = (s: number) => {
    if (s >= 95) return { tier: "LEGENDARY", icon: Crown, color: "text-yellow-400" };
    if (s >= 85) return { tier: "ELITE", icon: Trophy, color: "text-indigo-400" };
    if (s >= 70) return { tier: "RISING", icon: TrendingUp, color: "text-indigo-400" };
    return { tier: "ASPIRING", icon: Star, color: "text-blue-400" };
  };

  const tierInfo = getScoreTier(score.score);
  const TierIcon = tierInfo.icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-white/10 to-white/5 border border-white/20 rounded-2xl overflow-hidden"
    >
      <div className="relative p-4">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/10 via-indigo-500/10 to-transparent" />
        
        <div className="relative flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-xl bg-gradient-to-br ${getScoreColor(score.score)}`}>
              <Zap className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-bold text-white">{score.score}</span>
                <span className="text-white/60 text-sm">/ 100</span>
              </div>
              <div className={`flex items-center gap-1 text-xs ${tierInfo.color}`}>
                <TierIcon className="h-3 w-3" />
                <span className="font-semibold">{tierInfo.tier}</span>
              </div>
            </div>
          </div>

          <div className="flex gap-4 text-center">
            {[
              { label: "Confidence", value: score.confidence, color: "text-indigo-400" },
              { label: "Warmth", value: score.warmth, color: "text-amber-400" },
              { label: "Playful", value: score.playfulness, color: "text-indigo-400" },
            ].map(stat => (
              <div key={stat.label} className="hidden sm:block">
                <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-white/50">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {score.saphiraFeedback && (
          <div className="bg-white/5 rounded-xl p-3 mb-4 border border-white/10">
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="h-4 w-4 text-indigo-400" />
              <span className="text-xs text-indigo-400 font-medium">Saphira's Whisper</span>
            </div>
            <p className="text-white/80 text-sm italic line-clamp-2">"{score.saphiraFeedback}"</p>
          </div>
        )}

        <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-2">
          <div className="flex items-center gap-1">
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                data-testid={`button-react-${score.id}`}
                className="text-white/70 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl px-3"
                onClick={() => setShowReactionPicker(!showReactionPicker)}
              >
                <Heart className="h-4 w-4 mr-1" />
                <span className="text-sm">{totalReactions || ""}</span>
              </Button>
              
              <AnimatePresence>
                {showReactionPicker && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    className="absolute bottom-full left-0 mb-2 p-2 bg-gray-900/95 backdrop-blur-lg border border-white/20 rounded-2xl flex gap-1 z-50"
                  >
                    {REACTION_TYPES.map(r => (
                      <motion.button
                        key={r.type}
                        whileHover={{ scale: 1.2 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => {
                          onReact(score.id, r.type);
                          setShowReactionPicker(false);
                        }}
                        className={`p-2 rounded-xl hover:bg-white/10 text-xl transition-colors ${
                          reactionCounts.find(rx => rx.type === r.type)?.hasReacted ? 'bg-indigo-500/30' : ''
                        }`}
                        title={r.label}
                      >
                        {r.emoji}
                      </motion.button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {totalReactions > 0 && (
              <div className="flex -space-x-1">
                {reactionCounts.filter(r => r.count > 0).slice(0, 3).map(r => (
                  <span key={r.type} className="text-sm">{r.emoji}</span>
                ))}
              </div>
            )}
          </div>

          <Button
            variant="ghost"
            size="sm"
            data-testid={`button-comment-${score.id}`}
            className="text-white/70 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl px-3"
            onClick={() => setShowComments(!showComments)}
          >
            <MessageCircle className="h-4 w-4 mr-1" />
            <span className="text-sm">{commentCount || ""}</span>
          </Button>

          <Button
            variant="ghost"
            size="sm"
            data-testid={`button-share-${score.id}`}
            className="text-white/70 hover:text-blue-400 hover:bg-blue-500/10 rounded-xl px-3"
          >
            <Share2 className="h-4 w-4" />
          </Button>
        </div>

        <AnimatePresence>
          {showComments && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="border-t border-white/10 mt-3 pt-3 space-y-3">
                {score.comments?.slice(0, 5).map((comment: any, idx: number) => (
                  <div key={comment.id || idx} className="flex gap-2">
                    <Avatar className="h-6 w-6 border border-white/20">
                      <AvatarImage src={comment.user?.profileImageUrl} />
                      <AvatarFallback className="bg-indigo-500 text-white text-xs">
                        {comment.user?.firstName?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <span className="text-white/80 text-sm font-medium mr-2">
                        {comment.user?.username || comment.user?.firstName || "Anonymous"}
                      </span>
                      <span className="text-white/60 text-sm">{comment.content}</span>
                    </div>
                  </div>
                ))}

                {currentUserId && (
                  <div className="flex gap-2 mt-2">
                    <Input
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Drop a comment..."
                      className="bg-white/5 border-white/10 text-white placeholder:text-white/40 rounded-xl text-sm"
                      data-testid={`input-comment-${score.id}`}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && newComment.trim()) {
                          onComment(score.id, newComment);
                          setNewComment("");
                        }
                      }}
                    />
                    <Button
                      size="sm"
                      onClick={() => {
                        if (newComment.trim()) {
                          onComment(score.id, newComment);
                          setNewComment("");
                        }
                      }}
                      className="bg-indigo-500 hover:bg-indigo-600 rounded-xl"
                      data-testid={`button-submit-comment-${score.id}`}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function ActivityCard({ 
  activity, 
  onReact, 
  onComment, 
  onFollow,
  currentUserId,
  isFollowing
}: { 
  activity: EnrichedActivity;
  onReact: (scoreId: number, type: string) => void;
  onComment: (scoreId: number, content: string) => void;
  onFollow: (userId: string) => void;
  currentUserId?: string;
  isFollowing: boolean;
}) {
  const [, setLocation] = useLocation();

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "score": return <Zap className="h-5 w-5 text-yellow-400" />;
      case "follow": return <Users className="h-5 w-5 text-blue-400" />;
      case "challenge": return <Flame className="h-5 w-5 text-orange-400" />;
      case "challenge_won": return <Trophy className="h-5 w-5 text-yellow-400" />;
      case "club_joined": return <Users className="h-5 w-5 text-indigo-400" />;
      case "club_created": return <Crown className="h-5 w-5 text-[#6366F1]" />;
      case "level_up": return <TrendingUp className="h-5 w-5 text-green-400" />;
      case "achievement": return <Star className="h-5 w-5 text-amber-400" />;
      case "streak": return <Flame className="h-5 w-5 text-orange-400" />;
      default: return <Activity className="h-5 w-5 text-gray-400" />;
    }
  };

  const getActivityText = () => {
    const name = activity.user.username || activity.user.firstName || "Someone";
    const meta = activity.metadata as any;
    
    switch (activity.type) {
      case "score":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">dropped a</span> <span className="text-[#6366F1] font-bold">{meta?.score}</span> <span className="text-white/70">in a practice session</span></>;
      case "follow":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">started following</span> <strong className="text-indigo-400">{meta?.targetName}</strong></>;
      case "challenge":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">challenged someone to a Rizz Duel!</span></>;
      case "challenge_won":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">won a Rizz Duel with</span> <span className="text-yellow-400 font-bold">{meta?.score}</span></>;
      case "club_joined":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">joined</span> <strong className="text-indigo-400">{meta?.clubName}</strong></>;
      case "club_created":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">created</span> <strong className="text-[#6366F1]">{meta?.clubName}</strong></>;
      case "level_up":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">leveled up to</span> <span className="text-green-400 font-bold">Level {meta?.level}</span></>;
      case "achievement":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">unlocked</span> <span className="text-amber-400 font-bold">{meta?.achievementName}</span></>;
      case "streak":
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">is on a</span> <span className="text-orange-400 font-bold">{meta?.streak}-day streak!</span></>;
      default:
        return <><strong className="text-white">{name}</strong> <span className="text-white/70">made a move</span></>;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      data-testid={`card-activity-${activity.id}`}
      className="bg-white/5 border border-white/10 rounded-2xl p-4 hover:bg-white/8 transition-all"
    >
      <div className="flex items-start gap-3 mb-3">
        <div 
          className="relative cursor-pointer group"
          onClick={() => setLocation(`/profile/${activity.user.id}`)}
        >
          <Avatar className="h-12 w-12 border-2 border-white/20 group-hover:border-indigo-400 transition-colors">
            <AvatarImage src={activity.user.profileImageUrl || undefined} />
            <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-blue-600 text-white font-bold">
              {(activity.user.firstName?.[0] || "?").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {activity.user.isOnline && (
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-gray-900 rounded-full" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            {getActivityIcon(activity.type)}
            <p className="text-sm">{getActivityText()}</p>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <p className="text-xs text-gray-500">
              {activity.createdAt ? formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true }) : "just now"}
            </p>
            {activity.user.level && (
              <span className="text-xs text-indigo-400 bg-indigo-500/20 px-2 py-0.5 rounded-full">
                Lvl {activity.user.level}
              </span>
            )}
          </div>
        </div>

        {currentUserId && currentUserId !== activity.user.id && (
          <Button
            size="sm"
            variant={isFollowing ? "outline" : "default"}
            onClick={() => onFollow(activity.user.id)}
            className={`rounded-xl text-xs ${isFollowing ? 'border-white/20 text-white/70' : 'bg-indigo-500 hover:bg-indigo-600'}`}
            data-testid={`button-follow-${activity.user.id}`}
          >
            {isFollowing ? "Following" : "Follow"}
          </Button>
        )}
      </div>

      {activity.type === "score" && activity.scoreDetails && (
        <ScoreCard 
          score={activity.scoreDetails} 
          user={activity.user}
          onReact={onReact}
          onComment={onComment}
          currentUserId={currentUserId}
        />
      )}
    </motion.div>
  );
}

export default function Feed() {
  const [mode, setMode] = useState<FeedMode>("global");
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  
  useSEO('/feed');

  const { data: activities = [], isLoading } = useQuery<EnrichedActivity[]>({
    queryKey: ["/api/feed/enriched", mode],
    queryFn: async () => {
      const endpoint = mode === "following" ? "/api/feed/enriched" : "/api/feed/enriched/global";
      const res = await fetch(endpoint);
      if (!res.ok) throw new Error("Failed to fetch feed");
      return res.json();
    },
  });

  const { data: following = [] } = useQuery<{ id: string }[]>({
    queryKey: ["/api/following"],
    enabled: isAuthenticated,
  });

  const followingIds = new Set(following.map(f => f.id));

  const reactMutation = useMutation({
    mutationFn: async ({ scoreId, type }: { scoreId: number; type: string }) => {
      return apiRequest("POST", "/api/reactions", { scoreId, type });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched"] });
    },
  });

  const commentMutation = useMutation({
    mutationFn: async ({ scoreId, content }: { scoreId: number; content: string }) => {
      return apiRequest("POST", "/api/comments", { scoreId, content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched"] });
    },
  });

  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (followingIds.has(userId)) {
        return apiRequest("DELETE", `/api/follow/${userId}`);
      }
      return apiRequest("POST", `/api/follow/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feed/enriched"] });
    },
  });

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 h-28 sm:h-36 glow-pulse"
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
        <div className="relative z-10 h-full flex items-center p-4 sm:p-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white text-glow-strong mb-1">The Pulse</h1>
            <p className="text-white/70 text-xs sm:text-sm italic-whisper mb-1">Feel the heartbeat of the community...</p>
            <p className="text-white/50 text-xs max-w-sm">See scores and achievements from the community. React, comment, and follow people who inspire you.</p>
          </div>
        </div>
      </motion.div>

      <div className="flex justify-center gap-2 mb-6 overflow-x-auto pb-2">
        {isAuthenticated && (
          <Button
            data-testid="button-feed-following"
            variant={mode === "following" ? "default" : "outline"}
            onClick={() => setMode("following")}
            className={`btn-luxury text-xs sm:text-sm whitespace-nowrap ${mode === "following" ? "" : "bg-white/5 border-white/20"}`}
            style={{ borderRadius: '16px' }}
          >
            <Users className="h-4 w-4 mr-1" />
            Following
          </Button>
        )}
        <Button
          data-testid="button-feed-global"
          variant={mode === "global" ? "default" : "outline"}
          onClick={() => setMode("global")}
          className={`btn-luxury text-xs sm:text-sm whitespace-nowrap ${mode === "global" ? "" : "bg-white/5 border-white/20"}`}
          style={{ borderRadius: '16px' }}
        >
          <Globe className="h-4 w-4 mr-1" />
          Global
        </Button>
        <Button
          data-testid="button-feed-trending"
          variant={mode === "trending" ? "default" : "outline"}
          onClick={() => setMode("trending")}
          className={`btn-luxury text-xs sm:text-sm whitespace-nowrap ${mode === "trending" ? "" : "bg-white/5 border-white/20"}`}
          style={{ borderRadius: '16px' }}
        >
          <TrendingUp className="h-4 w-4 mr-1" />
          Trending
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-indigo-400"
          >
            <Activity className="h-6 w-6 animate-spin" />
            <span className="italic">Sensing the energy...</span>
          </motion.div>
        </div>
      ) : activities.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="inline-block mb-4"
          >
            <Activity className="h-16 w-16 text-indigo-500/30" />
          </motion.div>
          <p className="text-white/50 italic mb-4">The room is quiet... be the first to make waves</p>
          <Button 
            onClick={() => window.location.href = "/score"}
            className="bg-gradient-to-r from-indigo-500 to-blue-600 hover:from-indigo-600 hover:to-indigo-700 rounded-xl"
          >
            <Zap className="h-4 w-4 mr-2" />
            Start a Session
          </Button>
        </motion.div>
      ) : (
        <div className="space-y-4">
          {activities.map((activity, index) => (
            <motion.div
              key={activity.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.03 }}
            >
              <ActivityCard 
                activity={activity}
                onReact={(scoreId, type) => reactMutation.mutate({ scoreId, type })}
                onComment={(scoreId, content) => commentMutation.mutate({ scoreId, content })}
                onFollow={(userId) => followMutation.mutate(userId)}
                currentUserId={user?.id}
                isFollowing={followingIds.has(activity.user.id)}
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
