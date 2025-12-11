import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { motion } from "framer-motion";
import { 
  User, Trophy, Flame, Zap, Star, Users, Edit2, Check, X,
  Calendar, Target, TrendingUp, Twitter, Instagram, Youtube, Link2, Share2, ExternalLink
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { User as UserType, RizzScore, Achievement } from "@shared/schema";
import { Link } from "wouter";

import moonImage from "@assets/generated_images/moonlit_profile_silhouette_rare.png";
import starsImage from "@assets/generated_images/reaching_for_stars_silhouette.png";
import fireImage from "@assets/generated_images/fire_reflected_in_eyes.png";
import hourglassImage from "@assets/generated_images/golden_hourglass_flowing_sand.png";
import energyImage from "@assets/generated_images/golden_lightning_velvet_energy.png";

type ProfileData = {
  user: UserType;
  scores: RizzScore[];
  achievements: (Achievement & { unlockedAt: Date })[];
  followerCount: number;
  followingCount: number;
};

type PersonalityProfile = {
  birthData: { birthDate?: string; birthTime?: string; birthCity?: string } | null;
  astroProfile: { sunSign?: string; moonSign?: string; risingSign?: string; dominantElement?: string } | null;
  humanDesign: { type?: string; strategy?: string; authority?: string; profile?: string } | null;
  personalityDimensions: Array<{
    framework: string;
    primaryType: string;
    scores: Record<string, number> | null;
    quizCompleted: boolean;
  }>;
  user: { zodiacSign?: string } | null;
};

function CosmicBadge({ label, value, color = "pink" }: { label: string; value: string; color?: string }) {
  const colors: Record<string, string> = {
    pink: "from-[#F04D98]/20 to-purple-600/20 border-[#F04D98]/30 text-[#F04D98]",
    purple: "from-purple-600/20 to-indigo-600/20 border-purple-500/30 text-purple-400",
    amber: "from-amber-600/20 to-yellow-600/20 border-amber-500/30 text-amber-400",
    blue: "from-blue-600/20 to-cyan-600/20 border-blue-500/30 text-blue-400",
    green: "from-emerald-600/20 to-green-600/20 border-emerald-500/30 text-emerald-400",
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-3 text-center`}>
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p className="font-semibold">{value}</p>
    </div>
  );
}

function SocialLinks({ user }: { user: UserType }) {
  const hasSocials = (user as any).twitterHandle || (user as any).instagramHandle || 
                     (user as any).tiktokHandle || (user as any).youtubeUrl || (user as any).linkedinUrl;
  
  if (!hasSocials) return null;
  
  return (
    <TooltipProvider>
      <div className="flex gap-2 justify-center md:justify-start">
        {(user as any).twitterHandle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`https://twitter.com/${(user as any).twitterHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-[#1DA1F2]/20 flex items-center justify-center hover:bg-[#1DA1F2]/40 transition-colors"
                data-testid="link-twitter"
              >
                <Twitter className="w-4 h-4 text-[#1DA1F2]" />
              </a>
            </TooltipTrigger>
            <TooltipContent>@{(user as any).twitterHandle}</TooltipContent>
          </Tooltip>
        )}
        
        {(user as any).instagramHandle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`https://instagram.com/${(user as any).instagramHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#F04D98]/20 to-[#FF6B6B]/20 flex items-center justify-center hover:from-[#F04D98]/40 hover:to-[#FF6B6B]/40 transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="w-4 h-4 text-[#F04D98]" />
              </a>
            </TooltipTrigger>
            <TooltipContent>@{(user as any).instagramHandle}</TooltipContent>
          </Tooltip>
        )}
        
        {(user as any).tiktokHandle && (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={`https://tiktok.com/@${(user as any).tiktokHandle}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="link-tiktok"
              >
                <svg className="w-4 h-4 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
                </svg>
              </a>
            </TooltipTrigger>
            <TooltipContent>@{(user as any).tiktokHandle}</TooltipContent>
          </Tooltip>
        )}
        
        {(user as any).youtubeUrl && (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={(user as any).youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-[#FF0000]/20 flex items-center justify-center hover:bg-[#FF0000]/40 transition-colors"
                data-testid="link-youtube"
              >
                <Youtube className="w-4 h-4 text-[#FF0000]" />
              </a>
            </TooltipTrigger>
            <TooltipContent>YouTube</TooltipContent>
          </Tooltip>
        )}
        
        {(user as any).linkedinUrl && (
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href={(user as any).linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-[#0A66C2]/20 flex items-center justify-center hover:bg-[#0A66C2]/40 transition-colors"
                data-testid="link-linkedin"
              >
                <Link2 className="w-4 h-4 text-[#0A66C2]" />
              </a>
            </TooltipTrigger>
            <TooltipContent>LinkedIn</TooltipContent>
          </Tooltip>
        )}
      </div>
    </TooltipProvider>
  );
}

function ShareButton({ title, text, url }: { title: string; text: string; url: string }) {
  const { toast } = useToast();
  
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch (err) {
        // User cancelled or error
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(`${text}\n${url}`);
      toast({ title: "Copied!", description: "Link copied to clipboard" });
    }
  };
  
  const shareToTwitter = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
    window.open(twitterUrl, '_blank', 'width=550,height=420');
  };
  
  return (
    <div className="flex gap-2">
      <Button
        onClick={share}
        size="sm"
        variant="outline"
        className="border-white/20 hover:border-[#F04D98]/50"
        data-testid="button-share"
      >
        <Share2 className="w-4 h-4 mr-1" />
        Share
      </Button>
      <Button
        onClick={shareToTwitter}
        size="sm"
        variant="outline"
        className="border-[#1DA1F2]/50 text-[#1DA1F2] hover:bg-[#1DA1F2]/20"
        data-testid="button-share-twitter"
      >
        <Twitter className="w-4 h-4" />
      </Button>
    </div>
  );
}

export default function Profile() {
  const { user: currentUser, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [, params] = useRoute("/profile/:userId");
  const profileUserId = params?.userId || currentUser?.id;
  const isOwnProfile = !params?.userId || params.userId === currentUser?.id;

  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");

  const { data: profile, isLoading } = useQuery<ProfileData>({
    queryKey: ["/api/profile", profileUserId],
    queryFn: async () => {
      const res = await fetch(`/api/profile/${profileUserId}`);
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
    enabled: !!profileUserId,
  });

  const { data: isFollowing = false } = useQuery<boolean>({
    queryKey: ["/api/is-following", profileUserId],
    queryFn: async () => {
      const res = await fetch(`/api/is-following/${profileUserId}`);
      const data = await res.json();
      return data.isFollowing;
    },
    enabled: isAuthenticated && !isOwnProfile && !!profileUserId,
  });

  const { data: personalityProfile } = useQuery<PersonalityProfile>({
    queryKey: ["/api/personality/profile", profileUserId],
    queryFn: async () => {
      const res = await fetch(`/api/personality/profile/${profileUserId}`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
    enabled: !!profileUserId,
  });

  const updateMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/profile", { username: editUsername, bio: editBio });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsEditing(false);
    },
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (isFollowing) {
        return apiRequest("DELETE", `/api/follow/${profileUserId}`);
      } else {
        return apiRequest("POST", `/api/follow/${profileUserId}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/is-following", profileUserId] });
      queryClient.invalidateQueries({ queryKey: ["/api/profile", profileUserId] });
    },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-pulse flex items-center gap-2 text-[#F04D98]">
          <User className="h-6 w-6 animate-bounce" />
          <span>Loading profile...</span>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="text-center py-20 text-gray-400">
        <User className="h-16 w-16 mx-auto mb-4 opacity-20" />
        <p>Profile not found</p>
      </div>
    );
  }

  const { user, scores, achievements, followerCount, followingCount } = profile;

  const startEdit = () => {
    setEditUsername(user.username || "");
    setEditBio(user.bio || "");
    setIsEditing(true);
  };

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={moonImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/50" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(240, 77, 152, 0.25) 0%, transparent 60%)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(240, 77, 152, 0.1), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 p-4 sm:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-4 sm:gap-6">
          <motion.div
            animate={{ boxShadow: ['0 0 20px rgba(240, 77, 152, 0.3)', '0 0 40px rgba(240, 77, 152, 0.5)', '0 0 20px rgba(240, 77, 152, 0.3)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          >
            <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-[#F04D98]/50">
            <AvatarImage src={user.profileImageUrl || undefined} />
            <AvatarFallback className="bg-[#F04D98] text-white text-2xl sm:text-3xl">
              {(user.firstName?.[0] || user.email?.[0] || "?").toUpperCase()}
            </AvatarFallback>
          </Avatar>
          </motion.div>

          <div className="flex-1 text-center md:text-left">
            {isEditing ? (
              <div className="space-y-3">
                <Input
                  data-testid="input-username"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Username"
                  className="bg-white/10 border-white/20 text-white"
                />
                <Input
                  data-testid="input-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Bio"
                  className="bg-white/10 border-white/20 text-white"
                />
                <div className="flex gap-2">
                  <Button
                    data-testid="button-save-profile"
                    onClick={() => updateMutation.mutate()}
                    disabled={updateMutation.isPending}
                    className="bg-[#F04D98]"
                  >
                    <Check className="h-4 w-4 mr-1" />
                    Save
                  </Button>
                  <Button
                    data-testid="button-cancel-edit"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="border-white/20"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3 justify-center md:justify-start mb-1 sm:mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">{user.username || user.firstName || "Anonymous"}</h1>
                  {user.isOnline && (
                    <span className="w-2 h-2 sm:w-3 sm:h-3 bg-green-400 rounded-full animate-pulse" />
                  )}
                </div>
                <p className="text-[#F04D98] font-medium text-sm sm:text-base mb-1 sm:mb-2">{user.title || "Aspiring Charmer"}</p>
                <p className="text-gray-400 text-sm mb-3 sm:mb-4 italic-whisper">{user.bio || "A mysterious charmer..."}</p>

                <div className="flex gap-4 justify-center md:justify-start text-xs sm:text-sm mb-3">
                  <span className="text-gray-400">
                    <strong className="text-white">{followerCount}</strong> followers
                  </span>
                  <span className="text-gray-400">
                    <strong className="text-white">{followingCount}</strong> following
                  </span>
                </div>
                
                <SocialLinks user={user} />
              </>
            )}
          </div>

          <div className="flex flex-col gap-2">
            {isOwnProfile ? (
              !isEditing && (
                <>
                  <Button 
                    data-testid="button-edit-profile"
                    onClick={startEdit}
                    variant="outline" 
                    className="border-white/20"
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                  <ShareButton 
                    title="Check out my Sacred Rizz Profile"
                    text={`Level ${user.level} charmer with a ${user.highestScore || 0} high score on Sacred Rizz!`}
                    url={typeof window !== 'undefined' ? `${window.location.origin}/profile/${profileUserId}` : ''}
                  />
                </>
              )
            ) : isAuthenticated && (
              <Button
                data-testid="button-follow"
                onClick={() => followMutation.mutate()}
                disabled={followMutation.isPending}
                className={isFollowing ? "bg-white/10" : "bg-[#F04D98]"}
              >
                <Users className="h-4 w-4 mr-2" />
                {isFollowing ? "Unfollow" : "Follow"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8">
          <ImageStatBox image={starsImage} value={user.highestScore || 0} label="Best Score" />
          <ImageStatBox image={energyImage} value={user.xp || 0} label="XP" />
          <ImageStatBox image={fireImage} value={user.streak || 0} label="Streak" />
          <ImageStatBox image={hourglassImage} value={user.totalSessions || 0} label="Sessions" />
        </div>
        </div>
      </motion.div>

      <Tabs defaultValue="scores" className="w-full">
        <TabsList className="bg-white/5 border border-white/10 flex-wrap h-auto gap-1">
          <TabsTrigger value="scores" data-testid="tab-scores">Recent Scores</TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">Achievements</TabsTrigger>
          <TabsTrigger value="cosmic" data-testid="tab-cosmic">Cosmic Identity</TabsTrigger>
        </TabsList>

        <TabsContent value="scores" className="mt-6">
          {scores.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Trophy className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>No scores yet</p>
            </div>
          ) : (
            <div className="space-y-3">
              {scores.map((score) => (
                <motion.div
                  key={score.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  data-testid={`score-${score.id}`}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">
                      {score.score}
                    </div>
                    <div>
                      <p className="text-sm text-gray-400">
                        {score.createdAt ? formatDistanceToNow(new Date(score.createdAt), { addSuffix: true }) : "recently"}
                      </p>
                      <p className="text-xs text-gray-500">{score.mode || "classic"} mode</p>
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="bg-yellow-500/20 text-yellow-400 px-2 py-1 rounded">C: {score.confidence}</span>
                    <span className="bg-pink-500/20 text-pink-400 px-2 py-1 rounded">W: {score.warmth}</span>
                    <span className="bg-purple-500/20 text-purple-400 px-2 py-1 rounded">P: {score.playfulness}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="mt-6">
          {achievements.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <Trophy className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>No achievements unlocked yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {achievements.map((achievement) => (
                <motion.div
                  key={achievement.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  data-testid={`achievement-${achievement.id}`}
                  className="bg-white/5 border border-white/10 rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="text-4xl">{achievement.icon}</div>
                  <div>
                    <p className="font-semibold">{achievement.title}</p>
                    <p className="text-sm text-gray-400">{achievement.description}</p>
                    <p className="text-xs text-[#F04D98] mt-1">
                      Unlocked {formatDistanceToNow(new Date(achievement.unlockedAt), { addSuffix: true })}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="cosmic" className="mt-6">
          {personalityProfile ? (
              <div className="space-y-6">
                {personalityProfile.astroProfile && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/5 border border-white/10 rounded-xl p-4"
                  >
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Star className="w-5 h-5 text-amber-400" />
                      Astrology
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {personalityProfile.astroProfile.sunSign && (
                        <CosmicBadge label="Sun Sign" value={personalityProfile.astroProfile.sunSign} color="amber" />
                      )}
                      {personalityProfile.astroProfile.moonSign && (
                        <CosmicBadge label="Moon Sign" value={personalityProfile.astroProfile.moonSign} color="purple" />
                      )}
                      {personalityProfile.astroProfile.risingSign && (
                        <CosmicBadge label="Rising Sign" value={personalityProfile.astroProfile.risingSign} color="pink" />
                      )}
                      {personalityProfile.astroProfile.dominantElement && (
                        <CosmicBadge label="Element" value={personalityProfile.astroProfile.dominantElement} color="blue" />
                      )}
                    </div>
                  </motion.div>
                )}

                {personalityProfile.humanDesign && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-white/5 border border-white/10 rounded-xl p-4"
                  >
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-purple-400" />
                      Human Design
                    </h3>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {personalityProfile.humanDesign.type && (
                        <CosmicBadge label="Type" value={personalityProfile.humanDesign.type} color="purple" />
                      )}
                      {personalityProfile.humanDesign.strategy && (
                        <CosmicBadge label="Strategy" value={personalityProfile.humanDesign.strategy} color="blue" />
                      )}
                      {personalityProfile.humanDesign.authority && (
                        <CosmicBadge label="Authority" value={personalityProfile.humanDesign.authority} color="green" />
                      )}
                      {personalityProfile.humanDesign.profile && (
                        <CosmicBadge label="Profile" value={personalityProfile.humanDesign.profile} color="amber" />
                      )}
                    </div>
                  </motion.div>
                )}

                {personalityProfile.personalityDimensions && personalityProfile.personalityDimensions.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-white/5 border border-white/10 rounded-xl p-4"
                  >
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                      <Target className="w-5 h-5 text-[#F04D98]" />
                      Personality Types
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {personalityProfile.personalityDimensions.map((dim) => (
                        <div key={dim.framework} className="bg-gradient-to-br from-[#F04D98]/10 to-purple-600/10 border border-[#F04D98]/20 rounded-xl p-4 text-center">
                          <p className="text-xs text-gray-400 mb-1 uppercase">{dim.framework}</p>
                          <p className="font-bold text-lg text-[#F04D98]">{dim.primaryType || "Not Set"}</p>
                          {dim.quizCompleted && (
                            <p className="text-xs text-green-400 mt-1">Quiz Completed</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}

                {(!personalityProfile.astroProfile && !personalityProfile.humanDesign && 
                  (!personalityProfile.personalityDimensions || personalityProfile.personalityDimensions.length === 0)) && (
                  <div className="text-center py-12">
                    <Star className="h-12 w-12 mx-auto mb-4 text-[#F04D98] opacity-50" />
                    <p className="text-gray-400 mb-4">Your cosmic identity awaits discovery!</p>
                    <Link href="/cosmic-identity">
                      <Button className="bg-gradient-to-r from-[#F04D98] to-purple-600">
                        <Star className="w-4 h-4 mr-2" />
                        Discover Your Cosmic Identity
                      </Button>
                    </Link>
                  </div>
                )}

                <div className="text-center">
                  <Link href="/cosmic-identity">
                    <Button variant="outline" className="border-[#F04D98]/50 text-[#F04D98]">
                      <Edit2 className="w-4 h-4 mr-2" />
                      Edit Cosmic Identity
                    </Button>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="text-center py-12">
                <Star className="h-12 w-12 mx-auto mb-4 text-[#F04D98] opacity-50" />
                <p className="text-gray-400 mb-4">Unlock your cosmic identity to find compatible matches!</p>
                <Link href="/cosmic-identity">
                  <Button className="bg-gradient-to-r from-[#F04D98] to-purple-600">
                    <Star className="w-4 h-4 mr-2" />
                    Discover Your Cosmic Identity
                  </Button>
                </Link>
              </div>
            )}
          </TabsContent>
      </Tabs>
    </div>
  );
}

function ImageStatBox({ image, value, label }: { image: string; value: number; label: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(240, 77, 152, 0.2)" }}
      className="relative overflow-hidden h-24"
      style={{ borderRadius: '16px' }}
    >
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714]/95 via-[#0B0714]/60 to-[#0B0714]/30" />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 80%, rgba(240, 77, 152, 0.15) 0%, transparent 50%)' }}
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end p-3 text-center">
        <p className="text-xl font-display font-bold text-white text-shadow-glow">{value.toLocaleString()}</p>
        <p className="text-xs text-gray-300 italic-whisper">{label}</p>
      </div>
    </motion.div>
  );
}
