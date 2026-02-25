import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, Send, Sparkles, Plus, Calendar, MapPin, Star,
  ThumbsUp, ThumbsDown, AlertTriangle, CheckCircle, MessageCircle,
  TrendingUp, Target, ChevronRight, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";
import { formatDistanceToNow } from "date-fns";

import handsImage from "@assets/generated_images/elegant_hands_almost_touching.png";

interface DateEvaluation {
  id: number;
  dateWith: string;
  dateLocation: string;
  dateType: string;
  overallRating: number;
  successRating: number;
  connectionRating: number;
  conversationRating: number;
  chemistryRating: number;
  whatWentWell: string;
  whatCouldImprove: string;
  redFlags: string;
  greenFlags: string;
  saphiraAnalysis: string;
  saphiraAdvice: string;
  followUpSuggested: boolean;
  lessonsLearned: string;
  createdAt: string;
}

interface ChatMessage {
  id: number;
  role: string;
  content: string;
  createdAt: string;
}

const dateTypes = [
  "Coffee Date",
  "Dinner Date", 
  "Drinks",
  "Activity Date",
  "Walk/Park",
  "Movie",
  "Concert/Show",
  "Virtual Date",
  "Other"
];

export default function DateEvaluator() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedEvaluation, setSelectedEvaluation] = useState<number | null>(null);
  const [showNewEvaluation, setShowNewEvaluation] = useState(false);
  const [chatMessage, setChatMessage] = useState("");
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  useSEO('/premium/date-evaluator');
  
  const [newDate, setNewDate] = useState({
    dateWith: "",
    dateLocation: "",
    dateType: "Coffee Date",
    overallRating: 5,
    connectionRating: 5,
    conversationRating: 5,
    chemistryRating: 5,
    whatWentWell: "",
    whatCouldImprove: "",
  });

  const isPremium = user?.tier === "premium" || user?.tier === "yearly" || user?.tier === "monthly";

  const { data: evaluations = [], isLoading } = useQuery<DateEvaluation[]>({
    queryKey: ["/api/premium/date-evaluations"],
    enabled: isAuthenticated, // Paywall disabled for testing
  });

  const { data: currentEvaluation } = useQuery<DateEvaluation & { messages: ChatMessage[] }>({
    queryKey: ["/api/premium/date-evaluations", selectedEvaluation],
    enabled: !!selectedEvaluation, // Paywall disabled for testing
  });

  const createEvaluationMutation = useMutation({
    mutationFn: async (data: typeof newDate) => {
      const res = await apiRequest("POST", "/api/premium/date-evaluations", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/date-evaluations"] });
      setSelectedEvaluation(data.id);
      setShowNewEvaluation(false);
      setNewDate({
        dateWith: "",
        dateLocation: "",
        dateType: "Coffee Date",
        overallRating: 5,
        connectionRating: 5,
        conversationRating: 5,
        chemistryRating: 5,
        whatWentWell: "",
        whatCouldImprove: "",
      });
    },
  });

  const sendChatMutation = useMutation({
    mutationFn: async (data: { evaluationId: number; content: string }) => {
      const res = await apiRequest("POST", "/api/premium/date-evaluations/chat", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/date-evaluations", selectedEvaluation] });
      setChatMessage("");
    },
  });

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentEvaluation?.messages]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <Heart className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
        <p className="text-[#A97142]/80">Sign in to access the Date Evaluator</p>
        <a href="/api/login">
          <Button className="mt-4 bg-[#8B0000]">Sign In</Button>
        </a>
      </div>
    );
  }

  if (!isPremium && false) { // Disabled paywall for testing
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luxury-card p-8"
        >
          <Heart className="h-16 w-16 mx-auto mb-4 text-[#8B0000]" />
          <h2 className="text-2xl font-display font-bold text-white mb-2">Premium Feature</h2>
          <p className="text-[#A97142]/80 mb-6 italic-whisper">
            The Date Evaluator is an exclusive feature for Amara Collective members.
          </p>
          <Link href="/premium">
            <Button className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]">
              Join the Collective
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-40 sm:h-48 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={handsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 80% 50%, rgba(139, 0, 0, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="relative z-10 h-full flex items-center p-6 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-2">Date Evaluator</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper max-w-lg">
              Talk with Saphira about your date. She'll help you understand what happened, what it means, and how to grow...
            </p>
          </div>
        </div>
      </motion.div>

      <AnimatePresence>
        {showNewEvaluation && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80"
          >
            <div className="luxury-card p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-bold text-white">New Date Evaluation</h3>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setShowNewEvaluation(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm text-[#A97142]/80 mb-1 block">Who was the date with?</label>
                  <Input
                    data-testid="input-date-with"
                    placeholder="Their name..."
                    value={newDate.dateWith}
                    onChange={(e) => setNewDate({ ...newDate, dateWith: e.target.value })}
                    className="bg-[#120808]/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#A97142]/80 mb-1 block">Where did you go?</label>
                  <Input
                    data-testid="input-location"
                    placeholder="Location..."
                    value={newDate.dateLocation}
                    onChange={(e) => setNewDate({ ...newDate, dateLocation: e.target.value })}
                    className="bg-[#120808]/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#A97142]/80 mb-2 block">Type of date</label>
                  <div className="flex flex-wrap gap-2">
                    {dateTypes.map((type) => (
                      <Button
                        key={type}
                        size="sm"
                        variant="outline"
                        onClick={() => setNewDate({ ...newDate, dateType: type })}
                        className={`text-xs ${
                          newDate.dateType === type
                            ? "bg-[#8B0000]/20 border-[#8B0000]/50 text-[#8B0000]"
                            : "bg-[#120808]/5 border-white/10"
                        }`}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#A97142]/80 mb-2 block">Overall Rating: {newDate.overallRating}/10</label>
                  <Slider
                    value={[newDate.overallRating]}
                    onValueChange={(v) => setNewDate({ ...newDate, overallRating: v[0] })}
                    min={1}
                    max={10}
                    step={1}
                    className="py-2"
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="text-xs text-[#A97142]/80 mb-1 block">Connection: {newDate.connectionRating}</label>
                    <Slider
                      value={[newDate.connectionRating]}
                      onValueChange={(v) => setNewDate({ ...newDate, connectionRating: v[0] })}
                      min={1}
                      max={10}
                      step={1}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#A97142]/80 mb-1 block">Conversation: {newDate.conversationRating}</label>
                    <Slider
                      value={[newDate.conversationRating]}
                      onValueChange={(v) => setNewDate({ ...newDate, conversationRating: v[0] })}
                      min={1}
                      max={10}
                      step={1}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-[#A97142]/80 mb-1 block">Chemistry: {newDate.chemistryRating}</label>
                    <Slider
                      value={[newDate.chemistryRating]}
                      onValueChange={(v) => setNewDate({ ...newDate, chemistryRating: v[0] })}
                      min={1}
                      max={10}
                      step={1}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm text-[#A97142]/80 mb-1 block">What went well?</label>
                  <Textarea
                    data-testid="input-went-well"
                    placeholder="The highlights of the date..."
                    value={newDate.whatWentWell}
                    onChange={(e) => setNewDate({ ...newDate, whatWentWell: e.target.value })}
                    className="bg-[#120808]/5 border-white/10"
                  />
                </div>

                <div>
                  <label className="text-sm text-[#A97142]/80 mb-1 block">What could have been better?</label>
                  <Textarea
                    data-testid="input-improve"
                    placeholder="Areas for improvement..."
                    value={newDate.whatCouldImprove}
                    onChange={(e) => setNewDate({ ...newDate, whatCouldImprove: e.target.value })}
                    className="bg-[#120808]/5 border-white/10"
                  />
                </div>

                <Button
                  data-testid="button-submit-evaluation"
                  onClick={() => createEvaluationMutation.mutate(newDate)}
                  disabled={!newDate.dateWith || createEvaluationMutation.isPending}
                  className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                >
                  {createEvaluationMutation.isPending ? (
                    <Sparkles className="h-5 w-5 animate-spin" />
                  ) : (
                    <>
                      <Heart className="h-5 w-5 mr-2" />
                      Analyze with Saphira
                    </>
                  )}
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="luxury-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-white">Your Dates</h3>
              <Button
                data-testid="button-new-evaluation"
                size="sm"
                onClick={() => setShowNewEvaluation(true)}
                className="bg-[#8B0000] hover:bg-[#4A0404]"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            {isLoading ? (
              <div className="text-center py-8 text-[#A97142]/80">Loading...</div>
            ) : evaluations.length === 0 ? (
              <div className="text-center py-8 text-[#A97142]/80 italic-whisper">
                <Heart className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p>No evaluations yet</p>
                <p className="text-sm">Add your first date above</p>
              </div>
            ) : (
              <div className="space-y-2">
                {evaluations.map((evaluation) => (
                  <motion.div
                    key={evaluation.id}
                    whileHover={{ x: 4 }}
                    onClick={() => setSelectedEvaluation(evaluation.id)}
                    data-testid={`evaluation-${evaluation.id}`}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      selectedEvaluation === evaluation.id
                        ? "bg-[#8B0000]/20 border border-[#8B0000]/50"
                        : "bg-[#120808]/5 border border-white/10 hover:bg-[#120808]/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{evaluation.dateWith}</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-#CD7F32" />
                        <span className="text-xs text-#CD7F32">{evaluation.overallRating}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 mt-1 text-xs text-[#A97142]/80">
                      <MapPin className="h-3 w-3" />
                      <span className="truncate">{evaluation.dateLocation}</span>
                    </div>
                    <div className="text-xs text-[#A97142]/60 mt-1">
                      {evaluation.createdAt && formatDistanceToNow(new Date(evaluation.createdAt), { addSuffix: true })}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {!selectedEvaluation ? (
            <div className="luxury-card p-8 text-center">
              <Heart className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
              <h3 className="text-xl font-display text-white mb-2">Select a Date</h3>
              <p className="text-[#A97142]/80 italic-whisper">Choose a date from the left or add a new one</p>
            </div>
          ) : currentEvaluation ? (
            <div className="space-y-4">
              <div className="luxury-card p-6">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-display font-bold text-white text-xl mb-1">
                      Date with {currentEvaluation.dateWith}
                    </h3>
                    <div className="flex items-center gap-4 text-sm text-[#A97142]/80">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        {currentEvaluation.dateLocation}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-4 w-4" />
                        {currentEvaluation.dateType}
                      </span>
                    </div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-display font-bold text-#CD7F32">{currentEvaluation.overallRating}</div>
                    <div className="text-xs text-[#A97142]/80">Overall</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div className="text-center p-3 bg-[#120808]/5 rounded-xl">
                    <div className="text-xl font-bold text-[#8B0000]">{currentEvaluation.connectionRating}</div>
                    <div className="text-xs text-[#A97142]/80">Connection</div>
                  </div>
                  <div className="text-center p-3 bg-[#120808]/5 rounded-xl">
                    <div className="text-xl font-bold text-[#DC143C]">{currentEvaluation.conversationRating}</div>
                    <div className="text-xs text-[#A97142]/80">Conversation</div>
                  </div>
                  <div className="text-center p-3 bg-[#120808]/5 rounded-xl">
                    <div className="text-xl font-bold text-[#DC143C]">{currentEvaluation.chemistryRating}</div>
                    <div className="text-xs text-[#A97142]/80">Chemistry</div>
                  </div>
                </div>

                {currentEvaluation.saphiraAnalysis && (
                  <div className="p-4 bg-[#8B0000]/10 rounded-xl border border-[#8B0000]/30 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="h-5 w-5 text-[#8B0000]" />
                      <span className="font-medium text-[#8B0000]">Saphira's Analysis</span>
                    </div>
                    <p className="text-white/80 text-sm italic-whisper">{currentEvaluation.saphiraAnalysis}</p>
                  </div>
                )}

                {currentEvaluation.saphiraAdvice && (
                  <div className="p-4 bg-[#8B0000]/10 rounded-xl border border-[#8B0000]/30">
                    <div className="flex items-center gap-2 mb-2">
                      <Target className="h-5 w-5 text-[#DC143C]" />
                      <span className="font-medium text-[#DC143C]">Advice for Next Time</span>
                    </div>
                    <p className="text-white/80 text-sm">{currentEvaluation.saphiraAdvice}</p>
                  </div>
                )}
              </div>

              <div className="luxury-card p-4">
                <div className="flex items-center gap-2 mb-4">
                  <MessageCircle className="h-5 w-5 text-[#8B0000]" />
                  <h4 className="font-display font-semibold text-white">Chat with Saphira</h4>
                </div>

                <div className="min-h-[200px] max-h-[300px] overflow-y-auto mb-4 space-y-3">
                  {!currentEvaluation.messages?.length ? (
                    <div className="text-center py-8 text-[#A97142]/80 italic-whisper">
                      <p>Start a conversation with Saphira about your date...</p>
                    </div>
                  ) : (
                    currentEvaluation.messages.map((msg) => (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-3 rounded-xl ${
                          msg.role === "user"
                            ? "bg-[#8B0000]/10 border border-[#8B0000]/30 ml-8"
                            : "bg-[#120808]/5 border border-white/10 mr-8"
                        }`}
                      >
                        <div className="text-xs text-[#A97142]/80 mb-1">
                          {msg.role === "user" ? "You" : "Saphira"}
                        </div>
                        <p className="text-white text-sm">{msg.content}</p>
                      </motion.div>
                    ))
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="flex gap-2">
                  <Textarea
                    data-testid="input-chat"
                    placeholder="Ask Saphira about your date..."
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    className="flex-1 bg-[#120808]/5 border-white/10 min-h-[60px]"
                  />
                  <Button
                    data-testid="button-send-chat"
                    onClick={() => sendChatMutation.mutate({
                      evaluationId: selectedEvaluation,
                      content: chatMessage
                    })}
                    disabled={!chatMessage || sendChatMutation.isPending}
                    className="bg-[#8B0000] hover:bg-[#4A0404] self-end"
                  >
                    {sendChatMutation.isPending ? (
                      <Sparkles className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="luxury-card p-8 text-center">
              <Sparkles className="h-8 w-8 mx-auto mb-4 text-[#8B0000] animate-spin" />
              <p className="text-[#A97142]/80">Loading evaluation...</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
