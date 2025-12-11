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
    color: "from-purple-600 to-indigo-600",
  },
  {
    id: "palm",
    name: "Palm Reading",
    emoji: "✋",
    description: "Analyze your heart and love lines",
    color: "from-amber-600 to-orange-600",
  },
  {
    id: "iching",
    name: "I Ching Oracle",
    emoji: "☯️",
    description: "Ancient Chinese wisdom for love",
    color: "from-emerald-600 to-teal-600",
  },
  {
    id: "love_cards",
    name: "Love Cards",
    emoji: "💕",
    description: "Special deck for romance readings",
    color: "from-[#F04D98] to-pink-600",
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
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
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
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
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

      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Hand className="w-5 h-5 text-amber-400" />
            Palm Reading
          </CardTitle>
        </CardHeader>
        <CardContent>
          {latestReading ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Heart className="w-4 h-4 text-[#F04D98]" />
                    <span className="text-sm font-medium text-white">Heart Line</span>
                  </div>
                  <p className="text-gray-300 text-sm">{latestReading.heartLine?.description}</p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-purple-400" />
                    <span className="text-sm font-medium text-white">Head Line</span>
                  </div>
                  <p className="text-gray-300 text-sm">{latestReading.headLine?.description}</p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Moon className="w-4 h-4 text-blue-400" />
                    <span className="text-sm font-medium text-white">Life Line</span>
                  </div>
                  <p className="text-gray-300 text-sm">{latestReading.lifeLine?.description}</p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-sm font-medium text-white">Fate Line</span>
                  </div>
                  <p className="text-gray-300 text-sm">{latestReading.fateLine?.description}</p>
                </div>
              </div>

              <div className="bg-gradient-to-r from-[#F04D98]/20 to-purple-600/20 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-3">Overall Interpretation</h3>
                <p className="text-gray-300">{latestReading.overallInterpretation}</p>
              </div>

              <div className="bg-gradient-to-r from-amber-500/20 to-orange-500/20 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-[#F04D98]" />
                  <h3 className="font-semibold text-white">Love Insights</h3>
                </div>
                <p className="text-gray-300">{latestReading.loveInsights}</p>
              </div>

              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="w-full bg-gradient-to-r from-amber-600 to-orange-600"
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
              <p className="text-gray-400 mb-6">
                Receive insights from the ancient art of palmistry
              </p>
              <Button
                onClick={() => createReadingMutation.mutate()}
                disabled={createReadingMutation.isPending}
                className="bg-gradient-to-r from-amber-600 to-orange-600"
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

      <Card className="bg-white/5 border-white/10">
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

              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="font-medium text-white mb-2">Interpretation</h4>
                <p className="text-gray-300 text-sm">{latestReading.interpretation}</p>
              </div>

              {latestReading.futureHexagram && (
                <div className="bg-white/5 rounded-xl p-4">
                  <h4 className="font-medium text-white mb-2">Future Hexagram</h4>
                  <p className="text-gray-300 text-sm">
                    {latestReading.futureHexagramName} - {latestReading.futureHexagram}
                  </p>
                </div>
              )}

              <div className="bg-gradient-to-r from-[#F04D98]/20 to-purple-600/20 rounded-xl p-6">
                <div className="flex items-center gap-2 mb-3">
                  <Heart className="w-5 h-5 text-[#F04D98]" />
                  <h3 className="font-semibold text-white">Love Advice</h3>
                </div>
                <p className="text-gray-300">{latestReading.loveAdvice}</p>
              </div>

              <div className="space-y-3">
                <Textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a new question about love..."
                  className="bg-white/5 border-white/10"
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
              <p className="text-gray-400 mb-4">
                The I Ching offers ancient wisdom for your love questions
              </p>
              <Textarea
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="What guidance do I seek in love?"
                className="bg-white/5 border-white/10 mb-4"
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

      <Card className="bg-white/5 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Heart className="w-5 h-5 text-[#F04D98]" />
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
                    className="w-28 h-40 rounded-xl bg-gradient-to-br from-[#F04D98] to-pink-600 border border-white/20 flex flex-col items-center justify-center p-3"
                  >
                    <div className="text-3xl mb-2">{card.emoji || "💕"}</div>
                    <div className="text-xs font-medium text-center text-white">{card.name}</div>
                  </motion.div>
                ))}
              </div>

              <div className="bg-gradient-to-r from-[#F04D98]/20 to-pink-600/20 rounded-xl p-6">
                <h3 className="font-semibold text-white mb-3">{latestReading.keyTheme}</h3>
                <p className="text-gray-300">{latestReading.interpretation}</p>
              </div>

              <div className="bg-white/5 rounded-xl p-4">
                <h4 className="font-medium text-white mb-2">Action Advice</h4>
                <p className="text-gray-300 text-sm">{latestReading.actionAdvice}</p>
              </div>

              <div className="flex gap-3">
                {["single", "three_card", "relationship"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setReadingType(type)}
                    className={`flex-1 p-3 rounded-xl border text-sm transition-all ${
                      readingType === type
                        ? "bg-[#F04D98]/20 border-[#F04D98]"
                        : "bg-white/5 border-white/10"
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
                className="w-full bg-gradient-to-r from-[#F04D98] to-pink-600"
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
              <p className="text-gray-400 mb-6">
                A special deck devoted entirely to matters of the heart
              </p>
              <div className="flex gap-3 mb-4">
                {["single", "three_card", "relationship"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setReadingType(type)}
                    className={`flex-1 p-3 rounded-xl border text-sm transition-all ${
                      readingType === type
                        ? "bg-[#F04D98]/20 border-[#F04D98]"
                        : "bg-white/5 border-white/10"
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
                className="bg-gradient-to-r from-[#F04D98] to-pink-600"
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
              <div className="absolute inset-0 bg-gradient-to-r from-purple-900/50 via-[#F04D98]/30 to-amber-900/50" />
              <div className="relative z-10 p-6 sm:p-8">
                <div className="flex items-center gap-3 mb-2">
                  <Compass className="w-6 h-6 text-[#F04D98]" />
                  <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
                    Divination Tools
                  </h1>
                </div>
                <p className="text-gray-400 max-w-lg">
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

            <Card className="mt-8 bg-gradient-to-r from-white/5 to-white/10 border-white/10">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white">Earn XP with Every Reading</h3>
                    <p className="text-gray-400 text-sm">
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
