import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  Sparkles, Gem, Heart, Moon, Star, Sun, Flame, Loader2,
  Check, Plus, RefreshCw, ChevronRight, BookOpen, Eye, Wand2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";

const CRYSTAL_CATEGORIES = [
  { id: "love", name: "Love & Romance", emoji: "💕" },
  { id: "confidence", name: "Confidence", emoji: "💪" },
  { id: "communication", name: "Communication", emoji: "💬" },
  { id: "healing", name: "Healing", emoji: "💚" },
];

function CrystalCard({ crystal, owned, onAdd }: { crystal: any; owned: boolean; onAdd?: () => void }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`relative overflow-hidden rounded-xl border p-4 ${
        owned ? "bg-gradient-to-br from-purple-900/30 to-[#F04D98]/30 border-purple-500/50" : "bg-white/5 border-white/10"
      }`}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{crystal.emoji}</div>
          <div>
            <h4 className="font-medium text-white">{crystal.name}</h4>
            <p className="text-xs text-gray-400">{crystal.category}</p>
          </div>
        </div>
        {owned ? (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <Check className="w-3 h-3 mr-1" />
            Owned
          </Badge>
        ) : (
          <Button size="sm" variant="ghost" onClick={onAdd} data-testid={`add-crystal-${crystal.id}`}>
            <Plus className="w-4 h-4" />
          </Button>
        )}
      </div>
      <p className="text-sm text-gray-300 mt-3">{crystal.properties}</p>
      {crystal.loveBoost && (
        <div className="mt-2 text-xs text-[#F04D98]">
          <Heart className="w-3 h-3 inline mr-1" />
          +{crystal.loveBoost}% love energy
        </div>
      )}
    </motion.div>
  );
}

function AffirmationCard({ affirmation, onComplete }: { affirmation: any; onComplete?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gradient-to-br from-[#F04D98]/20 to-purple-600/20 rounded-xl p-6 border border-[#F04D98]/30"
    >
      <div className="text-center">
        <div className="text-4xl mb-4">✨</div>
        <p className="text-xl font-medium text-white italic mb-4">
          "{affirmation.text}"
        </p>
        <Badge className="bg-white/10 text-gray-300 mb-4">{affirmation.category}</Badge>
        {onComplete && (
          <Button
            onClick={onComplete}
            className="w-full mt-4 bg-gradient-to-r from-[#F04D98] to-purple-600"
            data-testid="button-speak-affirmation"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            I Spoke This (+5 XP)
          </Button>
        )}
      </div>
    </motion.div>
  );
}

function RitualCard({ ritual, userRitual, onStart, onComplete }: { 
  ritual: any; 
  userRitual?: any;
  onStart?: () => void;
  onComplete?: () => void;
}) {
  const isActive = userRitual && !userRitual.completedAt;
  const isCompleted = userRitual?.completedAt;

  return (
    <div className={`rounded-xl border p-5 ${
      isCompleted ? "bg-green-900/20 border-green-500/30" :
      isActive ? "bg-[#F04D98]/10 border-[#F04D98]/50" :
      "bg-white/5 border-white/10"
    }`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="text-3xl">{ritual.emoji}</div>
          <div>
            <h4 className="font-medium text-white">{ritual.name}</h4>
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <span>{ritual.duration} min</span>
              <span>•</span>
              <span>{ritual.difficulty}</span>
            </div>
          </div>
        </div>
        <Badge className={`${
          isCompleted ? "bg-green-500/20 text-green-400" :
          isActive ? "bg-[#F04D98]/20 text-[#F04D98]" :
          "bg-white/10 text-gray-400"
        }`}>
          {isCompleted ? "Completed" : isActive ? "In Progress" : `+${ritual.xpReward} XP`}
        </Badge>
      </div>
      
      <p className="text-sm text-gray-300 mb-4">{ritual.description}</p>
      
      {isActive ? (
        <Button
          onClick={onComplete}
          className="w-full bg-gradient-to-r from-green-600 to-emerald-600"
          data-testid={`complete-ritual-${ritual.id}`}
        >
          <Check className="w-4 h-4 mr-2" />
          Complete Ritual
        </Button>
      ) : !isCompleted && (
        <Button
          onClick={onStart}
          variant="outline"
          className="w-full border-white/20 hover:bg-white/10"
          data-testid={`start-ritual-${ritual.id}`}
        >
          <Flame className="w-4 h-4 mr-2" />
          Begin Ritual
        </Button>
      )}
    </div>
  );
}

function ArchetypeCard({ archetype, isPrimary, onDiscover }: { 
  archetype: any; 
  isPrimary?: boolean;
  onDiscover?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`rounded-xl border p-5 ${
        isPrimary 
          ? "bg-gradient-to-br from-[#F04D98]/30 to-purple-600/30 border-[#F04D98]/50" 
          : "bg-white/5 border-white/10"
      }`}
    >
      <div className="flex items-center gap-4 mb-4">
        <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-600 to-[#F04D98] flex items-center justify-center text-3xl">
          {archetype.emoji}
        </div>
        <div>
          <h4 className="font-semibold text-white text-lg">{archetype.name}</h4>
          {isPrimary && (
            <Badge className="bg-[#F04D98]/20 text-[#F04D98] mt-1">Your Primary</Badge>
          )}
        </div>
      </div>
      
      <p className="text-sm text-gray-300 mb-4">{archetype.description}</p>
      
      {archetype.loveStyle && (
        <div className="bg-white/5 rounded-lg p-3 mb-4">
          <div className="text-xs text-gray-400 mb-1">Love Style</div>
          <p className="text-sm text-white">{archetype.loveStyle}</p>
        </div>
      )}
      
      {!isPrimary && onDiscover && (
        <Button
          onClick={onDiscover}
          variant="outline"
          className="w-full border-white/20 hover:bg-white/10"
          data-testid={`discover-archetype-${archetype.id}`}
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Discover More
        </Button>
      )}
    </motion.div>
  );
}

export default function Spiritual() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedCategory, setSelectedCategory] = useState("love");
  
  useSEO('/spiritual');

  const { data: crystals } = useQuery({
    queryKey: ["/api/spiritual/crystals"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/crystals", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: userCrystals } = useQuery({
    queryKey: ["/api/spiritual/my-crystals"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/my-crystals", { credentials: "include" });
      if (!res.ok) return [];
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

  const { data: rituals } = useQuery({
    queryKey: ["/api/spiritual/rituals"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/rituals", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: userRituals } = useQuery({
    queryKey: ["/api/spiritual/my-rituals"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/my-rituals", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: archetypes } = useQuery({
    queryKey: ["/api/spiritual/archetypes"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/archetypes", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const { data: userArchetype } = useQuery({
    queryKey: ["/api/spiritual/my-archetypes"],
    queryFn: async () => {
      const res = await fetch("/api/spiritual/my-archetypes", { credentials: "include" });
      if (!res.ok) return null;
      const archetypes = await res.json();
      return archetypes?.[0] || null;
    },
  });

  const addCrystalMutation = useMutation({
    mutationFn: async (crystalId: number) => {
      return apiRequest("POST", `/api/spiritual/crystals/${crystalId}/add`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spiritual/my-crystals"] });
      toast({ title: "Crystal added!", description: "Added to your collection" });
    },
  });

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

  const startRitualMutation = useMutation({
    mutationFn: async (ritualId: number) => {
      return apiRequest("POST", `/api/spiritual/rituals/${ritualId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spiritual/my-rituals"] });
      toast({ title: "Ritual completed!", description: "XP earned!" });
    },
  });

  const completeRitualMutation = useMutation({
    mutationFn: async (ritualId: number) => {
      return apiRequest("POST", `/api/spiritual/rituals/${ritualId}/complete`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spiritual/my-rituals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Ritual completed!", description: "XP reward earned" });
    },
  });

  const discoverArchetypeMutation = useMutation({
    mutationFn: async (archetypeId: number) => {
      return apiRequest("POST", `/api/spiritual/archetypes/${archetypeId}/discover`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/spiritual/my-archetypes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Archetype discovered!", description: "Your cosmic identity grows" });
    },
  });

  const ownedCrystalIds = new Set(userCrystals?.map((uc: any) => uc.crystalId) || []);
  const filteredCrystals = crystals?.filter((c: any) => c.category === selectedCategory) || [];

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl mb-8"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-purple-900/50 via-[#F04D98]/30 to-amber-900/50" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-[#F04D98]" />
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
              Spiritual Guidance
            </h1>
          </div>
          <p className="text-gray-400 max-w-lg">
            Discover your cosmic path with tarot readings, horoscopes, and divination tools.
            Build daily habits that boost your confidence and love energy.
          </p>
        </div>
      </motion.div>

      {/* Oracle & Divination Quick Access */}
      <div className="mb-8">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <Moon className="w-5 h-5 text-purple-400" />
          Oracle & Divination
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          <Link href="/tarot">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-600 to-indigo-700 p-4 cursor-pointer"
              data-testid="link-tarot"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="text-3xl mb-2">🃏</div>
                <h3 className="text-sm font-semibold text-white">Tarot</h3>
                <p className="text-white/60 text-xs">Love readings</p>
              </div>
              <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-white/40" />
            </motion.div>
          </Link>

          <Link href="/cosmic-identity">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-amber-600 to-orange-600 p-4 cursor-pointer"
              data-testid="link-horoscope"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="text-3xl mb-2">⭐</div>
                <h3 className="text-sm font-semibold text-white">Horoscope</h3>
                <p className="text-white/60 text-xs">Daily guidance</p>
              </div>
              <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-white/40" />
            </motion.div>
          </Link>

          <Link href="/cosmic-identity?tab=human-design">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 p-4 cursor-pointer"
              data-testid="link-human-design"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="text-3xl mb-2">🧬</div>
                <h3 className="text-sm font-semibold text-white">Human Design</h3>
                <p className="text-white/60 text-xs">Your blueprint</p>
              </div>
              <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-white/40" />
            </motion.div>
          </Link>

          <Link href="/divination">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-cyan-600 to-teal-600 p-4 cursor-pointer"
              data-testid="link-divination"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="text-3xl mb-2">🔮</div>
                <h3 className="text-sm font-semibold text-white">Crystal Ball</h3>
                <p className="text-white/60 text-xs">Palm & I Ching</p>
              </div>
              <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-white/40" />
            </motion.div>
          </Link>

          <Link href="/cosmic-events">
            <motion.div
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              className="relative overflow-hidden rounded-xl bg-gradient-to-br from-[#F04D98] to-rose-600 p-4 cursor-pointer"
              data-testid="link-events"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2" />
              <div className="relative">
                <div className="text-3xl mb-2">🌙</div>
                <h3 className="text-sm font-semibold text-white">Events</h3>
                <p className="text-white/60 text-xs">Cosmic matches</p>
              </div>
              <ChevronRight className="absolute bottom-3 right-3 w-4 h-4 text-white/40" />
            </motion.div>
          </Link>
        </div>
      </div>

      {/* Habits Section */}
      <div className="mb-4">
        <h2 className="text-lg font-semibold text-white flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-400" />
          Daily Habits
        </h2>
        <p className="text-gray-400 text-sm">Build wellness practices for confidence</p>
      </div>

      <Tabs defaultValue="crystals" className="space-y-6">
        <TabsList className="grid grid-cols-4 bg-white/5 border border-white/10">
          <TabsTrigger value="crystals" data-testid="tab-crystals">
            <Gem className="w-4 h-4 mr-2" />
            Crystals
          </TabsTrigger>
          <TabsTrigger value="affirmations" data-testid="tab-affirmations">
            <Heart className="w-4 h-4 mr-2" />
            Affirm
          </TabsTrigger>
          <TabsTrigger value="rituals" data-testid="tab-rituals">
            <Flame className="w-4 h-4 mr-2" />
            Rituals
          </TabsTrigger>
          <TabsTrigger value="archetypes" data-testid="tab-archetypes">
            <Star className="w-4 h-4 mr-2" />
            Archetype
          </TabsTrigger>
        </TabsList>

        <TabsContent value="crystals" className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-2">
            {CRYSTAL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-4 py-2 rounded-full whitespace-nowrap transition-all ${
                  selectedCategory === cat.id
                    ? "bg-[#F04D98] text-white"
                    : "bg-white/5 text-gray-400 hover:bg-white/10"
                }`}
                data-testid={`category-${cat.id}`}
              >
                {cat.emoji} {cat.name}
              </button>
            ))}
          </div>

          <div className="grid gap-4">
            {filteredCrystals.map((crystal: any) => (
              <CrystalCard
                key={crystal.id}
                crystal={crystal}
                owned={ownedCrystalIds.has(crystal.id)}
                onAdd={() => addCrystalMutation.mutate(crystal.id)}
              />
            ))}
            {filteredCrystals.length === 0 && (
              <div className="text-center py-8 text-gray-400">
                <Gem className="w-12 h-12 mx-auto mb-3 opacity-30" />
                <p>No crystals in this category yet</p>
              </div>
            )}
          </div>

          <Card className="bg-white/5 border-white/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-white">Your Collection</h4>
                  <p className="text-sm text-gray-400">{userCrystals?.length || 0} crystals owned</p>
                </div>
                <div className="text-2xl">
                  {userCrystals?.slice(0, 5).map((uc: any) => (
                    <span key={uc.id}>{uc.crystal?.emoji || "💎"}</span>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="affirmations" className="space-y-6">
          <Card className="bg-white/5 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Sun className="w-5 h-5 text-amber-400" />
                Daily Affirmation
              </CardTitle>
            </CardHeader>
            <CardContent>
              {dailyAffirmation ? (
                <AffirmationCard
                  affirmation={dailyAffirmation}
                  onComplete={() => completeAffirmationMutation.mutate(dailyAffirmation.id)}
                />
              ) : (
                <div className="text-center py-8 text-gray-400">
                  <RefreshCw className="w-12 h-12 mx-auto mb-3 opacity-30 animate-spin" />
                  <p>Loading your affirmation...</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-white/5 to-white/10 border-white/10">
            <CardContent className="p-6">
              <h3 className="font-semibold text-white mb-2">Power of Affirmations</h3>
              <p className="text-gray-400 text-sm">
                Speaking positive affirmations rewires your mindset for love and connection. 
                Complete your daily affirmation to earn XP and build your streak.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="rituals" className="space-y-4">
          {rituals?.map((ritual: any) => {
            const ur = userRituals?.find((u: any) => u.ritualId === ritual.id);
            return (
              <RitualCard
                key={ritual.id}
                ritual={ritual}
                userRitual={ur}
                onStart={() => startRitualMutation.mutate(ritual.id)}
                onComplete={() => ur && completeRitualMutation.mutate(ur.id)}
              />
            );
          })}
          {(!rituals || rituals.length === 0) && (
            <div className="text-center py-12 text-gray-400">
              <Flame className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Rituals coming soon...</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="archetypes" className="space-y-6">
          {userArchetype && (
            <Card className="bg-gradient-to-r from-[#F04D98]/20 to-purple-600/20 border-[#F04D98]/30">
              <CardHeader>
                <CardTitle className="text-white">Your Primary Archetype</CardTitle>
              </CardHeader>
              <CardContent>
                <ArchetypeCard
                  archetype={userArchetype.archetype || userArchetype}
                  isPrimary
                />
              </CardContent>
            </Card>
          )}

          <h3 className="font-semibold text-white">Explore Archetypes</h3>
          <div className="grid gap-4">
            {archetypes?.filter((a: any) => a.id !== userArchetype?.archetypeId).map((archetype: any) => (
              <ArchetypeCard
                key={archetype.id}
                archetype={archetype}
                onDiscover={() => discoverArchetypeMutation.mutate(archetype.id)}
              />
            ))}
          </div>
          {(!archetypes || archetypes.length === 0) && (
            <div className="text-center py-12 text-gray-400">
              <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Archetypes coming soon...</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
