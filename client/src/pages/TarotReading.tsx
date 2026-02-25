import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, Star, Moon, Sun, Heart, Clock, ChevronRight, ChevronLeft,
  Loader2, RefreshCw, History, BookOpen, Save, Shuffle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";

const CARD_BACKS = [
  "from-[#2A0202] to-[#2A0202]",
  "from-[#8B0000] to-[#DC143C]",
  "from-[#2A0202] to-[#2A0202]",
];

const SPREAD_TYPES = [
  { id: "single", name: "Single Card", cards: 1, description: "Quick daily guidance" },
  { id: "three_card", name: "Past-Present-Future", cards: 3, description: "Timeline insight" },
  { id: "love_cross", name: "Love Cross", cards: 5, description: "Deep relationship reading" },
  { id: "celtic_cross", name: "Celtic Cross", cards: 10, description: "Comprehensive life reading" },
];

function TarotCard({ 
  card, 
  position, 
  isRevealed, 
  onReveal,
  delay = 0 
}: { 
  card?: any; 
  position?: string;
  isRevealed: boolean;
  onReveal?: () => void;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, rotateY: 180 }}
      animate={{ opacity: 1, rotateY: isRevealed ? 0 : 180 }}
      transition={{ delay, duration: 0.6 }}
      className="relative w-32 h-48 cursor-pointer perspective-1000"
      onClick={onReveal}
      data-testid={`card-${position || 'single'}`}
    >
      <div className={`absolute inset-0 rounded-xl bg-gradient-to-br ${CARD_BACKS[0]} border border-white/20 flex items-center justify-center ${isRevealed ? 'opacity-0' : 'opacity-100'} transition-opacity duration-300`}>
        <div className="text-4xl">🌙</div>
      </div>
      
      {isRevealed && card && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 rounded-xl bg-gradient-to-br from-[#120808]/10 to-white/5 border border-white/30 p-3 flex flex-col"
        >
          <div className="text-center text-2xl mb-1">{card.emoji || "🃏"}</div>
          <div className="text-xs font-semibold text-center text-white truncate">{card.name}</div>
          {card.isReversed && (
            <Badge className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[10px] bg-[#8B0000]/30 text-[#CD7F32]">
              Reversed
            </Badge>
          )}
        </motion.div>
      )}
      
      {position && (
        <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-[#A97142]/80 whitespace-nowrap">
          {position}
        </div>
      )}
    </motion.div>
  );
}

export default function TarotReading() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSpread, setSelectedSpread] = useState("single");
  const [revealedCards, setRevealedCards] = useState<number[]>([]);
  const [question, setQuestion] = useState("");
  const [showHistory, setShowHistory] = useState(false);
  
  useSEO('/tarot');

  const { data: dailyCard, isLoading: loadingDaily } = useQuery({
    queryKey: ["/api/divination/tarot/daily"],
    queryFn: async () => {
      const res = await fetch("/api/divination/tarot/daily", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: history } = useQuery({
    queryKey: ["/api/divination/tarot/readings"],
    queryFn: async () => {
      const res = await fetch("/api/divination/tarot/readings", { credentials: "include" });
      if (!res.ok) return [];
      return res.json();
    },
  });

  const drawDailyMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/divination/tarot/daily");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/divination/tarot/daily"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Card drawn!", description: "+10 XP for daily card" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to draw card", variant: "destructive" });
    },
  });

  const readingMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/divination/tarot/reading", {
        spreadType: selectedSpread,
        question: question || null,
      });
    },
    onSuccess: () => {
      setRevealedCards([]);
      queryClient.invalidateQueries({ queryKey: ["/api/divination/tarot/readings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({ title: "Reading complete!", description: "+25 XP for tarot reading" });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to perform reading", variant: "destructive" });
    },
  });

  const saveReadingMutation = useMutation({
    mutationFn: async (readingId: number) => {
      return apiRequest("POST", `/api/divination/tarot/readings/${readingId}/save`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/divination/tarot/readings"] });
      toast({ title: "Saved!", description: "Reading saved to your journal" });
    },
  });

  const revealCard = (index: number) => {
    if (!revealedCards.includes(index)) {
      setRevealedCards([...revealedCards, index]);
    }
  };

  const reading = readingMutation.data as any;
  const spread = SPREAD_TYPES.find(s => s.id === selectedSpread);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-3xl mb-8"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#2A0202]/50 to-[#8B0000]/30" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCI+CjxyZWN0IHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgZmlsbD0ibm9uZSIvPgo8Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIxIiBmaWxsPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMSkiLz4KPC9zdmc+')] opacity-30" />
        <div className="relative z-10 p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <Sparkles className="w-6 h-6 text-[#8B0000]" />
            <h1 className="text-2xl sm:text-3xl font-bold font-display text-glow-strong">
              Tarot Reading
            </h1>
          </div>
          <p className="text-[#A97142]/80 max-w-lg">
            Receive mystical guidance for your love life through the ancient art of tarot. 
            Each card reveals cosmic wisdom to help you navigate matters of the heart.
          </p>
        </div>
      </motion.div>

      <Tabs defaultValue="daily" className="space-y-6">
        <TabsList className="grid grid-cols-3 bg-[#120808]/5 border border-white/10">
          <TabsTrigger value="daily" data-testid="tab-daily">
            <Sun className="w-4 h-4 mr-2" />
            Daily Card
          </TabsTrigger>
          <TabsTrigger value="reading" data-testid="tab-reading">
            <Shuffle className="w-4 h-4 mr-2" />
            Full Reading
          </TabsTrigger>
          <TabsTrigger value="history" data-testid="tab-history">
            <History className="w-4 h-4 mr-2" />
            History
          </TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-6">
          <Card className="bg-[#120808]/5 border-white/10">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-white">
                <Sun className="w-5 h-5 text-#CD7F32" />
                Card of the Day
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loadingDaily ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-[#8B0000]" />
                </div>
              ) : dailyCard ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col sm:flex-row gap-6 items-center">
                    <div className="w-40 h-56 rounded-xl bg-gradient-to-br from-[#2A0202] to-[#2A0202] border border-white/20 flex flex-col items-center justify-center p-4">
                      <div className="text-5xl mb-2">{dailyCard.card?.emoji || "🃏"}</div>
                      <div className="text-white font-semibold text-center">{dailyCard.cardName}</div>
                      {dailyCard.isReversed && (
                        <Badge className="mt-2 bg-[#8B0000]/30 text-[#CD7F32]">Reversed</Badge>
                      )}
                    </div>
                    
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-semibold text-white mb-2">Today's Message</h3>
                        <p className="text-[#A97142]">{dailyCard.meaning}</p>
                      </div>
                      
                      <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Heart className="w-4 h-4 text-[#8B0000]" />
                          <span className="text-sm font-medium text-white">Love Focus</span>
                        </div>
                        <p className="text-[#A97142] text-sm">{dailyCard.loveFocus}</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-center text-[#A97142]/80 text-sm">
                    <Clock className="w-4 h-4 inline mr-1" />
                    Drawn at {new Date(dailyCard.createdAt).toLocaleTimeString()}
                  </div>
                </motion.div>
              ) : (
                <div className="text-center py-8">
                  <div className="text-6xl mb-4">🎴</div>
                  <p className="text-[#A97142]/80 mb-6">Draw your daily card to receive guidance</p>
                  <Button
                    onClick={() => drawDailyMutation.mutate()}
                    disabled={drawDailyMutation.isPending}
                    className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                    data-testid="button-draw-daily"
                  >
                    {drawDailyMutation.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                    ) : (
                      <Sparkles className="w-4 h-4 mr-2" />
                    )}
                    Draw Card (+10 XP)
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reading" className="space-y-6">
          <Card className="bg-[#120808]/5 border-white/10">
            <CardHeader>
              <CardTitle className="text-white">Choose Your Spread</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {SPREAD_TYPES.map((type) => (
                  <button
                    key={type.id}
                    onClick={() => setSelectedSpread(type.id)}
                    className={`p-4 rounded-xl border transition-all ${
                      selectedSpread === type.id
                        ? "bg-[#8B0000]/20 border-[#8B0000]"
                        : "bg-[#120808]/5 border-white/10 hover:border-white/30"
                    }`}
                    data-testid={`spread-${type.id}`}
                  >
                    <div className="text-2xl mb-2">{"🎴".repeat(Math.min(type.cards, 3))}</div>
                    <div className="text-sm font-medium text-white">{type.name}</div>
                    <div className="text-xs text-[#A97142]/80">{type.cards} cards</div>
                  </button>
                ))}
              </div>
              
              <div className="mt-6">
                <label className="text-sm text-[#A97142]/80 block mb-2">
                  Optional: Focus your reading with a question
                </label>
                <Textarea
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="What guidance do I need about my love life?"
                  className="bg-[#120808]/5 border-white/10"
                  data-testid="input-question"
                />
              </div>
              
              <Button
                onClick={() => readingMutation.mutate()}
                disabled={readingMutation.isPending}
                className="w-full mt-4 bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                data-testid="button-start-reading"
              >
                {readingMutation.isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                ) : (
                  <Shuffle className="w-4 h-4 mr-2" />
                )}
                Shuffle & Draw ({spread?.cards} cards) (+25 XP)
              </Button>
            </CardContent>
          </Card>

          {reading && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="bg-[#120808]/5 border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-white">
                    <span>Your Reading</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => saveReadingMutation.mutate(reading.id)}
                      disabled={reading.isSaved || saveReadingMutation.isPending}
                      data-testid="button-save-reading"
                    >
                      <Save className="w-4 h-4 mr-1" />
                      {reading.isSaved ? "Saved" : "Save"}
                    </Button>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap justify-center gap-8 mb-8">
                    {reading.cards?.map((card: any, i: number) => (
                      <TarotCard
                        key={i}
                        card={card}
                        position={card.position}
                        isRevealed={revealedCards.includes(i)}
                        onReveal={() => revealCard(i)}
                        delay={i * 0.2}
                      />
                    ))}
                  </div>
                  
                  <p className="text-center text-[#A97142]/80 text-sm mb-6">
                    Click each card to reveal
                  </p>
                  
                  {revealedCards.length === reading.cards?.length && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4"
                    >
                      <div className="bg-gradient-to-r from-[#2A0202]/30 to-[#8B0000]/30 rounded-xl p-6">
                        <h3 className="font-semibold text-white mb-3">Interpretation</h3>
                        <p className="text-[#A97142]">{reading.interpretation}</p>
                      </div>
                      
                      <div className="bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 rounded-xl p-6">
                        <div className="flex items-center gap-2 mb-3">
                          <Heart className="w-5 h-5 text-[#8B0000]" />
                          <h3 className="font-semibold text-white">Love Guidance</h3>
                        </div>
                        <p className="text-[#A97142]">{reading.loveGuidance}</p>
                      </div>
                    </motion.div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          )}
        </TabsContent>

        <TabsContent value="history" className="space-y-4">
          {history?.length > 0 ? (
            history.map((reading: any) => (
              <Card key={reading.id} className="bg-[#120808]/5 border-white/10">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <Badge className="bg-[#8B0000]/20 text-[#CD7F32]">
                          {reading.spreadType}
                        </Badge>
                        {reading.isSaved && (
                          <Badge className="bg-[#A97142]/20 text-[#CD7F32]">
                            <Star className="w-3 h-3 mr-1" />
                            Saved
                          </Badge>
                        )}
                      </div>
                      <p className="text-[#A97142] text-sm line-clamp-2">
                        {reading.interpretation}
                      </p>
                      <div className="flex items-center gap-2 mt-2 text-xs text-[#A97142]/60">
                        <Clock className="w-3 h-3" />
                        {new Date(reading.createdAt).toLocaleDateString()}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-[#A97142]/60" />
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-12 text-[#A97142]/80">
              <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>No readings yet. Start your tarot journey!</p>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
