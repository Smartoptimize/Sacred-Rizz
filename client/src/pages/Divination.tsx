import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  Sparkles, Hand, BookOpen, Heart, ChevronRight, Loader2,
  Moon, Star, Compass, RefreshCw, ArrowLeft
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const DIVINATION_TOOLS = [
  {
    id: "tarot",
    name: "Tarot Reading",
    emoji: "🎴",
    description: "Draw cards for mystical love guidance",
    path: "/tarot",
    color: "from-[#6B0000] to-[#6B0000]",
  },
  {
    id: "love_cards",
    name: "Love Card Reading",
    emoji: "💕",
    description: "Special deck for matters of the heart",
    color: "from-[#8B0000] to-[#6B0000]",
  },
  {
    id: "palm",
    name: "Palm Reading",
    emoji: "🤚",
    description: "Ancient palmistry reveals your love nature",
    color: "from-[#8C5E32] to-[#8B0000]",
  },
  {
    id: "gene_key",
    name: "Today's Gene Key",
    emoji: "🧬",
    description: "Daily transformation wisdom for your soul",
    color: "from-cyan-600 to-[#DC143C]",
  },
  {
    id: "iching",
    name: "I Ching Oracle",
    emoji: "☯️",
    description: "Ancient Chinese wisdom for love",
    color: "from-emerald-600 to-teal-600",
  },
];

function DivinationCard({ tool, onClick }: { tool: typeof DIVINATION_TOOLS[0]; onClick?: () => void }) {
  if (tool.path) {
    return (
      <Link href={tool.path}>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${tool.color} p-6 cursor-pointer`}
          data-testid={`tool-${tool.id}`}
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#120808]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
          <div className="relative">
            <div className="text-4xl mb-3">{tool.emoji}</div>
            <h3 className="text-lg font-semibold text-white mb-1">{tool.name}</h3>
            <p className="text-white/70 text-sm">{tool.description}</p>
            <ChevronRight className="absolute bottom-0 right-0 w-5 h-5 text-white/50" />
          </div>
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${tool.color} p-6 cursor-pointer`}
      data-testid={`tool-${tool.id}`}
    >
      <div className="absolute top-0 right-0 w-32 h-32 bg-[#120808]/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="relative">
        <div className="text-4xl mb-3">{tool.emoji}</div>
        <h3 className="text-lg font-semibold text-white mb-1">{tool.name}</h3>
        <p className="text-white/70 text-sm">{tool.description}</p>
        <ChevronRight className="absolute bottom-0 right-0 w-5 h-5 text-white/50" />
      </div>
    </motion.div>
  );
}

function PalmReadingPanel({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: latestReading } = useQuery({
    queryKey: ["/api/divination/palm/latest"],
    queryFn: async () => {
      const res = await fetch("/api/divination/palm", { credentials: "include" });
      if (!res.ok) return null;
      const readings = await res.json();
      return readings[0] || null;
    },
  });

  const createReadingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/divination/palm");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/divination/palm/latest"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Palm reading complete!", description: "+20 XP earned" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate reading", variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="space-y-6"
    >
      <Button variant="ghost" onClick={onClose} className="mb-4" data-testid="button-back-palm">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Tools
      </Button>

      <Card className="bg-[#120808]/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Hand className="w-5 h-5 text-#CD7F32" />
            Palm Reading
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latestReading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-4 h-4 text-[#8B0000]" />
                    <span className="text-sm font-medium text-white">Heart Line</span>
                  </div>
                  <p className="text-[#A97142] text-sm">{latestReading.heartLine?.description}</p>
                </div>
                
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-[#DC143C]" />
                    <span className="text-sm font-medium text-white">Head Line</span>
                  </div>
                  <p className="text-[#A97142] text-sm">{latestReading.headLine?.description}</p>
                </div>
                
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Moon className="w-4 h-4 text-#CD7F32" />
                    <span className="text-sm font-medium text-white">Life Line</span>
                  </div>
                  <p className="text-[#A97142] text-sm">{latestReading.lifeLine?.description}</p>
                </div>
                
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 text-#CD7F32" />
                    <span className="text-sm font-medium text-white">Fate Line</span>
                  </div>
                  <p className="text-[#A97142] text-sm">{latestReading.fateLine?.description}</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-3">Overall Interpretation</h3>
                <p className="text-[#A97142]">{latestReading.overallInterpretation}</p>
              </div>

              <div className="bg-gradient-to-r from-[#A97142]/20 to-orange-500/20 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-[#8B0000]" />
                  <h3 className="font-semibold text-white">Love Insights</h3>
                </div>
                <p className="text-[#A97142]">{latestReading.loveInsights}</p>
              </div>

              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="w-full bg-gradient-to-r from-[#8C5E32] to-[#8B0000]"
                data-testid="button-new-palm"
              >
                {createReadingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                New Reading (+20 XP)
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">✋</div>
              <p className="text-[#A97142]/80 mb-6">
                Receive insights from the ancient art of palmistry
              </p>
              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="bg-gradient-to-r from-[#8C5E32] to-[#8B0000]"
                data-testid="button-start-palm"
              >
                {createReadingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Hand className="w-4 h-4 mr-2" />
                )}
                Get Palm Reading (+20 XP)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function IChingPanel({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [question, setQuestion] = useState("");

  const { data: latestReading } = useQuery({
    queryKey: ["/api/divination/iching/latest"],
    queryFn: async () => {
      const res = await fetch("/api/divination/iching", { credentials: "include" });
      if (!res.ok) return null;
      const readings = await res.json();
      return readings[0] || null;
    },
  });

  const createReadingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/divination/iching", { question });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/divination/iching/latest"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "I Ching reading complete!", description: "+25 XP earned" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to consult oracle", variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="space-y-6"
    >
      <Button variant="ghost" onClick={onClose} className="mb-4" data-testid="button-back-iching">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Tools
      </Button>

      <Card className="bg-[#120808]/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            ☯️ I Ching Oracle
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latestReading ? (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-emerald-900/30 to-teal-900/30 rounded-xl p-6 text-center">
                <div className="text-5xl mb-3">{latestReading.hexagramNumber}</div>
                <h3 className="text-xl font-bold text-white">{latestReading.hexagramName}</h3>
                <p className="text-emerald-300 mt-2">{latestReading.chineseName}</p>
              </div>

              <div className="bg-[#120808]/5 rounded-xl p-4">
                <h4 className="font-medium text-white mb-2">Interpretation</h4>
                <p className="text-[#A97142] text-sm">{latestReading.interpretation}</p>
              </div>

              {latestReading.futureHexagram && (
                <div className="bg-[#120808]/5 rounded-xl p-4">
                  <h4 className="font-medium text-white mb-2">Future Hexagram</h4>
                  <p className="text-[#A97142] text-sm">
                    {latestReading.futureHexagramName} - {latestReading.futureHexagram}
                  </p>
                </div>
              )}

              <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-[#8B0000]" />
                  <h3 className="font-semibold text-white">Love Advice</h3>
                </div>
                <p className="text-[#A97142]">{latestReading.loveAdvice}</p>
              </div>

              <div className="space-y-3">
                <Textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a new question about love..."
                  className="bg-[#120808]/5 border-white/10"
                  data-testid="input-iching-question"
                />
                <Button
                  onClick={() => createReadingMutation.mutate()}
                  disabled={createReadingMutation.isPending}
                  className="w-full bg-gradient-to-r from-emerald-600 to-teal-600"
                  data-testid="button-new-iching"
                >
                  {createReadingMutation.isPending ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <RefreshCw className="w-4 h-4 mr-2" />
                  )}
                  Consult Oracle (+25 XP)
                </Button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">☯️</div>
              <p className="text-[#A97142]/80 mb-4">
                The I Ching offers ancient wisdom for your love questions
              </p>
              <Textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What guidance do I seek in love?"
                className="bg-[#120808]/5 border-white/10 mb-4"
                data-testid="input-iching-question-new"
              />
              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="bg-gradient-to-r from-emerald-600 to-teal-600"
                data-testid="button-start-iching"
              >
                {createReadingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <BookOpen className="w-4 h-4 mr-2" />
                )}
                Consult I Ching (+25 XP)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function LoveCardsPanel({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [readingType, setReadingType] = useState("single");

  const { data: latestReading } = useQuery({
    queryKey: ["/api/divination/love-cards/latest"],
    queryFn: async () => {
      const res = await fetch("/api/divination/love-cards", { credentials: "include" });
      if (!res.ok) return null;
      const readings = await res.json();
      return readings[0] || null;
    },
  });

  const createReadingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/divination/love-cards", { readingType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/divination/love-cards/latest"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Love cards reading complete!", description: "+15 XP earned" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to draw cards", variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="space-y-6"
    >
      <Button variant="ghost" onClick={onClose} className="mb-4" data-testid="button-back-lovecards">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Tools
      </Button>

      <Card className="bg-[#120808]/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Heart className="w-5 h-5 text-[#8B0000]" />
            Love Cards
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latestReading ? (
            <div className="space-y-6">
              <div className="flex flex-wrap justify-center gap-4 mb-6">
                {latestReading.cards?.map((card: any, i: number) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="w-28 h-40 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#6B0000] border border-white/20 flex flex-col items-center justify-center p-3"
                  >
                    <div className="text-3xl mb-2">{card.emoji || "💕"}</div>
                    <div className="text-xs font-medium text-center text-white">{card.name}</div>
                  </motion.div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#6B0000]/20 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-3">{latestReading.keyTheme}</h3>
                <p className="text-[#A97142]">{latestReading.interpretation}</p>
              </div>

              <div className="bg-[#120808]/5 rounded-xl p-4">
                <h4 className="font-medium text-white mb-2">Action Advice</h4>
                <p className="text-[#A97142] text-sm">{latestReading.actionAdvice}</p>
              </div>

              <div className="flex gap-3">
                {["single", "three_card", "relationship"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setReadingType(type)}
                    className={`flex-1 p-3 rounded-xl border text-sm transition-all ${
                      readingType === type
                        ? "bg-[#8B0000]/20 border-[#8B0000]"
                        : "bg-[#120808]/5 border-white/10"
                    }`}
                    data-testid={`love-spread-${type}`}
                  >
                    {type.replace("_", " ")}
                  </button>
                ))}
              </div>

              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000]"
                data-testid="button-new-love-cards"
              >
                {createReadingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <RefreshCw className="w-4 h-4 mr-2" />
                )}
                New Reading (+15 XP)
              </Button>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">💕</div>
              <p className="text-[#A97142]/80 mb-6">
                A special deck devoted entirely to matters of the heart
              </p>
              <div className="flex gap-3 mb-4">
                {["single", "three_card", "relationship"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setReadingType(type)}
                    className={`flex-1 p-3 rounded-xl border text-sm transition-all ${
                      readingType === type
                        ? "bg-[#8B0000]/20 border-[#8B0000]"
                        : "bg-[#120808]/5 border-white/10"
                    }`}
                    data-testid={`love-spread-new-${type}`}
                  >
                    {type.replace("_", " ")}
                  </button>
                ))}
              </div>
              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="bg-gradient-to-r from-[#8B0000] to-[#6B0000]"
                data-testid="button-start-love-cards"
              >
                {createReadingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Heart className="w-4 h-4 mr-2" />
                )}
                Draw Love Cards (+15 XP)
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

const GENE_KEYS = [
  { number: 1, shadow: "Entropy", gift: "Freshness", siddhi: "Beauty", codon: "Initiation" },
  { number: 2, shadow: "Dislocation", gift: "Orientation", siddhi: "Unity", codon: "Responding" },
  { number: 3, shadow: "Chaos", gift: "Innovation", siddhi: "Innocence", codon: "Ordering" },
  { number: 4, shadow: "Intolerance", gift: "Understanding", siddhi: "Forgiveness", codon: "Youthful Folly" },
  { number: 5, shadow: "Impatience", gift: "Patience", siddhi: "Timelessness", codon: "Waiting" },
  { number: 6, shadow: "Conflict", gift: "Diplomacy", siddhi: "Peace", codon: "Conflict Resolution" },
  { number: 7, shadow: "Division", gift: "Guidance", siddhi: "Virtue", codon: "The Army" },
  { number: 8, shadow: "Mediocrity", gift: "Style", siddhi: "Exquisiteness", codon: "Holding Together" },
  { number: 9, shadow: "Inertia", gift: "Determination", siddhi: "Invincibility", codon: "Small Taming" },
  { number: 10, shadow: "Self-Obsession", gift: "Naturalness", siddhi: "Being", codon: "Treading" },
  { number: 11, shadow: "Obscurity", gift: "Idealism", siddhi: "Light", codon: "Peace" },
  { number: 12, shadow: "Vanity", gift: "Discrimination", siddhi: "Purity", codon: "Standstill" },
  { number: 13, shadow: "Discord", gift: "Discernment", siddhi: "Empathy", codon: "Fellowship" },
  { number: 14, shadow: "Compromise", gift: "Competence", siddhi: "Bounteousness", codon: "Great Possession" },
  { number: 15, shadow: "Dullness", gift: "Magnetism", siddhi: "Florescence", codon: "Modesty" },
  { number: 16, shadow: "Indifference", gift: "Versatility", siddhi: "Mastery", codon: "Enthusiasm" },
  { number: 17, shadow: "Opinion", gift: "Far-Sightedness", siddhi: "Omniscience", codon: "Following" },
  { number: 18, shadow: "Judgment", gift: "Integrity", siddhi: "Perfection", codon: "Work on Decay" },
  { number: 19, shadow: "Co-Dependence", gift: "Sensitivity", siddhi: "Sacrifice", codon: "Approach" },
  { number: 20, shadow: "Superficiality", gift: "Self-Assurance", siddhi: "Presence", codon: "Contemplation" },
  { number: 21, shadow: "Control", gift: "Authority", siddhi: "Valour", codon: "Biting Through" },
  { number: 22, shadow: "Dishonour", gift: "Graciousness", siddhi: "Grace", codon: "Adornment" },
  { number: 23, shadow: "Complexity", gift: "Simplicity", siddhi: "Quintessence", codon: "Splitting Apart" },
  { number: 24, shadow: "Addiction", gift: "Invention", siddhi: "Silence", codon: "Return" },
  { number: 25, shadow: "Constriction", gift: "Acceptance", siddhi: "Universal Love", codon: "Innocence" },
  { number: 26, shadow: "Pride", gift: "Artfulness", siddhi: "Invisibility", codon: "Taming Power" },
  { number: 27, shadow: "Selfishness", gift: "Altruism", siddhi: "Selflessness", codon: "Nourishment" },
  { number: 28, shadow: "Purposelessness", gift: "Totality", siddhi: "Immortality", codon: "Critical Mass" },
  { number: 29, shadow: "Half-Heartedness", gift: "Commitment", siddhi: "Devotion", codon: "The Abyss" },
  { number: 30, shadow: "Desire", gift: "Lightness", siddhi: "Rapture", codon: "Fire" },
  { number: 31, shadow: "Arrogance", gift: "Leadership", siddhi: "Humility", codon: "Influence" },
  { number: 32, shadow: "Failure", gift: "Preservation", siddhi: "Veneration", codon: "Duration" },
  { number: 33, shadow: "Forgetting", gift: "Mindfulness", siddhi: "Revelation", codon: "Retreat" },
  { number: 34, shadow: "Force", gift: "Strength", siddhi: "Majesty", codon: "Great Power" },
  { number: 35, shadow: "Hunger", gift: "Adventure", siddhi: "Boundlessness", codon: "Progress" },
  { number: 36, shadow: "Turbulence", gift: "Humanity", siddhi: "Compassion", codon: "Darkening Light" },
  { number: 37, shadow: "Weakness", gift: "Equality", siddhi: "Tenderness", codon: "Family" },
  { number: 38, shadow: "Struggle", gift: "Perseverance", siddhi: "Honour", codon: "Opposition" },
  { number: 39, shadow: "Provocation", gift: "Dynamism", siddhi: "Liberation", codon: "Obstruction" },
  { number: 40, shadow: "Exhaustion", gift: "Resolve", siddhi: "Divine Will", codon: "Deliverance" },
  { number: 41, shadow: "Fantasy", gift: "Anticipation", siddhi: "Emanation", codon: "Decrease" },
  { number: 42, shadow: "Expectation", gift: "Detachment", siddhi: "Celebration", codon: "Increase" },
  { number: 43, shadow: "Deafness", gift: "Insight", siddhi: "Epiphany", codon: "Breakthrough" },
  { number: 44, shadow: "Interference", gift: "Teamwork", siddhi: "Synarchy", codon: "Coming to Meet" },
  { number: 45, shadow: "Dominance", gift: "Synergy", siddhi: "Communion", codon: "Gathering" },
  { number: 46, shadow: "Seriousness", gift: "Delight", siddhi: "Ecstasy", codon: "Pushing Upward" },
  { number: 47, shadow: "Oppression", gift: "Transmutation", siddhi: "Transfiguration", codon: "Oppression" },
  { number: 48, shadow: "Inadequacy", gift: "Resourcefulness", siddhi: "Wisdom", codon: "The Well" },
  { number: 49, shadow: "Reaction", gift: "Revolution", siddhi: "Rebirth", codon: "Revolution" },
  { number: 50, shadow: "Corruption", gift: "Equilibrium", siddhi: "Harmony", codon: "The Cauldron" },
  { number: 51, shadow: "Agitation", gift: "Initiative", siddhi: "Awakening", codon: "Shock" },
  { number: 52, shadow: "Stress", gift: "Restraint", siddhi: "Stillness", codon: "Keeping Still" },
  { number: 53, shadow: "Immaturity", gift: "Expansion", siddhi: "Superabundance", codon: "Development" },
  { number: 54, shadow: "Greed", gift: "Aspiration", siddhi: "Ascension", codon: "The Marrying Maiden" },
  { number: 55, shadow: "Victimization", gift: "Freedom", siddhi: "Freedom", codon: "Abundance" },
  { number: 56, shadow: "Distraction", gift: "Enrichment", siddhi: "Intoxication", codon: "The Wanderer" },
  { number: 57, shadow: "Unease", gift: "Intuition", siddhi: "Clarity", codon: "The Gentle" },
  { number: 58, shadow: "Dissatisfaction", gift: "Vitality", siddhi: "Bliss", codon: "The Joyous" },
  { number: 59, shadow: "Dishonesty", gift: "Intimacy", siddhi: "Transparency", codon: "Dispersion" },
  { number: 60, shadow: "Limitation", gift: "Realism", siddhi: "Justice", codon: "Limitation" },
  { number: 61, shadow: "Psychosis", gift: "Inspiration", siddhi: "Sanctity", codon: "Inner Truth" },
  { number: 62, shadow: "Intellect", gift: "Precision", siddhi: "Impeccability", codon: "Small Exceeding" },
  { number: 63, shadow: "Doubt", gift: "Inquiry", siddhi: "Truth", codon: "After Completion" },
  { number: 64, shadow: "Confusion", gift: "Imagination", siddhi: "Illumination", codon: "Before Completion" },
];

function GeneKeyPanel({ onClose }: { onClose: () => void }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const todaysGeneKey = GENE_KEYS[(dayOfYear - 1) % 64];
  
  const generateReflectionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/cosmic/gene-key-reflection", { geneKeyNumber: todaysGeneKey.number });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Gene Key contemplation complete!", description: "+10 XP earned" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to generate reflection", variant: "destructive" });
    },
  });

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="space-y-6"
    >
      <Button variant="ghost" onClick={onClose} className="mb-4" data-testid="button-back-genekey">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Tools
      </Button>

      <Card className="bg-[#120808]/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <span className="text-xl">🧬</span>
            Today's Gene Key
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            <div className="bg-gradient-to-br from-cyan-600/30 to-[#DC143C]/30 rounded-2xl p-6 text-center">
              <div className="text-6xl font-bold text-white mb-2">{todaysGeneKey.number}</div>
              <div className="text-cyan-400 text-sm uppercase tracking-wider mb-1">Gene Key</div>
              <div className="text-white font-semibold">{todaysGeneKey.codon}</div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-[#2A0202]/20 rounded-xl p-4 text-center border border-[#8B0000]/30">
                <div className="text-xs text-[#DC143C] uppercase tracking-wider mb-1">Shadow</div>
                <div className="font-semibold text-white">{todaysGeneKey.shadow}</div>
                <div className="text-xs text-[#A97142]/80 mt-1">Lower frequency</div>
              </div>
              <div className="bg-[#2A0202]/20 rounded-xl p-4 text-center border border-[#A97142]/30">
                <div className="text-xs text-#CD7F32 uppercase tracking-wider mb-1">Gift</div>
                <div className="font-semibold text-white">{todaysGeneKey.gift}</div>
                <div className="text-xs text-[#A97142]/80 mt-1">Higher expression</div>
              </div>
              <div className="bg-[#2A0202]/20 rounded-xl p-4 text-center border border-[#8B0000]/30">
                <div className="text-xs text-[#DC143C] uppercase tracking-wider mb-1">Siddhi</div>
                <div className="font-semibold text-white">{todaysGeneKey.siddhi}</div>
                <div className="text-xs text-[#A97142]/80 mt-1">Highest potential</div>
              </div>
            </div>

            <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-6">
              <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                <Heart className="w-4 h-4 text-[#8B0000]" />
                Contemplation for Relationships
              </h3>
              <p className="text-[#A97142] text-sm leading-relaxed">
                Today, notice where "{todaysGeneKey.shadow}" may appear in your relationships. 
                The invitation is to transmute this shadow into the gift of "{todaysGeneKey.gift}". 
                In your connections with others, how might you embody more "{todaysGeneKey.gift}"? 
                At the highest octave, this Gene Key offers the Siddhi of "{todaysGeneKey.siddhi}" - 
                a state of being that can transform your love life and all your relationships.
              </p>
            </div>

            <div className="bg-[#120808]/5 rounded-xl p-4">
              <h4 className="font-medium text-white mb-2">Daily Practice</h4>
              <ul className="text-[#A97142] text-sm space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">1.</span>
                  Notice when you feel the shadow of "{todaysGeneKey.shadow}" arising in interactions
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">2.</span>
                  Pause and breathe, allowing the energy to transmute
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-cyan-400">3.</span>
                  Express the gift of "{todaysGeneKey.gift}" in one conversation today
                </li>
              </ul>
            </div>

            <Button
              onClick={() => generateReflectionMutation.mutate()}
              disabled={generateReflectionMutation.isPending}
              className="w-full bg-gradient-to-r from-cyan-600 to-[#DC143C]"
              data-testid="button-genekey-complete"
            >
              {generateReflectionMutation.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : (
                <Sparkles className="w-4 h-4 mr-2" />
              )}
              Complete Today's Contemplation (+10 XP)
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Divination() {
  const [activeTool, setActiveTool] = useState<string | null>(null);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
      <AnimatePresence mode="wait">
        {activeTool === "palm" ? (
          <PalmReadingPanel key="palm" onClose={() => setActiveTool(null)} />
        ) : activeTool === "iching" ? (
          <IChingPanel key="iching" onClose={() => setActiveTool(null)} />
        ) : activeTool === "love_cards" ? (
          <LoveCardsPanel key="love_cards" onClose={() => setActiveTool(null)} />
        ) : activeTool === "gene_key" ? (
          <GeneKeyPanel key="gene_key" onClose={() => setActiveTool(null)} />
        ) : (
          <motion.div
            key="main"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="relative overflow-hidden rounded-3xl mb-8"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#2A0202]/50 via-[#8B0000]/30 to-[#2A0202]/50" />
              <div className="relative z-10 p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-2">
                  <Compass className="w-6 h-6 text-[#8B0000]" />
                  <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
                    Guidance
                  </h1>
                </div>
                <p className="text-[#A97142]/80 max-w-lg">
                  Explore ancient wisdom traditions for guidance in your love journey. 
                  Each tool offers a unique perspective on matters of the heart.
                </p>
              </div>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {DIVINATION_TOOLS.map((tool) => (
                <DivinationCard
                  key={tool.id}
                  tool={tool}
                  onClick={tool.path ? undefined : () => setActiveTool(tool.id)}
                />
              ))}
            </div>

            <Card className="mt-8 bg-gradient-to-r from-[#120808]/5 to-white/10 border-white/10">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Earn XP with Every Reading</h3>
                    <p className="text-[#A97142]/80 text-sm">
                      Complete readings to level up and unlock cosmic achievements
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
