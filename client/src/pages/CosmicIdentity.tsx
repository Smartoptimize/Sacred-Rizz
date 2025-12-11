import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star, Moon, Sun, Sparkles, Heart, Brain, Zap, Users,
  Calendar, MapPin, Clock, ChevronRight, Check, Loader2, RefreshCw, Play
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import QuizWizard from "@/components/QuizWizard";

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
  
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthCity, setBirthCity] = useState("");
  const [birthCountry, setBirthCountry] = useState("");
  
  const [activeQuiz, setActiveQuiz] = useState<"mbti" | "enneagram" | "love_languages" | null>(null);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["/api/personality/profile"],
    queryFn: async () => {
      const res = await fetch("/api/personality/profile", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch profile");
      return res.json();
    },
  });

  const saveBirthDataMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/personality/birth-data", {
        birthDate: birthDate ? new Date(birthDate).toISOString() : null,
        birthTime,
        birthCity,
        birthCountry,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      toast({ title: "Birth data saved!", description: "Ready to calculate your cosmic profile" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to save birth data", variant: "destructive" });
    },
  });

  const calculateProfileMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/personality/calculate");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Profile calculated!", description: "Your cosmic identity has been revealed" });
    },
    onError: () => {
      toast({ title: "Error", description: "Save your birth data first", variant: "destructive" });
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/personality/profile"] });
      toast({ title: "Assessment complete!", description: "Your results have been saved" });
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
        <TabsList className="grid grid-cols-3 bg-white/5 border border-white/10">
          <TabsTrigger value="birth" data-testid="tab-birth">
            <Calendar className="w-4 h-4 mr-2" />
            Birth Data
          </TabsTrigger>
          <TabsTrigger value="astro" data-testid="tab-astro">
            <Star className="w-4 h-4 mr-2" />
            Astrology
          </TabsTrigger>
          <TabsTrigger value="personality" data-testid="tab-personality">
            <Brain className="w-4 h-4 mr-2" />
            Personality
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
                disabled={saveBirthDataMutation.isPending}
                className="bg-white/10 hover:bg-white/20"
                data-testid="button-save-birth"
              >
                {saveBirthDataMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : null}
                Save Birth Data
              </Button>
              
              <Button
                onClick={() => calculateProfileMutation.mutate()}
                disabled={calculateProfileMutation.isPending || !profile?.birthData?.birthDate}
                className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700"
                data-testid="button-calculate"
              >
                {calculateProfileMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Sparkles className="w-4 h-4 mr-2" />
                )}
                Calculate Cosmic Profile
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
