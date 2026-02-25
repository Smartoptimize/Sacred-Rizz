import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, Moon, Sun, Sparkles, Heart, Brain, Zap, Users,
  Calendar, MapPin, Clock, ChevronRight, Check, Loader2, RefreshCw, Play,
  Compass, TrendingUp, Activity, Clover, Hand
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";
import QuizWizard from "@/components/QuizWizard";

const HOROSCOPE_TRADITIONS = [
  { id: "western", name: "Western", emoji: "♈" },
  { id: "chinese", name: "Chinese", emoji: "🐉" },
  { id: "mayan", name: "Mayan", emoji: "🌀" },
  { id: "druid", name: "Celtic", emoji: "🌳" },
  { id: "indian_lunar", name: "Vedic", emoji: "🕉️" },
];

import cosmicImage from "@assets/generated_images/moonlit_profile_silhouette_rare.png";

const ZODIAC_EMOJI: Record<string, string> = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋",
  Leo: "♌", Virgo: "♍", Libra: "♎", Scorpio: "♏",
  Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

const ENNEAGRAM_NAMES: Record<string, string> = {
  "1": "The Reformer",
  "2": "The Helper",
  "3": "The Achiever",
  "4": "The Individualist",
  "5": "The Investigator",
  "6": "The Loyalist",
  "7": "The Enthusiast",
  "8": "The Challenger",
  "9": "The Peacemaker",
};

const LOVE_LANGUAGE_NAMES: Record<string, string> = {
  words: "Words of Affirmation",
  acts: "Acts of Service",
  gifts: "Receiving Gifts",
  time: "Quality Time",
  touch: "Physical Touch",
};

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
      <div className="relative p-6">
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

export default function CosmicIdentity() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const searchString = useSearch();
  
  useSEO('/cosmic-identity');
  
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCountry, setBirthCountry] = useState("");
  
  const [activeQuiz, setActiveQuiz] = useState<"mbti" | "enneagram" | "love_languages" | null>(null);
  const [selectedTradition, setSelectedTradition] = useState("western");
  
  // Read tab from URL query parameter
  const params = new URLSearchParams(searchString);
  const initialTab = params.get("tab") || "birth";
  const [activeTab, setActiveTab] = useState(initialTab);
  
  useEffect(() => {
    const newTab = params.get("tab");
    if (newTab && ["birth", "astro", "human-design", "personality", "palm", "love-cards"].includes(newTab)) {
      setActiveTab(newTab);
    }
  }, [searchString]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["/api/personality/profile"],
    queryFn: async () => {
      const res = await fetch("/api/personality/profile", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });

  const { data: horoscope } = useQuery({
    queryKey: ["/api/cosmic/horoscopes/today", selectedTradition],
    queryFn: async () => {
      const res = await fetch(`/api/cosmic/horoscopes/today?tradition=${selectedTradition}`, { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: dailyGuidance } = useQuery({
    queryKey: ["/api/cosmic/daily-guidance"],
    queryFn: async () => {
      const res = await fetch("/api/cosmic/daily-guidance", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: biorhythm } = useQuery({
    queryKey: ["/api/cosmic/biorhythm"],
    queryFn: async () => {
      const res = await fetch("/api/cosmic/biorhythm", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: luck } = useQuery({
    queryKey: ["/api/cosmic/luck"],
    queryFn: async () => {
      const res = await fetch("/api/cosmic/luck", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const generateGuidanceMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cosmic/daily-guidance");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cosmic/daily-guidance"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Guidance generated!", description: "+15 XP for daily cosmic guidance" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate guidance", variant: "destructive" });
    },
  });

  const generateBiorhythmMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cosmic/biorhythm");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cosmic/biorhythm"] });
      toast({ title: "Biorhythm calculated!", description: "Your energy cycles revealed" });
    },
  });

  const generateLuckMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cosmic/luck");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cosmic/luck"] });
      toast({ title: "Luck indicators revealed!", description: "See your lucky elements for today" });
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
      toast({ title: "Cosmic identity revealed!", description: `Your astrological profile is ready${xpMsg}` });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to calculate profile", variant: "destructive" });
    },
  });

  const saveBirthDataMutation = useMutation({
    mutationFn: async () => {
      // Use local state if set, otherwise use existing profile data
      const dateToSave = birthDate || (profile?.birthData?.birthDate ? new Date(profile.birthData.birthDate).toISOString().split('T')[0] : null);
      const timeToSave = birthTime || profile?.birthData?.birthTime || null;
      const cityToSave = birthCity || profile?.birthData?.birthCity || null;
      const countryToSave = birthCountry || profile?.birthData?.birthCountry || null;
      
      if (!dateToSave) {
        throw new Error("Birth date is required");
      }
      
      return apiRequest("POST", "/api/personality/birth-data", {
        birthDate: new Date(dateToSave).toISOString(),
        birthTime: timeToSave,
        birthCity: cityToSave,
        birthCountry: countryToSave,
      });
    },
    onSuccess: async (data: any) => {
      await queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      const xpMsg = data?.xpAwarded ? ` +${data.xpAwarded} XP!` : "";
      toast({ title: "Birth data saved!", description: `Calculating your cosmic profile...${xpMsg}` });
      // Automatically calculate the profile after saving birth data
      calculateProfileMutation.mutate();
    },
    onError: (error: any) => {
      toast({ 
        title: "Error", 
        description: error?.message || "Failed to save birth data", 
        variant: "destructive" 
      });
    },
  });

  const saveDimensionMutation = useMutation({
    mutationFn: async ({ framework, primaryType, scores }: { framework: string; primaryType: string; scores: Record<string, number> }) => {
      return apiRequest("POST", "/api/personality/dimension", {
        framework,
        primaryType,
        scores,
        quizCompleted: true,
      });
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
      saveDimensionMutation.mutate({
        framework: activeQuiz,
        primaryType: result.primaryType,
        scores: result.scores,
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-[#8B0000]" />
      </div>
    );
  }

  const hasAstro = profile?.astroProfile?.sunSign;
  const hasHD = profile?.humanDesign?.type;
  const mbti = profile?.personalityDimensions?.find((d: any) => d.framework === 'mbti');
  const enneagram = profile?.personalityDimensions?.find((d: any) => d.framework === 'enneagram');
  const loveLang = profile?.personalityDimensions?.find((d: any) => d.framework === 'love_languages');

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
        className="relative overflow-hidden rounded-3xl mb-8"
      >
        <img src={cosmicImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/80 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-[#8B0000]" />
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
              Cosmic Identity
            </h1>
          </div>
          <p className="text-[#A97142]/80 max-w-lg">
            Discover your unique cosmic blueprint. Complete assessments to unlock personalized matches 
            and compatibility insights based on astrology, Human Design, and personality frameworks.
          </p>
          
          {profile?.nickname && (
            <div className="mt-4 inline-block">
              <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-[#8B0000]/30 to-[#DC143C]/30 border-[#8B0000]/50">
                <Sparkles className="w-4 h-4 mr-2" />
                {profile.nickname}
              </Badge>
            </div>
          )}
        </div>
      </motion.div>

      {/* Love Cards Quick Access */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <div 
          onClick={() => setActiveTab("love-cards")}
          className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#8B0000] to-[#6B0000] p-5 cursor-pointer hover:opacity-90 transition-opacity"
          data-testid="quick-love-cards"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#120808]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-4xl">💕</div>
              <div>
                <h3 className="text-lg font-semibold text-white">Love Cards Reading</h3>
                <p className="text-white/80 text-sm">Discover your romantic energy with a special card deck</p>
              </div>
            </div>
            <ChevronRight className="w-6 h-6 text-white/60" />
          </div>
        </div>
      </motion.div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="flex overflow-x-auto bg-[#120808]/5 border border-white/10 gap-1 p-1 sm:grid sm:grid-cols-6">
          <TabsTrigger value="birth" data-testid="tab-birth" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Calendar className="w-4 h-4 mr-1" />
            Birth
          </TabsTrigger>
          <TabsTrigger value="personality" data-testid="tab-personality" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Brain className="w-4 h-4 mr-1" />
            Tests
          </TabsTrigger>
          <TabsTrigger value="astro" data-testid="tab-astro" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Star className="w-4 h-4 mr-1" />
            Astro
          </TabsTrigger>
          <TabsTrigger value="human-design" data-testid="tab-human-design" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Zap className="w-4 h-4 mr-1" />
            Human Design
          </TabsTrigger>
          <TabsTrigger value="palm" data-testid="tab-palm" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Hand className="w-4 h-4 mr-1" />
            Palm
          </TabsTrigger>
          <TabsTrigger value="love-cards" data-testid="tab-love-cards" className="flex-shrink-0 sm:flex-shrink sm:justify-center">
            <Heart className="w-4 h-4 mr-1" />
            Love Cards
          </TabsTrigger>
        </TabsList>

        <TabsContent value="birth" className="space-y-6">
          <ProfileCard title="Birth Information" icon={Calendar} completed={!!profile?.birthData?.birthDate}>
            <p className="text-[#A97142]/80 text-sm mb-4">
              Your birth data is the foundation of your cosmic profile. This information is used to calculate 
              your astrological chart and Human Design type.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-[#A97142]">Birth Date</Label>
                <Input
                  type="date"
                  value={birthDate || (profile?.birthData?.birthDate ? new Date(profile.birthData.birthDate).toISOString().split('T')[0] : "")}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="bg-[#120808]/5 border-white/10 mt-1"
                  data-testid="input-birth-date"
                />
              </div>
              
              <div>
                <Label className="text-[#A97142]">Birth Time (optional but recommended)</Label>
                <Input
                  type="time"
                  value={birthTime || profile?.birthData?.birthTime || ""}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="bg-[#120808]/5 border-white/10 mt-1"
                  data-testid="input-birth-time"
                />
              </div>
              
              <div>
                <Label className="text-[#A97142]">Birth City</Label>
                <Input
                  placeholder="e.g., Los Angeles"
                  value={birthCity || profile?.birthData?.birthCity || ""}
                  onChange={(e) => setBirthCity(e.target.value)}
                  className="bg-[#120808]/5 border-white/10 mt-1"
                  data-testid="input-birth-city"
                />
              </div>
              
              <div>
                <Label className="text-[#A97142]">Birth Country</Label>
                <Input
                  placeholder="e.g., United States"
                  value={birthCountry || profile?.birthData?.birthCountry || ""}
                  onChange={(e) => setBirthCountry(e.target.value)}
                  className="bg-[#120808]/5 border-white/10 mt-1"
                  data-testid="input-birth-country"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => saveBirthDataMutation.mutate()}
                disabled={saveBirthDataMutation.isPending || calculateProfileMutation.isPending || (!birthDate && !profile?.birthData?.birthDate)}
                className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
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
        </TabsContent>

        <TabsContent value="astro" className="space-y-6">
          <ProfileCard title="Astrological Chart" icon={Star} completed={hasAstro}>
            {hasAstro ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">{ZODIAC_EMOJI[profile.astroProfile.sunSign] || "☀️"}</div>
                    <div className="text-sm text-[#A97142]/80">Sun Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.sunSign}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🌙</div>
                    <div className="text-sm text-[#A97142]/80">Moon Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.moonSign}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">⬆️</div>
                    <div className="text-sm text-[#A97142]/80">Rising Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.risingSign}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">💕</div>
                    <div className="text-sm text-[#A97142]/80">Venus Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.venusSign}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🔥</div>
                    <div className="text-sm text-[#A97142]/80">Mars Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.marsSign}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">💬</div>
                    <div className="text-sm text-[#A97142]/80">Mercury Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.mercurySign}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-gradient-to-br from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80 mb-1">Dominant Element</div>
                    <div className="font-semibold text-xl">{profile.astroProfile.dominantElement}</div>
                  </div>
                  <div className="bg-gradient-to-br from-[#6B0000]/20 to-[#DC143C]/20 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80 mb-1">Archetype</div>
                    <div className="font-semibold text-xl">{profile.astroProfile.astroArchetype}</div>
                  </div>
                </div>
                
                {profile.astroProfile.loveCard && (
                  <div className="mt-6 bg-gradient-to-br from-[#8B0000]/30 to-[#6B0000]/30 rounded-2xl p-6 border border-[#8B0000]/30">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="text-4xl">💕</div>
                      <div>
                        <div className="text-sm text-[#8B0000] uppercase tracking-wider">Your Love Card</div>
                        <div className="text-2xl font-bold text-white">{profile.astroProfile.loveCard}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mb-3">
                      <Badge className="bg-[#120808]/10 text-[#A97142]">{profile.astroProfile.loveCardSuit}</Badge>
                      <span className="text-xs text-[#A97142]/80">Used for compatibility matching</span>
                    </div>
                    <p className="text-[#A97142] italic leading-relaxed">
                      {profile.astroProfile.loveCardMeaning}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center py-8 text-[#A97142]/80">
                <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Complete your birth data to reveal your astrological chart</p>
              </div>
            )}
          </ProfileCard>

        </TabsContent>

        <TabsContent value="human-design" className="space-y-6">
          <ProfileCard title="Human Design" icon={Zap} completed={hasHD}>
            {hasHD ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-2">✨</div>
                  <div className="text-2xl font-bold text-white mb-1">{profile.humanDesign.type}</div>
                  <div className="text-[#8B0000]">{profile.humanDesign.profile} Profile</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Strategy</div>
                    <div className="font-semibold">{profile.humanDesign.strategy}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Authority</div>
                    <div className="font-semibold">{profile.humanDesign.authority}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Signature</div>
                    <div className="font-semibold text-green-400">{profile.humanDesign.signature}</div>
                  </div>
                  <div className="bg-[#120808]/5 rounded-xl p-4">
                    <div className="text-sm text-[#A97142]/80">Not-Self Theme</div>
                    <div className="font-semibold text-[#DC143C]">{profile.humanDesign.notSelfTheme}</div>
                  </div>
                </div>
                
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="text-sm text-[#A97142]/80">Incarnation Cross</div>
                  <div className="font-semibold">{profile.humanDesign.incarnationCross}</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-[#A97142]/80">
                <Zap className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Complete your birth data to reveal your Human Design</p>
              </div>
            )}
          </ProfileCard>
        </TabsContent>

        <TabsContent value="personality" className="space-y-6">
          <ProfileCard title="MBTI Type" icon={Brain} completed={mbti?.quizCompleted}>
            {mbti?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">{mbti.primaryType}</div>
                  <div className="text-[#A97142]/80 text-sm">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("mbti")}
                  className="w-full border-white/20 hover:bg-[#120808]/10"
                  data-testid="button-retake-mbti"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">
                  Discover your personality type through a 20-question assessment. This test measures 
                  how you perceive the world and make decisions.
                </p>
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">20 Questions</div>
                      <div className="text-[#A97142]/80 text-sm">Takes about 5 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("mbti")}
                      className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                      data-testid="button-take-mbti"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Take Test
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </ProfileCard>

          <ProfileCard title="Enneagram Type" icon={Heart} completed={enneagram?.quizCompleted}>
            {enneagram?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">Type {enneagram.primaryType}</div>
                  <div className="text-[#8B0000]">{ENNEAGRAM_NAMES[enneagram.primaryType]}</div>
                  <div className="text-[#A97142]/80 text-sm mt-2">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("enneagram")}
                  className="w-full border-white/20 hover:bg-[#120808]/10"
                  data-testid="button-retake-enneagram"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">
                  Uncover your core motivations through a 27-question assessment. The Enneagram 
                  describes nine personality types and their worldviews.
                </p>
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">27 Questions</div>
                      <div className="text-[#A97142]/80 text-sm">Takes about 7 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("enneagram")}
                      className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                      data-testid="button-take-enneagram"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Take Test
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </ProfileCard>

          <ProfileCard title="Love Language" icon={Heart} completed={loveLang?.quizCompleted}>
            {loveLang?.quizCompleted ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#DC143C]/30 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-2">💕</div>
                  <div className="text-2xl font-bold text-white mb-1">{LOVE_LANGUAGE_NAMES[loveLang.primaryType]}</div>
                  <div className="text-[#A97142]/80 text-sm">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("love_languages")}
                  className="w-full border-white/20 hover:bg-[#120808]/10"
                  data-testid="button-retake-love"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-[#A97142]/80 text-sm">
                  Discover how you give and receive love through 30 paired questions. Understanding 
                  love languages helps with relationship compatibility.
                </p>
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">30 Questions</div>
                      <div className="text-[#A97142]/80 text-sm">Takes about 8 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("love_languages")}
                      className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                      data-testid="button-take-love"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Take Test
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </ProfileCard>
        </TabsContent>

        <TabsContent value="palm" className="space-y-6">
          <ProfileCard title="Palm Reading" icon={Hand}>
            <p className="text-[#A97142]/80 text-sm mb-4">
              Palmistry reveals personality traits through the lines and mounts of your hand. 
              This ancient practice provides insights into your character, relationships, and life path.
            </p>
            
            <div className="bg-gradient-to-br from-[#2A0202]/30 to-[#8B0000]/20 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[#A97142] to-[#8B0000] flex items-center justify-center text-3xl">
                  🤚
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Palm Analysis</h4>
                  <p className="text-[#A97142]/80 text-sm">Upload a photo of your palm to discover personality insights hidden in your lines.</p>
                </div>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-[#A97142] to-[#8B0000] hover:from-[#8C5E32] hover:to-orange-700"
                data-testid="button-palm-reading"
                disabled
              >
                <Hand className="w-4 h-4 mr-2" />
                Coming Soon
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-3 text-center">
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
          </ProfileCard>
        </TabsContent>

        <TabsContent value="love-cards" className="space-y-6">
          <ProfileCard title="Love Cards Reading" icon={Heart}>
            <p className="text-[#A97142]/80 text-sm mb-4">
              Draw from a special deck designed to reveal insights about your romantic energy, 
              relationship patterns, and love potential.
            </p>
            
            <div className="bg-gradient-to-br from-[#8B0000]/30 to-[#6B0000]/20 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[#8B0000] to-[#6B0000] flex items-center justify-center text-3xl">
                  💕
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Romance Energy Reading</h4>
                  <p className="text-[#A97142]/80 text-sm">Discover your current love vibration and what the cards reveal about your romantic path.</p>
                </div>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000] hover:from-[#4A0404] hover:to-[#8B0000]"
                data-testid="button-love-cards-reading"
                onClick={() => window.location.href = '/divination?tool=love_cards'}
              >
                <Heart className="w-4 h-4 mr-2" />
                Draw Love Cards (+15 XP)
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-[#120808]/5 rounded-xl p-3">
                <div className="text-xl mb-1">💖</div>
                <div className="text-xs text-[#A97142]/80">Self-Love</div>
                <div className="text-sm text-white">Inner Worth</div>
              </div>
              <div className="bg-[#120808]/5 rounded-xl p-3">
                <div className="text-xl mb-1">💑</div>
                <div className="text-xs text-[#A97142]/80">Partnership</div>
                <div className="text-sm text-white">Connection</div>
              </div>
              <div className="bg-[#120808]/5 rounded-xl p-3">
                <div className="text-xl mb-1">✨</div>
                <div className="text-xs text-[#A97142]/80">Destiny</div>
                <div className="text-sm text-white">Love Path</div>
              </div>
            </div>
          </ProfileCard>
        </TabsContent>
      </Tabs>

      {profile?.profileComplete && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 border border-[#8B0000]/30"
        >
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-6 h-6 text-[#8B0000]" />
            <h3 className="text-lg font-semibold">Ready for Matching!</h3>
          </div>
          <p className="text-[#A97142]/80 mb-4">
            Your cosmic profile is complete. You can now discover compatible connections based on 
            your unique combination of astrological, Human Design, and personality traits.
          </p>
          <Button 
            className="bg-[#8B0000] hover:bg-[#4A0404]"
            data-testid="button-find-matches"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Find Compatible Matches
          </Button>
        </motion.div>
      )}
    </div>
  );
}
