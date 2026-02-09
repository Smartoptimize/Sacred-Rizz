import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Search, Users, TrendingUp, Sparkles, Star, Crown, Zap, UserPlus,
  Filter, X, Heart, MapPin, Moon, Sun, Flame, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import type { User } from "@shared/schema";

import gazeImage from "@assets/generated_images/mirror_reflection_self_discovery.png";

type DiscoverMode = "trending" | "suggested" | "nearby" | "search";
type FilterOption = "all" | "high_level" | "cosmic_match" | "new_members";

function UserCard({ 
  user, 
  onFollow, 
  isFollowing, 
  currentUserId,
  suggestion
}: { 
  user: User; 
  onFollow: (userId: string) => void;
  isFollowing: boolean;
  currentUserId?: string;
  suggestion?: { reason: string };
}) {
  const [, setLocation] = useLocation();

  const getLevelColor = (level: number) => {
    if (level >= 50) return "from-yellow-400 to-amber-600";
    if (level >= 25) return "from-indigo-400 to-indigo-600";
    if (level >= 10) return "from-purple-400 to-violet-600";
    return "from-blue-400 to-indigo-600";
  };

  const getTierIcon = (level: number) => {
    if (level >= 50) return Crown;
    if (level >= 25) return Star;
    if (level >= 10) return Flame;
    return Zap;
  };

  const TierIcon = getTierIcon(user.level || 1);

  const getSuggestionLabel = (reason?: string) => {
    switch (reason) {
      case "similar_level": return "Similar Level";
      case "same_club": return "Same Club";
      case "cosmic_match": return "Cosmic Match";
      case "trending": return "Trending";
      case "new_member": return "New Member";
      default: return null;
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      data-testid={`card-user-${user.id}`}
      className="bg-gradient-to-br from-white/10 to-white/5 border border-white/15 rounded-2xl p-4 cursor-pointer transition-all hover:border-indigo-500/30"
      onClick={() => setLocation(`/profile/${user.id}`)}
    >
      <div className="flex items-start gap-4">
        <div className="relative">
          <Avatar className="h-14 w-14 border-2 border-white/20">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className={`bg-gradient-to-br ${getLevelColor(user.level || 1)} text-white font-bold text-lg`}>
              {(user.firstName?.[0] || user.username?.[0] || "?").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          {user.isOnline && (
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-green-500 border-2 border-gray-900 rounded-full" />
          )}
          <div className={`absolute -top-1 -right-1 p-1 rounded-full bg-gradient-to-br ${getLevelColor(user.level || 1)}`}>
            <TierIcon className="h-3 w-3 text-white" />
          </div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-white font-semibold truncate">
              {user.username || user.firstName || "Anonymous"}
            </h3>
            {suggestion?.reason && (
              <Badge variant="secondary" className="text-xs bg-indigo-500/20 text-indigo-300 border-none">
                {getSuggestionLabel(suggestion.reason)}
              </Badge>
            )}
          </div>
          
          <p className="text-white/60 text-sm truncate mb-2">
            {user.title || "Aspiring Charmer"}
          </p>

          <div className="flex items-center gap-3 text-xs">
            <span className="text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full">
              Level {user.level || 1}
            </span>
            {user.highestScore && user.highestScore > 0 && (
              <span className="text-amber-400 bg-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Zap className="h-3 w-3" />
                {user.highestScore}
              </span>
            )}
            {user.streak && user.streak > 0 && (
              <span className="text-orange-400 bg-orange-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                <Flame className="h-3 w-3" />
                {user.streak}
              </span>
            )}
          </div>
        </div>

        {currentUserId && currentUserId !== user.id && (
          <Button
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              onFollow(user.id);
            }}
            className={`rounded-xl transition-all ${
              isFollowing 
                ? 'bg-white/10 text-white/70 hover:bg-white/20 border border-white/20' 
                : 'bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700'
            }`}
            data-testid={`button-follow-${user.id}`}
          >
            {isFollowing ? (
              <>
                <Check className="h-4 w-4 mr-1" />
                Following
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4 mr-1" />
                Follow
              </>
            )}
          </Button>
        )}
      </div>

      {user.bio && (
        <p className="mt-3 text-white/50 text-sm line-clamp-2 italic">"{user.bio}"</p>
      )}
    </motion.div>
  );
}

export default function Discover() {
  const [mode, setMode] = useState<DiscoverMode>("trending");
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState<FilterOption>("all");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
      if (searchQuery) setMode("search");
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: trendingUsers = [], isLoading: loadingTrending } = useQuery<User[]>({
    queryKey: ["/api/discover/trending"],
    queryFn: async () => {
      const res = await fetch("/api/discover/trending");
      if (!res.ok) throw new Error("Failed to fetch trending users");
      return res.json();
    },
  });

  const { data: suggestedUsers = [], isLoading: loadingSuggested } = useQuery<(User & { suggestion: { reason: string } })[]>({
    queryKey: ["/api/discover/suggested"],
    enabled: isAuthenticated,
    queryFn: async () => {
      const res = await fetch("/api/discover/suggested");
      if (!res.ok) throw new Error("Failed to fetch suggested users");
      return res.json();
    },
  });

  const { data: searchResults = [], isLoading: loadingSearch } = useQuery<User[]>({
    queryKey: ["/api/search/users", debouncedQuery],
    enabled: debouncedQuery.length > 0,
    queryFn: async () => {
      const res = await fetch(`/api/search/users?q=${encodeURIComponent(debouncedQuery)}`);
      if (!res.ok) throw new Error("Failed to search users");
      return res.json();
    },
  });

  const { data: following = [] } = useQuery<{ id: string }[]>({
    queryKey: ["/api/following"],
    enabled: isAuthenticated,
  });

  const followingIds = new Set(following.map(f => f.id));

  const followMutation = useMutation({
    mutationFn: async (userId: string) => {
      if (followingIds.has(userId)) {
        return apiRequest("DELETE", `/api/follow/${userId}`);
      }
      return apiRequest("POST", `/api/follow/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/following"] });
      queryClient.invalidateQueries({ queryKey: ["/api/discover"] });
    },
  });

  const getDisplayUsers = () => {
    if (mode === "search" && debouncedQuery) return searchResults;
    if (mode === "suggested") return suggestedUsers;
    return trendingUsers;
  };

  const displayUsers = getDisplayUsers();
  const isLoading = mode === "search" ? loadingSearch : mode === "suggested" ? loadingSuggested : loadingTrending;

  return (
    <div className="max-w-3xl mx-auto p-4 sm:p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={gazeImage} alt="" className="absolute inset-0 w-full h-full object-cover object-top" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(236, 72, 153, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-white text-glow-strong mb-1">Discover</h1>
            <p className="text-white/70 text-xs sm:text-sm italic-whisper">Find your tribe... connect with fellow charmers</p>
          </div>
        </div>
      </motion.div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-white/40" />
        <Input
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by username..."
          className="bg-white/5 border-white/10 text-white placeholder:text-white/40 pl-12 pr-4 py-6 rounded-2xl text-base"
          data-testid="input-search-users"
        />
        {searchQuery && (
          <button
            onClick={() => {
              setSearchQuery("");
              setMode("trending");
            }}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        <Button
          data-testid="button-mode-trending"
          variant={mode === "trending" ? "default" : "outline"}
          onClick={() => { setMode("trending"); setSearchQuery(""); }}
          className={`rounded-xl text-sm whitespace-nowrap ${mode === "trending" ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-white/5 border-white/20"}`}
        >
          <TrendingUp className="h-4 w-4 mr-1" />
          Trending
        </Button>
        {isAuthenticated && (
          <Button
            data-testid="button-mode-suggested"
            variant={mode === "suggested" ? "default" : "outline"}
            onClick={() => { setMode("suggested"); setSearchQuery(""); }}
            className={`rounded-xl text-sm whitespace-nowrap ${mode === "suggested" ? "bg-gradient-to-r from-indigo-500 to-purple-600" : "bg-white/5 border-white/20"}`}
          >
            <Sparkles className="h-4 w-4 mr-1" />
            For You
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-indigo-400"
          >
            <Users className="h-6 w-6 animate-pulse" />
            <span className="italic">Discovering charmers...</span>
          </motion.div>
        </div>
      ) : displayUsers.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-16"
        >
          <Users className="h-16 w-16 mx-auto mb-4 text-purple-500/30" />
          <p className="text-white/50 italic mb-4">
            {mode === "search" ? "No charmers found with that name" : "No charmers to show yet"}
          </p>
          {!isAuthenticated && (
            <p className="text-white/40 text-sm">Sign in to get personalized suggestions</p>
          )}
        </motion.div>
      ) : (
        <div className="grid gap-4">
          <AnimatePresence mode="popLayout">
            {displayUsers.map((userData, index) => {
              const userItem = 'suggestion' in userData ? userData : userData;
              const suggestion = 'suggestion' in userData ? (userData as any).suggestion : undefined;
              return (
                <motion.div
                  key={userItem.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <UserCard
                    user={userItem}
                    onFollow={(userId) => followMutation.mutate(userId)}
                    isFollowing={followingIds.has(userItem.id)}
                    currentUserId={user?.id}
                    suggestion={suggestion}
                  />
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
