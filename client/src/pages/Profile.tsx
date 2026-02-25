import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute, Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { 
  User, Trophy, Flame, Zap, Star, Users, Edit2, Check, X,
  Calendar, Target, TrendingUp, Twitter, Instagram, Youtube, Link2, Share2, ExternalLink,
  Brain, Heart, Play, RefreshCw, Loader2, Sparkles, MapPin, Clock, Hand, Camera
} from "lucide-react";
import { CameraCapture } from "@/components/CameraCapture";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import type { User as UserType, RizzScore, Achievement } from "@shared/schema";
import QuizWizard from "@/components/QuizWizard";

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
  birthData: { birthDate?: string; birthTime?: string; birthCity?: string; birthCountry?: string } | null;
  astroProfile: { 
    sunSign?: string; moonSign?: string; risingSign?: string; dominantElement?: string;
    venusSign?: string; marsSign?: string; mercurySign?: string; astroArchetype?: string;
    loveCard?: string; loveCardSuit?: string; loveCardMeaning?: string;
  } | null;
  humanDesign: { 
    type?: string; strategy?: string; authority?: string; profile?: string;
    signature?: string; notSelfTheme?: string; incarnationCross?: string;
  } | null;
  personalityDimensions: Array<{
    framework: string;
    primaryType: string;
    scores: Record<string, number> | null;
    quizCompleted: boolean;
  }>;
  palmReading?: {
    palmShape?: string;
    heartLine?: any;
    headLine?: any;
    lifeLine?: any;
    loveInsights?: string;
    overallInterpretation?: string;
  } | null;
  user: { zodiacSign?: string } | null;
  nickname?: string;
};

const ZODIAC_EMOJI: Record<string, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋",
  Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏",
  Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

const ENNEAGRAM_NAMES: Record<string, string> = {
  "1": "The Reformer", "2": "The Helper", "3": "The Achiever",
  "4": "The Individualist", "5": "The Investigator", "6": "The Loyalist",
  "7": "The Enthusiast", "8": "The Challenger", "9": "The Peacemaker",
};

const LOVE_LANGUAGE_NAMES: Record<string, string> = {
  words: "Words of Affirmation", acts: "Acts of Service", gifts: "Receiving Gifts",
  time: "Quality Time", touch: "Physical Touch",
};

function CosmicBadge({ label, value, color = "pink" }: { label: string; value: string; color?: string }) {
  const colors: Record<string, string> = {
    pink: "from-[#8B0000]/20 to-[#DC143C]/20 border-[#8B0000]/30 text-[#8B0000]",
    purple: "from-[#6B0000]/20 to-[#6B0000]/20 border-[#8B0000]/30 text-[#DC143C]",
    amber: "from-[#CD7F32]/20 to-yellow-600/20 border-[#CD7F32]/30 text-[#CD7F32]",
    blue: "from-[#DC143C]/20 to-cyan-600/20 border-[#8B0000]/30 text-#CD7F32",
    green: "from-emerald-600/20 to-green-600/20 border-emerald-500/30 text-emerald-400",
  };
  return (
    <div className={`bg-gradient-to-br ${colors[color]} border rounded-xl p-3 text-center`}>
      <p className="text-xs text-[#A97142]/80 mb-1">{label}</p>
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
                className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#8B0000]/20 to-[#FF6B6B]/20 flex items-center justify-center hover:from-[#8B0000]/40 hover:to-[#FF6B6B]/40 transition-colors"
                data-testid="link-instagram"
              >
                <Instagram className="w-4 h-4 text-[#8B0000]" />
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
                className="w-8 h-8 rounded-lg bg-[#120808]/10 flex items-center justify-center hover:bg-[#120808]/20 transition-colors"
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
                className="w-8 h-8 rounded-lg bg-[#6B0000]/20 flex items-center justify-center hover:bg-[#6B0000]/40 transition-colors"
                data-testid="link-youtube"
              >
                <Youtube className="w-4 h-4 text-[#8B0000]" />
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

function ProfileCard({ title, icon: Icon, children, completed }: {
  title: string;
  icon: any;
  children: React.ReactNode;
  completed?: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#120808]/5 to-transparent backdrop-blur-sm"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#8B0000]/10 rounded-full blur-3xl" />
      <div className="relative p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
              <Icon className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
          </div>
          {completed && (
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
              <Check className="w-3 h-3 mr-1" />
              Verified
            </Badge>
          )}
        </div>
        {children}
      </div>
    </motion.div>
  );
}

export default function Profile() {
  const { user: currentUser, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, params] = useRoute("/profile/:userId");
  const profileUserId = params?.userId || currentUser?.id;
  const isOwnProfile = !params?.userId || params.userId === currentUser?.id;

  const [isEditing, setIsEditing] = useState(false);
  const [editUsername, setEditUsername] = useState("");
  const [editBio, setEditBio] = useState("");
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCountry, setBirthCountry] = useState("");
  const [activeQuiz, setActiveQuiz] = useState<"mbti" | "enneagram" | "love_languages" | null>(null);

  const handlePhotoCapture = async (imageBlob: Blob) => {
    setIsUploadingPhoto(true);
    try {
      const urlRes = await fetch("/api/profile/photo", {
        method: "POST",
        credentials: "include",
      });
      if (!urlRes.ok) throw new Error("Failed to get upload URL");
      const { uploadURL, objectPath } = await urlRes.json();

      await fetch(uploadURL, {
        method: "PUT",
        body: imageBlob,
        headers: { "Content-Type": "image/jpeg" },
      });

      const confirmRes = await fetch("/api/profile/photo/confirm", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ objectPath }),
      });
      if (!confirmRes.ok) throw new Error("Failed to save photo");

      queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Photo updated!", description: "Your profile photo has been saved." });
    } catch (error) {
      console.error("Photo upload error:", error);
      toast({ title: "Upload failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsUploadingPhoto(false);
    }
  };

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

  const saveBirthDataMutation = useMutation({
    mutationFn: async () => {
      const dateToSave = birthDate || (personalityProfile?.birthData?.birthDate ? new Date(personalityProfile.birthData.birthDate).toISOString().split('T')[0] : null);
      if (!dateToSave) throw new Error("Birth date is required");
      return apiRequest("POST", "/api/personality/birth-data", {
        birthDate: new Date(dateToSave).toISOString(),
        birthTime: birthTime || personalityProfile?.birthData?.birthTime || null,
        birthCity: birthCity || personalityProfile?.birthData?.birthCity || null,
        birthCountry: birthCountry || personalityProfile?.birthData?.birthCountry || null,
      });
    },
    onSuccess: async (data: any) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      const xpMsg = data?.xpAwarded ? ` +${data.xpAwarded} XP!` : "";
      toast({ title: "Birth data saved!", description: `Calculating your cosmic profile...${xpMsg}` });
      calculateProfileMutation.mutate();
    },
    onError: (error: any) => {
      toast({ title: "Error", description: error?.message || "Failed to save birth data", variant: "destructive" });
    },
  });

  const calculateProfileMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/personality/calculate");
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      const xpMsg = data?.xpAwarded ? ` +${data.xpAwarded} XP!` : "";
      toast({ title: "Cosmic identity revealed!", description: `Your profile is ready${xpMsg}` });
    },
  });

  const saveDimensionMutation = useMutation({
    mutationFn: async ({ framework, primaryType, scores }: { framework: string; primaryType: string; scores: Record<string, number> }) => {
      return apiRequest("POST", "/api/personality/dimension", { framework, primaryType, scores, quizCompleted: true });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      const xpMsg = data?.xpAwarded ? ` +${data.xpAwarded} XP!` : "";
      toast({ title: "Assessment complete!", description: `Your results have been saved${xpMsg}` });
    },
  });

  const handleQuizComplete = (result: { primaryType: string; scores: Record<string, number> }) => {
    if (activeQuiz) {
      saveDimensionMutation.mutate({ framework: activeQuiz, primaryType: result.primaryType, scores: result.scores });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-pulse text-[#8B0000]">Loading profile...</div>
      </div>
    );
  }

  if (!profile?.user) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center p-4">
        <User className="h-16 w-16 text-[#A97142]/50 mb-4" />
        <h2 className="text-xl font-semibold mb-2">Profile Not Found</h2>
        <p className="text-[#A97142]/80">This user doesn't exist or their profile is private.</p>
      </div>
    );
  }

  const { user, scores, achievements, followerCount, followingCount } = profile;
  const hasAstro = personalityProfile?.astroProfile?.sunSign;
  const hasHD = personalityProfile?.humanDesign?.type;
  const mbti = personalityProfile?.personalityDimensions?.find((d) => d.framework === 'mbti');
  const enneagram = personalityProfile?.personalityDimensions?.find((d) => d.framework === 'enneagram');
  const loveLang = personalityProfile?.personalityDimensions?.find((d) => d.framework === 'love_languages');

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
      <AnimatePresence>
        {activeQuiz && (
          <QuizWizard
            framework={activeQuiz}
            onComplete={handleQuizComplete}
            onClose={() => setActiveQuiz(null)}
          />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={moonImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/50" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(139, 0, 0, 0.25) 0%, transparent 60%)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="relative z-10 p-4 sm:p-8">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-4 sm:gap-6">
          <motion.div
            animate={{ boxShadow: ['0 0 20px rgba(139, 0, 0, 0.3)', '0 0 40px rgba(139, 0, 0, 0.5)', '0 0 20px rgba(139, 0, 0, 0.3)'] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            className="relative"
          >
            <Avatar className="h-20 w-20 sm:h-24 sm:w-24 border-4 border-[#8B0000]/50">
              <AvatarImage src={user.profileImageUrl ? (user.profileImageUrl.startsWith('/objects/') ? user.profileImageUrl : user.profileImageUrl) : undefined} />
              <AvatarFallback className="bg-[#8B0000] text-white text-2xl sm:text-3xl">
                {(user.firstName?.[0] || user.email?.[0] || "?").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {isOwnProfile && (
              <CameraCapture
                onCapture={handlePhotoCapture}
                isUploading={isUploadingPhoto}
                trigger={
                  <button
                    className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] flex items-center justify-center border-2 border-[#0A0505] hover:scale-110 transition-transform cursor-pointer"
                    data-testid="button-change-photo"
                  >
                    <Camera className="w-4 h-4 text-white" />
                  </button>
                }
              />
            )}
          </motion.div>

          <div className="flex-1 text-center md:text-left">
            {isEditing ? (
              <div className="space-y-3">
                <Input
                  data-testid="input-username"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  placeholder="Username"
                  className="bg-[#120808]/10 border-white/20 text-white"
                />
                <Input
                  data-testid="input-bio"
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  placeholder="Bio"
                  className="bg-[#120808]/10 border-white/20 text-white"
                />
                <div className="flex gap-2 justify-center md:justify-start">
                  <Button
                    size="sm"
                    onClick={() => updateMutation.mutate()}
                    disabled={updateMutation.isPending}
                    className="bg-green-600 hover:bg-green-700"
                    data-testid="button-save-profile"
                  >
                    <Check className="w-4 h-4 mr-1" />
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setIsEditing(false)}
                    className="border-white/20"
                    data-testid="button-cancel-edit"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2 justify-center md:justify-start flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold font-display text-glow-strong" data-testid="text-username">
                    {user.username || user.firstName || "Mysterious Soul"}
                  </h1>
                  {(user as any).title && (
                    <Badge className="bg-gradient-to-r from-[#8B0000]/30 to-[#DC143C]/30 border-[#8B0000]/50 text-[#8B0000]">
                      {(user as any).title}
                    </Badge>
                  )}
                  {personalityProfile?.nickname && (
                    <Badge className="bg-gradient-to-r from-[#6B0000]/30 to-[#6B0000]/30 border-[#8B0000]/50 text-[#DC143C]">
                      <Sparkles className="w-3 h-3 mr-1" />
                      {personalityProfile.nickname}
                    </Badge>
                  )}
                </div>
                <p className="text-[#A97142]/80 text-sm mt-1" data-testid="text-bio">
                  {(user as any).bio || "No bio yet"}
                </p>
                <SocialLinks user={user} />
                <div className="flex gap-4 mt-3 justify-center md:justify-start text-sm">
                  <Link href={`/followers/${user.id}`} className="hover:text-[#8B0000] transition-colors">
                    <span className="font-semibold" data-testid="text-followers">{followerCount}</span>
                    <span className="text-[#A97142]/80 ml-1">Followers</span>
                  </Link>
                  <Link href={`/following/${user.id}`} className="hover:text-[#8B0000] transition-colors">
                    <span className="font-semibold" data-testid="text-following">{followingCount}</span>
                    <span className="text-[#A97142]/80 ml-1">Following</span>
                  </Link>
                </div>
              </>
            )}
          </div>

          <div className="flex gap-2">
            {isOwnProfile ? (
              !isEditing && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setEditUsername(user.username || "");
                    setEditBio((user as any).bio || "");
                    setIsEditing(true);
                  }}
                  className="border-[#8B0000]/50 text-[#8B0000] hover:bg-[#8B0000]/10"
                  data-testid="button-edit-profile"
                >
                  <Edit2 className="w-4 h-4 mr-1" />
                  Edit
                </Button>
              )
            ) : (
              <Button
                size="sm"
                onClick={() => followMutation.mutate()}
                disabled={followMutation.isPending}
                className={isFollowing 
                  ? "bg-[#120808]/10 text-white hover:bg-[#120808]/20" 
                  : "bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#6B0000] hover:to-[#A0001C]"
                }
                data-testid="button-follow"
              >
                {isFollowing ? "Following" : "Follow"}
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:gap-3 mt-6">
          <ImageStatBox image={starsImage} value={scores[0]?.score || 0} label="Best Score" />
          <ImageStatBox image={energyImage} value={user.xp || 0} label="XP" />
          <ImageStatBox image={fireImage} value={user.streak || 0} label="Streak" />
          <ImageStatBox image={hourglassImage} value={scores.length} label="Sessions" />
        </div>
        </div>
      </motion.div>

      <Tabs defaultValue="cosmic" className="w-full">
        <TabsList className="bg-[#120808]/5 border border-white/10 flex-wrap h-auto gap-1">
          <TabsTrigger value="cosmic" data-testid="tab-cosmic">Cosmic Identity</TabsTrigger>
          <TabsTrigger value="personality" data-testid="tab-personality">Personality</TabsTrigger>
          <TabsTrigger value="scores" data-testid="tab-scores">Scores</TabsTrigger>
          <TabsTrigger value="achievements" data-testid="tab-achievements">Achievements</TabsTrigger>
        </TabsList>

        <TabsContent value="cosmic" className="mt-6 space-y-6">
          {isOwnProfile && (
            <ProfileCard title="Birth Information" icon={Calendar} completed={!!personalityProfile?.birthData?.birthDate}>
              <p className="text-[#A97142]/80 text-sm mb-4">
                Your birth data is the foundation of your cosmic profile. This unlocks your astrological chart, Human Design, and Love Card.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-[#A97142]">Birth Date</Label>
                  <Input
                    type="date"
                    value={birthDate || (personalityProfile?.birthData?.birthDate ? new Date(personalityProfile.birthData.birthDate).toISOString().split('T')[0] : "")}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="bg-[#120808]/5 border-white/10 mt-1"
                    data-testid="input-birth-date"
                  />
                </div>
                <div>
                  <Label className="text-[#A97142]">Birth Time (optional)</Label>
                  <Input
                    type="time"
                    value={birthTime || personalityProfile?.birthData?.birthTime || ""}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="bg-[#120808]/5 border-white/10 mt-1"
                    data-testid="input-birth-time"
                  />
                </div>
                <div>
                  <Label className="text-[#A97142]">Birth City</Label>
                  <Input
                    placeholder="e.g., Los Angeles"
                    value={birthCity || personalityProfile?.birthData?.birthCity || ""}
                    onChange={(e) => setBirthCity(e.target.value)}
                    className="bg-[#120808]/5 border-white/10 mt-1"
                    data-testid="input-birth-city"
                  />
                </div>
                <div>
                  <Label className="text-[#A97142]">Birth Country</Label>
                  <Input
                    placeholder="e.g., United States"
                    value={birthCountry || personalityProfile?.birthData?.birthCountry || ""}
                    onChange={(e) => setBirthCountry(e.target.value)}
                    className="bg-[#120808]/5 border-white/10 mt-1"
                    data-testid="input-birth-country"
                  />
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button
                  onClick={() => saveBirthDataMutation.mutate()}
                  disabled={saveBirthDataMutation.isPending || calculateProfileMutation.isPending || (!birthDate && !personalityProfile?.birthData?.birthDate)}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                  data-testid="button-save-birth"
                >
                  {(saveBirthDataMutation.isPending || calculateProfileMutation.isPending) ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  {saveBirthDataMutation.isPending ? "Saving..." : calculateProfileMutation.isPending ? "Calculating..." : "Reveal My Cosmic Identity"}
                </Button>
              </div>
            </ProfileCard>
          )}

          {hasAstro && (
            <ProfileCard title="Astrological Chart" icon={Star} completed>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                  <div className="text-3xl mb-1">{ZODIAC_EMOJI[personalityProfile!.astroProfile!.sunSign!] || "☀️"}</div>
                  <div className="text-sm text-[#A97142]/80">Sun Sign</div>
                  <div className="font-semibold text-white">{personalityProfile!.astroProfile!.sunSign}</div>
                </div>
                {personalityProfile!.astroProfile!.moonSign && (
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🌙</div>
                    <div className="text-sm text-[#A97142]/80">Moon Sign</div>
                    <div className="font-semibold text-white">{personalityProfile!.astroProfile!.moonSign}</div>
                  </div>
                )}
                {personalityProfile!.astroProfile!.risingSign && (
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">⬆️</div>
                    <div className="text-sm text-[#A97142]/80">Rising Sign</div>
                    <div className="font-semibold text-white">{personalityProfile!.astroProfile!.risingSign}</div>
                  </div>
                )}
                {personalityProfile!.astroProfile!.venusSign && (
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">💕</div>
                    <div className="text-sm text-[#A97142]/80">Venus Sign</div>
                    <div className="font-semibold text-white">{personalityProfile!.astroProfile!.venusSign}</div>
                  </div>
                )}
                {personalityProfile!.astroProfile!.marsSign && (
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🔥</div>
                    <div className="text-sm text-[#A97142]/80">Mars Sign</div>
                    <div className="font-semibold text-white">{personalityProfile!.astroProfile!.marsSign}</div>
                  </div>
                )}
                {personalityProfile!.astroProfile!.dominantElement && (
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">✨</div>
                    <div className="text-sm text-[#A97142]/80">Element</div>
                    <div className="font-semibold text-white">{personalityProfile!.astroProfile!.dominantElement}</div>
                  </div>
                )}
              </div>
              
              {personalityProfile!.astroProfile!.loveCard && (
                <div className="mt-6 bg-gradient-to-br from-[#8B0000]/30 to-[#6B0000]/30 rounded-2xl p-6 border border-[#8B0000]/30">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="text-4xl">💕</div>
                    <div>
                      <div className="text-sm text-[#8B0000] uppercase tracking-wider">Your Love Card</div>
                      <div className="text-2xl font-bold text-white">{personalityProfile!.astroProfile!.loveCard}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mb-3">
                    <Badge className="bg-[#120808]/10 text-[#A97142]">{personalityProfile!.astroProfile!.loveCardSuit}</Badge>
                    <span className="text-xs text-[#A97142]/80">Used for compatibility matching</span>
                  </div>
                  {personalityProfile!.astroProfile!.loveCardMeaning && (
                    <p className="text-[#A97142] italic leading-relaxed">
                      {personalityProfile!.astroProfile!.loveCardMeaning}
                    </p>
                  )}
                </div>
              )}
            </ProfileCard>
          )}

          {hasHD && (
            <ProfileCard title="Human Design" icon={Zap} completed>
              <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center mb-4">
                <div className="text-4xl mb-2">✨</div>
                <div className="text-2xl font-bold text-white mb-1">{personalityProfile!.humanDesign!.type}</div>
                {personalityProfile!.humanDesign!.profile && (
                  <div className="text-[#8B0000]">{personalityProfile!.humanDesign!.profile} Profile</div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                {personalityProfile!.humanDesign!.strategy && (
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Strategy</div>
                    <div className="font-semibold">{personalityProfile!.humanDesign!.strategy}</div>
                  </div>
                )}
                {personalityProfile!.humanDesign!.authority && (
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Authority</div>
                    <div className="font-semibold">{personalityProfile!.humanDesign!.authority}</div>
                  </div>
                )}
                {personalityProfile!.humanDesign!.signature && (
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Signature</div>
                    <div className="font-semibold text-green-400">{personalityProfile!.humanDesign!.signature}</div>
                  </div>
                )}
                {personalityProfile!.humanDesign!.notSelfTheme && (
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Not-Self Theme</div>
                    <div className="font-semibold text-[#DC143C]">{personalityProfile!.humanDesign!.notSelfTheme}</div>
                  </div>
                )}
              </div>
              {personalityProfile!.humanDesign!.incarnationCross && (
                <div className="mt-4 bg-[#120808]/5 rounded-xl p-4">
                  <div className="text-sm text-[#A97142]/80">Incarnation Cross</div>
                  <div className="font-semibold">{personalityProfile!.humanDesign!.incarnationCross}</div>
                </div>
              )}
            </ProfileCard>
          )}

          {personalityProfile?.palmReading && (
            <ProfileCard title="Palm Reading" icon={Hand} completed>
              <div className="grid grid-cols-3 gap-3 text-center mb-4">
                <div className="bg-[#120808]/5 rounded-xl p-3">
                  <div className="text-xl mb-1">💗</div>
                  <div className="text-xs text-[#A97142]/80">Heart Line</div>
                  <div className="text-sm text-white">Love & Emotions</div>
                </div>
                <div className="bg-[#120808]/5 rounded-xl p-3">
                  <div className="text-xl mb-1">🧠</div>
                  <div className="text-xs text-[#A97142]/80">Head Line</div>
                  <div className="text-sm text-white">Mind & Logic</div>
                </div>
                <div className="bg-[#120808]/5 rounded-xl p-3">
                  <div className="text-xl mb-1">🌟</div>
                  <div className="text-xs text-[#A97142]/80">Life Line</div>
                  <div className="text-sm text-white">Vitality & Path</div>
                </div>
              </div>
              {personalityProfile.palmReading.loveInsights && (
                <div className="bg-gradient-to-br from-[#CD7F32]/20 to-[#8B0000]/20 rounded-xl p-4 border border-[#CD7F32]/30">
                  <div className="text-sm text-[#CD7F32] mb-2">Love Insights</div>
                  <p className="text-[#A97142] text-sm">{personalityProfile.palmReading.loveInsights}</p>
                </div>
              )}
            </ProfileCard>
          )}

          {!hasAstro && !hasHD && !isOwnProfile && (
            <div className="text-center py-12 text-[#A97142]/80">
              <Star className="h-12 w-12 mx-auto mb-3 opacity-20" />
              <p>This user hasn't revealed their cosmic identity yet</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="personality" className="mt-6 space-y-6">
          <ProfileCard title="MBTI Type" icon={Brain} completed={mbti?.quizCompleted}>
            {mbti?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">{mbti.primaryType}</div>
                  <div className="text-[#A97142]/80 text-sm">Verified through assessment</div>
                </div>
                {isOwnProfile && (
                  <Button variant="outline" onClick={() => setActiveQuiz("mbti")} className="w-full border-white/20" data-testid="button-retake-mbti">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retake Assessment
                  </Button>
                )}
              </div>
            ) : isOwnProfile ? (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">Discover your personality type through a 20-question assessment.</p>
                <Button onClick={() => setActiveQuiz("mbti")} className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]" data-testid="button-take-mbti">
                  <Play className="w-4 h-4 mr-2" />
                  Take Test (5 min)
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-[#A97142]/80">
                <Brain className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>Not completed yet</p>
              </div>
            )}
          </ProfileCard>

          <ProfileCard title="Enneagram Type" icon={Heart} completed={enneagram?.quizCompleted}>
            {enneagram?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">Type {enneagram.primaryType}</div>
                  <div className="text-[#8B0000]">{ENNEAGRAM_NAMES[enneagram.primaryType]}</div>
                </div>
                {isOwnProfile && (
                  <Button variant="outline" onClick={() => setActiveQuiz("enneagram")} className="w-full border-white/20" data-testid="button-retake-enneagram">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retake Assessment
                  </Button>
                )}
              </div>
            ) : isOwnProfile ? (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">Uncover your core motivations through a 27-question assessment.</p>
                <Button onClick={() => setActiveQuiz("enneagram")} className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]" data-testid="button-take-enneagram">
                  <Play className="w-4 h-4 mr-2" />
                  Take Test (7 min)
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-[#A97142]/80">
                <Heart className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>Not completed yet</p>
              </div>
            )}
          </ProfileCard>

          <ProfileCard title="Love Language" icon={Heart} completed={loveLang?.quizCompleted}>
            {loveLang?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-2">💕</div>
                  <div className="text-2xl font-bold text-white mb-1">{LOVE_LANGUAGE_NAMES[loveLang.primaryType]}</div>
                </div>
                {isOwnProfile && (
                  <Button variant="outline" onClick={() => setActiveQuiz("love_languages")} className="w-full border-white/20" data-testid="button-retake-love">
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Retake Assessment
                  </Button>
                )}
              </div>
            ) : isOwnProfile ? (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">Discover how you give and receive love through 30 paired questions.</p>
                <Button onClick={() => setActiveQuiz("love_languages")} className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]" data-testid="button-take-love">
                  <Play className="w-4 h-4 mr-2" />
                  Take Test (8 min)
                </Button>
              </div>
            ) : (
              <div className="text-center py-6 text-[#A97142]/80">
                <Heart className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>Not completed yet</p>
              </div>
            )}
          </ProfileCard>
        </TabsContent>

        <TabsContent value="scores" className="mt-6">
          {scores.length === 0 ? (
            <div className="text-center py-12 text-[#A97142]/80">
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
                  className="bg-[#120808]/5 border border-white/10 rounded-xl p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold bg-gradient-to-r from-[#8B0000] to-[#DC143C] bg-clip-text text-transparent">
                      {score.score}
                    </div>
                    <div>
                      <p className="text-sm text-[#A97142]/80">
                        {score.createdAt ? formatDistanceToNow(new Date(score.createdAt), { addSuffix: true }) : "recently"}
                      </p>
                      <p className="text-xs text-[#A97142]/60">{score.mode || "classic"} mode</p>
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <span className="bg-[#CD7F32]/20 text-yellow-400 px-2 py-1 rounded">C: {score.confidence}</span>
                    <span className="bg-[#8B0000]/20 text-[#DC143C] px-2 py-1 rounded">W: {score.warmth}</span>
                    <span className="bg-[#8B0000]/20 text-[#DC143C] px-2 py-1 rounded">P: {score.playfulness}</span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="achievements" className="mt-6">
          {achievements.length === 0 ? (
            <div className="text-center py-12 text-[#A97142]/80">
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
                  className="bg-[#120808]/5 border border-white/10 rounded-xl p-4 flex items-center gap-4"
                >
                  <div className="text-4xl">{achievement.icon}</div>
                  <div>
                    <p className="font-semibold">{achievement.title}</p>
                    <p className="text-sm text-[#A97142]/80">{achievement.description}</p>
                    <p className="text-xs text-[#8B0000] mt-1">
                      Unlocked {formatDistanceToNow(new Date(achievement.unlockedAt), { addSuffix: true })}
                    </p>
                  </div>
                </motion.div>
              ))}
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
      whileHover={{ scale: 1.03, boxShadow: "0 0 30px rgba(139, 0, 0, 0.2)" }}
      className="relative overflow-hidden h-24"
      style={{ borderRadius: '16px' }}
    >
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0A0505]/95 via-[#0A0505]/60 to-[#0A0505]/30" />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 80%, rgba(139, 0, 0, 0.15) 0%, transparent 50%)' }}
        animate={{ opacity: [0.4, 0.7, 0.4] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <div className="relative z-10 h-full flex flex-col justify-end p-3 text-center">
        <p className="text-xl font-display font-bold text-white text-shadow-glow">{value.toLocaleString()}</p>
        <p className="text-xs text-[#A97142] italic-whisper">{label}</p>
      </div>
    </motion.div>
  );
}
