import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, Moon, Sun, Sparkles, Heart, Brain, Zap, Users,
  Calendar, MapPin, Clock, ChevronRight, Check, Loader2, RefreshCw, Play,
  Compass, TrendingUp, Activity, Clover, Hand, Wand2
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
      className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-white/5 to-transparent backdrop-blur-sm"
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#F04D98]/10 rounded-full blur-3xl" />
      <div className="relative p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center">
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
  
  useSEO('/cosmic-identity');
  
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCountry, setBirthCountry] = useState("");
  
  const [activeQuiz, setActiveQuiz] = useState<"mbti" | "enneagram" | "love_languages" | null>(null);
  const [selectedTradition, setSelectedTradition] = useState("western");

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
        <Loader2 className="w-8 h-8 animate-spin text-[#F04D98]" />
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
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/80 to-transparent" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-[#F04D98]" />
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
              Cosmic Identity
            </h1>
          </div>
          <p className="text-gray-400 max-w-lg">
            Discover your unique cosmic blueprint. Complete assessments to unlock personalized matches 
            and compatibility insights based on astrology, Human Design, and personality frameworks.
          </p>
          
          {profile?.nickname && (
            <div className="mt-4 inline-block">
              <Badge className="text-lg px-4 py-2 bg-gradient-to-r from-[#F04D98]/30 to-purple-600/30 border-[#F04D98]/50">
                <Sparkles className="w-4 h-4 mr-2" />
                {profile.nickname}
              </Badge>
            </div>
          )}
        </div>
      </motion.div>

      <Tabs defaultValue="birth" className="space-y-6">
        <TabsList className="flex overflow-x-auto bg-white/5 border border-white/10 gap-1 p-1">
          <TabsTrigger value="birth" data-testid="tab-birth" className="flex-shrink-0">
            <Calendar className="w-4 h-4 mr-1" />
            Birth
          </TabsTrigger>
          <TabsTrigger value="personality" data-testid="tab-personality" className="flex-shrink-0">
            <Brain className="w-4 h-4 mr-1" />
            Tests
          </TabsTrigger>
          <TabsTrigger value="astro" data-testid="tab-astro" className="flex-shrink-0">
            <Star className="w-4 h-4 mr-1" />
            Astro
          </TabsTrigger>
          <TabsTrigger value="lovecards" data-testid="tab-lovecards" className="flex-shrink-0">
            <Wand2 className="w-4 h-4 mr-1" />
            Love Cards
          </TabsTrigger>
          <TabsTrigger value="palm" data-testid="tab-palm" className="flex-shrink-0">
            <Hand className="w-4 h-4 mr-1" />
            Palm
          </TabsTrigger>
          <TabsTrigger value="guidance" data-testid="tab-guidance" className="flex-shrink-0">
            <Compass className="w-4 h-4 mr-1" />
            Daily
          </TabsTrigger>
        </TabsList>

        <TabsContent value="birth" className="space-y-6">
          <ProfileCard title="Birth Information" icon={Calendar} completed={!!profile?.birthData?.birthDate}>
            <p className="text-gray-400 text-sm mb-4">
              Your birth data is the foundation of your cosmic profile. This information is used to calculate 
              your astrological chart and Human Design type.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-gray-300">Birth Date</Label>
                <Input
                  type="date"
                  value={birthDate || (profile?.birthData?.birthDate ? new Date(profile.birthData.birthDate).toISOString().split('T')[0] : "")}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="bg-white/5 border-white/10 mt-1"
                  data-testid="input-birth-date"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">Birth Time (optional but recommended)</Label>
                <Input
                  type="time"
                  value={birthTime || profile?.birthData?.birthTime || ""}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className="bg-white/5 border-white/10 mt-1"
                  data-testid="input-birth-time"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">Birth City</Label>
                <Input
                  placeholder="e.g., Los Angeles"
                  value={birthCity || profile?.birthData?.birthCity || ""}
                  onChange={(e) => setBirthCity(e.target.value)}
                  className="bg-white/5 border-white/10 mt-1"
                  data-testid="input-birth-city"
                />
              </div>
              
              <div>
                <Label className="text-gray-300">Birth Country</Label>
                <Input
                  placeholder="e.g., United States"
                  value={birthCountry || profile?.birthData?.birthCountry || ""}
                  onChange={(e) => setBirthCountry(e.target.value)}
                  className="bg-white/5 border-white/10 mt-1"
                  data-testid="input-birth-country"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <Button
                onClick={() => saveBirthDataMutation.mutate()}
                disabled={saveBirthDataMutation.isPending || calculateProfileMutation.isPending || (!birthDate && !profile?.birthData?.birthDate)}
                className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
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
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">{ZODIAC_EMOJI[profile.astroProfile.sunSign] || "☀️"}</div>
                    <div className="text-sm text-gray-400">Sun Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.sunSign}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🌙</div>
                    <div className="text-sm text-gray-400">Moon Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.moonSign}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">⬆️</div>
                    <div className="text-sm text-gray-400">Rising Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.risingSign}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">💕</div>
                    <div className="text-sm text-gray-400">Venus Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.venusSign}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">🔥</div>
                    <div className="text-sm text-gray-400">Mars Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.marsSign}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4 text-center">
                    <div className="text-3xl mb-1">💬</div>
                    <div className="text-sm text-gray-400">Mercury Sign</div>
                    <div className="font-semibold text-white">{profile.astroProfile.mercurySign}</div>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="bg-gradient-to-br from-[#F04D98]/20 to-purple-600/20 rounded-xl p-4">
                    <div className="text-sm text-gray-400 mb-1">Dominant Element</div>
                    <div className="font-semibold text-xl">{profile.astroProfile.dominantElement}</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-600/20 to-blue-600/20 rounded-xl p-4">
                    <div className="text-sm text-gray-400 mb-1">Archetype</div>
                    <div className="font-semibold text-xl">{profile.astroProfile.astroArchetype}</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
                <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>Complete your birth data to reveal your astrological chart</p>
              </div>
            )}
          </ProfileCard>

          <ProfileCard title="Human Design" icon={Zap} completed={hasHD}>
            {hasHD ? (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-[#F04D98]/30 to-purple-600/30 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-2">✨</div>
                  <div className="text-2xl font-bold text-white mb-1">{profile.humanDesign.type}</div>
                  <div className="text-[#F04D98]">{profile.humanDesign.profile} Profile</div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Strategy</div>
                    <div className="font-semibold">{profile.humanDesign.strategy}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Authority</div>
                    <div className="font-semibold">{profile.humanDesign.authority}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Signature</div>
                    <div className="font-semibold text-green-400">{profile.humanDesign.signature}</div>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400">Not-Self Theme</div>
                    <div className="font-semibold text-red-400">{profile.humanDesign.notSelfTheme}</div>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-sm text-gray-400">Incarnation Cross</div>
                  <div className="font-semibold">{profile.humanDesign.incarnationCross}</div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8 text-gray-400">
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
                <div className="bg-gradient-to-br from-[#F04D98]/30 to-purple-600/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">{mbti.primaryType}</div>
                  <div className="text-gray-400 text-sm">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("mbti")}
                  className="w-full border-white/20 hover:bg-white/10"
                  data-testid="button-retake-mbti"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Discover your personality type through a 20-question assessment. This test measures 
                  how you perceive the world and make decisions.
                </p>
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">20 Questions</div>
                      <div className="text-gray-400 text-sm">Takes about 5 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("mbti")}
                      className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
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
                <div className="bg-gradient-to-br from-[#F04D98]/30 to-purple-600/30 rounded-xl p-6 text-center">
                  <div className="text-4xl font-bold text-white mb-2">Type {enneagram.primaryType}</div>
                  <div className="text-[#F04D98]">{ENNEAGRAM_NAMES[enneagram.primaryType]}</div>
                  <div className="text-gray-400 text-sm mt-2">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("enneagram")}
                  className="w-full border-white/20 hover:bg-white/10"
                  data-testid="button-retake-enneagram"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Uncover your core motivations through a 27-question assessment. The Enneagram 
                  describes nine personality types and their worldviews.
                </p>
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">27 Questions</div>
                      <div className="text-gray-400 text-sm">Takes about 7 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("enneagram")}
                      className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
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
                <div className="bg-gradient-to-br from-[#F04D98]/30 to-purple-600/30 rounded-xl p-6 text-center">
                  <div className="text-4xl mb-2">💕</div>
                  <div className="text-2xl font-bold text-white mb-1">{LOVE_LANGUAGE_NAMES[loveLang.primaryType]}</div>
                  <div className="text-gray-400 text-sm">Verified through assessment</div>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setActiveQuiz("love_languages")}
                  className="w-full border-white/20 hover:bg-white/10"
                  data-testid="button-retake-love"
                >
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retake Assessment
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-gray-400 text-sm">
                  Discover how you give and receive love through 30 paired questions. Understanding 
                  love languages helps with relationship compatibility.
                </p>
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium">30 Questions</div>
                      <div className="text-gray-400 text-sm">Takes about 8 minutes</div>
                    </div>
                    <Button
                      onClick={() => setActiveQuiz("love_languages")}
                      className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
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

        <TabsContent value="lovecards" className="space-y-6">
          <ProfileCard title="Love Cards Reading" icon={Wand2}>
            <p className="text-gray-400 text-sm mb-4">
              Discover your romantic archetype through love-focused tarot cards. This personality reading 
              reveals your relationship style, emotional patterns, and love energy.
            </p>
            
            <div className="bg-gradient-to-br from-purple-900/30 to-[#F04D98]/20 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center text-3xl">
                  💕
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Romantic Archetype Cards</h4>
                  <p className="text-gray-400 text-sm">Draw cards to reveal your love personality and romantic energy patterns.</p>
                </div>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
                onClick={() => window.location.href = '/tarot'}
                data-testid="button-love-cards"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Draw Love Cards
              </Button>
            </div>
            
            <div className="text-center text-gray-500 text-sm">
              Your love card readings contribute to your personality profile and compatibility matching.
            </div>
          </ProfileCard>
        </TabsContent>

        <TabsContent value="palm" className="space-y-6">
          <ProfileCard title="Palm Reading" icon={Hand}>
            <p className="text-gray-400 text-sm mb-4">
              Palmistry reveals personality traits through the lines and mounts of your hand. 
              This ancient practice provides insights into your character, relationships, and life path.
            </p>
            
            <div className="bg-gradient-to-br from-amber-900/30 to-orange-600/20 rounded-xl p-5 mb-4">
              <div className="flex items-center gap-4 mb-4">
                <div className="w-16 h-24 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-3xl">
                  🤚
                </div>
                <div>
                  <h4 className="text-white font-semibold mb-1">Palm Analysis</h4>
                  <p className="text-gray-400 text-sm">Upload a photo of your palm to discover personality insights hidden in your lines.</p>
                </div>
              </div>
              <Button
                className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700"
                data-testid="button-palm-reading"
                disabled
              >
                <Hand className="w-4 h-4 mr-2" />
                Coming Soon
              </Button>
            </div>
            
            <div className="grid grid-cols-3 gap-3 text-center">
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xl mb-1">💗</div>
                <div className="text-xs text-gray-400">Heart Line</div>
                <div className="text-sm text-white">Love & Emotions</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xl mb-1">🧠</div>
                <div className="text-xs text-gray-400">Head Line</div>
                <div className="text-sm text-white">Mind & Logic</div>
              </div>
              <div className="bg-white/5 rounded-xl p-3">
                <div className="text-xl mb-1">🌟</div>
                <div className="text-xs text-gray-400">Life Line</div>
                <div className="text-sm text-white">Vitality & Path</div>
              </div>
            </div>
          </ProfileCard>
        </TabsContent>

        <TabsContent value="guidance" className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {HOROSCOPE_TRADITIONS.map((tradition) => (
              <button
                key={tradition.id}
                onClick={() => setSelectedTradition(tradition.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-all flex items-center gap-2 ${
                  selectedTradition === tradition.id
                    ? "bg-[#F04D98] text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
                data-testid={`tradition-${tradition.id}`}
              >
                <span>{tradition.emoji}</span>
                <span>{tradition.name}</span>
              </button>
            ))}
          </div>

          {horoscope ? (
            <ProfileCard title={`${HOROSCOPE_TRADITIONS.find(t => t.id === selectedTradition)?.name || "Daily"} Horoscope`} icon={Star}>
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-purple-900/30 to-[#F04D98]/20 rounded-xl p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="text-3xl">{horoscope.signEmoji || "✨"}</div>
                    <div>
                      <div className="font-semibold text-white">{horoscope.sign}</div>
                      <div className="text-sm text-gray-400">{horoscope.tradition}</div>
                    </div>
                  </div>
                  <p className="text-gray-300">{horoscope.dailyMessage}</p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400 mb-1">Love Style</div>
                    <p className="text-white text-sm">{horoscope.loveStyle}</p>
                  </div>
                  <div className="bg-white/5 rounded-xl p-4">
                    <div className="text-sm text-gray-400 mb-1">Compatible Signs</div>
                    <p className="text-white text-sm">{horoscope.compatibleSigns?.join(", ") || "—"}</p>
                  </div>
                </div>
              </div>
            </ProfileCard>
          ) : (
            <Card className="bg-white/5 border-white/10">
              <CardContent className="text-center py-8">
                <Star className="w-12 h-12 mx-auto mb-3 text-gray-500" />
                <p className="text-gray-400">Complete your birth data to unlock horoscopes</p>
              </CardContent>
            </Card>
          )}

          <ProfileCard title="Daily Cosmic Guidance" icon={Sun}>
            {dailyGuidance ? (
              <div className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">✨</div>
                    <div className="text-xs text-gray-400">Overall</div>
                    <div className="font-semibold text-white">{dailyGuidance.overallEnergy}%</div>
                  </div>
                  <div className="bg-gradient-to-br from-[#F04D98]/20 to-pink-500/20 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">💕</div>
                    <div className="text-xs text-gray-400">Love</div>
                    <div className="font-semibold text-white">{dailyGuidance.loveEnergy}%</div>
                  </div>
                  <div className="bg-gradient-to-br from-blue-500/20 to-cyan-500/20 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">👥</div>
                    <div className="text-xs text-gray-400">Social</div>
                    <div className="font-semibold text-white">{dailyGuidance.socialEnergy}%</div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500/20 to-violet-500/20 rounded-xl p-3 text-center">
                    <div className="text-2xl mb-1">💪</div>
                    <div className="text-xs text-gray-400">Confidence</div>
                    <div className="font-semibold text-white">{dailyGuidance.confidenceEnergy}%</div>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-[#F04D98]/20 to-purple-600/20 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-4 h-4 text-[#F04D98]" />
                    <span className="font-medium text-white">Dating Tip</span>
                  </div>
                  <p className="text-gray-300 text-sm">{dailyGuidance.datingTip}</p>
                </div>

                <div className="bg-white/5 rounded-xl p-4">
                  <div className="text-sm text-gray-400 mb-2">Conversation Starter</div>
                  <p className="text-white italic">"{dailyGuidance.conversationStarter}"</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-6">
                <Button
                  onClick={() => generateGuidanceMutation.mutate()}
                  disabled={generateGuidanceMutation.isPending}
                  className="bg-gradient-to-r from-[#F04D98] to-purple-600"
                  data-testid="button-generate-guidance"
                >
                  {generateGuidanceMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Sun className="w-4 h-4 mr-2" />
                  )}
                  Generate Today's Guidance (+15 XP)
                </Button>
              </div>
            )}
          </ProfileCard>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <ProfileCard title="Biorhythm" icon={Activity}>
              {biorhythm ? (
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Physical</span>
                      <span className="text-white">{biorhythm.physical}%</span>
                    </div>
                    <Progress value={biorhythm.physical} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Emotional</span>
                      <span className="text-white">{biorhythm.emotional}%</span>
                    </div>
                    <Progress value={biorhythm.emotional} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Intellectual</span>
                      <span className="text-white">{biorhythm.intellectual}%</span>
                    </div>
                    <Progress value={biorhythm.intellectual} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-400">Passion</span>
                      <span className="text-[#F04D98]">{biorhythm.passion}%</span>
                    </div>
                    <Progress value={biorhythm.passion} className="h-2 bg-[#F04D98]/20" />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">{biorhythm.datingAdvice}</p>
                </div>
              ) : (
                <Button
                  onClick={() => generateBiorhythmMutation.mutate()}
                  disabled={generateBiorhythmMutation.isPending}
                  variant="outline"
                  className="w-full border-white/20"
                  data-testid="button-generate-biorhythm"
                >
                  {generateBiorhythmMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Activity className="w-4 h-4 mr-2" />
                  )}
                  Calculate Biorhythm
                </Button>
              )}
            </ProfileCard>

            <ProfileCard title="Lucky Elements" icon={Clover}>
              {luck ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="bg-white/5 rounded-lg p-2">
                      <div className="text-gray-400">Number</div>
                      <div className="text-white font-bold text-lg">{luck.luckyNumber}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <div className="text-gray-400">Color</div>
                      <div className="text-white">{luck.luckyColor}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <div className="text-gray-400">Direction</div>
                      <div className="text-white">{luck.luckyDirection}</div>
                    </div>
                    <div className="bg-white/5 rounded-lg p-2">
                      <div className="text-gray-400">Best Time</div>
                      <div className="text-white">{luck.bestTimeForLove}</div>
                    </div>
                  </div>
                  <div className="bg-gradient-to-r from-green-500/20 to-emerald-500/20 rounded-lg p-3">
                    <div className="text-xs text-gray-400 mb-1">Luck Booster</div>
                    <p className="text-white text-sm">{luck.luckBooster}</p>
                  </div>
                </div>
              ) : (
                <Button
                  onClick={() => generateLuckMutation.mutate()}
                  disabled={generateLuckMutation.isPending}
                  variant="outline"
                  className="w-full border-white/20"
                  data-testid="button-generate-luck"
                >
                  {generateLuckMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Clover className="w-4 h-4 mr-2" />
                  )}
                  Reveal Lucky Elements
                </Button>
              )}
            </ProfileCard>
          </div>
        </TabsContent>
      </Tabs>

      {profile?.profileComplete && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 rounded-2xl bg-gradient-to-r from-[#F04D98]/20 to-purple-600/20 border border-[#F04D98]/30"
        >
          <div className="flex items-center gap-3 mb-3">
            <Users className="w-6 h-6 text-[#F04D98]" />
            <h3 className="text-lg font-semibold">Ready for Matching!</h3>
          </div>
          <p className="text-gray-400 mb-4">
            Your cosmic profile is complete. You can now discover compatible connections based on 
            your unique combination of astrological, Human Design, and personality traits.
          </p>
          <Button 
            className="bg-[#F04D98] hover:bg-[#d4427f]"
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
