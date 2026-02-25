import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageCircle, Send, Sparkles, Plus, X, Heart, 
  Crown, ArrowUp, Star, Flame, ChevronLeft, Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

interface CoachMessage {
  id: number;
  sessionId: number;
  role: "user" | "assistant";
  content: string;
  ladderRungAtMessage?: number;
  phaseAtMessage?: number;
  coachingInsights?: { insight: string };
  createdAt: string;
}

interface CoachSession {
  id: number;
  userId: string;
  title: string;
  partnerName?: string;
  partnerContext?: string;
  relationshipType?: string;
  currentLadderRung: number;
  currentPhase: number;
  isActive: boolean;
  createdAt: string;
  messages?: CoachMessage[];
}

const ladderRungs = [
  { rung: 1, name: "Discovery", icon: "🔍", description: "Initial contact, building rapport", color: "#60a5fa" },
  { rung: 2, name: "Play", icon: "✨", description: "Creating curiosity through playful banter", color: "#a78bfa" },
  { rung: 3, name: "Emotional Texture", icon: "💫", description: "Meaningful conversations, vulnerability", color: "#f472b6" },
  { rung: 4, name: "Polarity", icon: "🔥", description: "Building romantic tension and chemistry", color: "#fb923c" },
  { rung: 5, name: "Connection", icon: "❤️", description: "Moving towards meeting in person", color: "#ef4444" },
];

const relationshipPhases = [
  { phase: 1, name: "Opening", description: "Curiosity and resonance" },
  { phase: 2, name: "Spark", description: "Escalation leading to first date" },
  { phase: 3, name: "Chemistry", description: "First-date presence and connection" },
  { phase: 4, name: "Deepening", description: "Emotional anchors and sustainable desire" },
  { phase: 5, name: "Design", description: "Conscious relationship and long-term stability" },
];

export default function SaphiraCoach() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [showNewSession, setShowNewSession] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [partnerContext, setPartnerContext] = useState("");
  const [relationshipType, setRelationshipType] = useState("dating");
  
  const isPremium = user?.tier === "premium" || user?.tier === "yearly" || user?.tier === "monthly";

  const { data: sessions = [], isLoading: sessionsLoading } = useQuery<CoachSession[]>({
    queryKey: ["/api/premium/saphira-coach/sessions"],
    enabled: isAuthenticated,
  });

  const { data: currentSession, isLoading: sessionLoading } = useQuery<CoachSession & { messages: CoachMessage[] }>({
    queryKey: ["/api/premium/saphira-coach/sessions", selectedSession],
    enabled: !!selectedSession,
    refetchInterval: false,
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data: { title: string; partnerName?: string; partnerContext?: string; relationshipType?: string }) => {
      const res = await apiRequest("POST", "/api/premium/saphira-coach/sessions", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/saphira-coach/sessions"] });
      setSelectedSession(data.id);
      setShowNewSession(false);
      setNewSessionTitle("");
      setPartnerName("");
      setPartnerContext("");
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { sessionId: number; content: string }) => {
      const res = await apiRequest("POST", `/api/premium/saphira-coach/sessions/${data.sessionId}/messages`, { content: data.content });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/saphira-coach/sessions", selectedSession] });
      setNewMessage("");
    },
  });

  const deleteSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      await apiRequest("DELETE", `/api/premium/saphira-coach/sessions/${sessionId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/saphira-coach/sessions"] });
      setSelectedSession(null);
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentSession?.messages]);

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedSession) return;
    sendMessageMutation.mutate({ sessionId: selectedSession, content: newMessage.trim() });
  };

  const handleCreateSession = () => {
    createSessionMutation.mutate({
      title: newSessionTitle || `Chat with ${partnerName || "Saphira"}`,
      partnerName: partnerName || undefined,
      partnerContext: partnerContext || undefined,
      relationshipType,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <Sparkles className="h-16 w-16 mx-auto mb-4 text-[#8B0000]" />
        <h2 className="text-2xl font-display font-bold text-white mb-2">Saphira Coach</h2>
        <p className="text-[#A97142]/80 mb-4">Your personal AI dating and connection guide</p>
        <a href="/api/login" data-testid="link-login">
          <Button className="bg-[#8B0000]" data-testid="button-login">Sign In to Chat</Button>
        </a>
      </div>
    );
  }

  if (!isPremium) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="luxury-card p-8"
        >
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
            <Crown className="h-10 w-10 text-white" />
          </div>
          <h2 className="text-2xl font-display font-bold text-white mb-2">Premium Feature</h2>
          <p className="text-[#A97142]/80 mb-6">
            Saphira Coach is exclusively available to premium members. Get personalized AI dating coaching with attraction ladder tracking.
          </p>
          <Link href="/premium">
            <Button className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90" data-testid="button-upgrade">
              <Crown className="h-5 w-5 mr-2" />
              Upgrade to Premium
            </Button>
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[calc(100vh-80px)] bg-gradient-to-b from-[#0A0505] to-[#120808]">
      {!selectedSession ? (
        <div className="flex-1 overflow-y-auto p-4">
          <div className="max-w-2xl mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center mb-8"
            >
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
              <h1 className="text-3xl font-display font-bold text-white mb-2" data-testid="text-title">
                Saphira Coach
              </h1>
              <p className="text-[#A97142]/80">
                Your personal AI guide for dating, attraction, and meaningful connection
              </p>
            </motion.div>

            <Button 
              className="w-full mb-6 bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90"
              onClick={() => setShowNewSession(true)}
              data-testid="button-new-session"
            >
              <Plus className="h-5 w-5 mr-2" />
              Start New Conversation
            </Button>

            {sessionsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-[#8B0000] border-t-transparent rounded-full mx-auto" />
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 text-[#A97142]/60">
                <MessageCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No conversations yet. Start one to begin your journey!</p>
              </div>
            ) : (
              <div className="space-y-3">
                <h2 className="text-sm font-medium text-[#A97142]/80 uppercase tracking-wider mb-2">
                  Your Conversations
                </h2>
                {sessions.map((session) => (
                  <motion.div
                    key={session.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="luxury-card p-4 cursor-pointer"
                    onClick={() => setSelectedSession(session.id)}
                    data-testid={`card-session-${session.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-white">{session.title}</h3>
                        {session.partnerName && (
                          <p className="text-sm text-[#A97142]/80">About: {session.partnerName}</p>
                        )}
                        <div className="flex items-center gap-3 mt-2">
                          <span className="text-xs px-2 py-1 rounded-full bg-[#8B0000]/20 text-[#8B0000]">
                            {ladderRungs[session.currentLadderRung - 1]?.icon} {ladderRungs[session.currentLadderRung - 1]?.name}
                          </span>
                          <span className="text-xs text-[#A97142]/60">
                            Phase {session.currentPhase}: {relationshipPhases[session.currentPhase - 1]?.name}
                          </span>
                        </div>
                      </div>
                      <ChevronLeft className="h-5 w-5 text-[#A97142]/60 rotate-180" />
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between p-4 border-b border-[#CD7F32]/10/50">
            <button
              onClick={() => setSelectedSession(null)}
              className="flex items-center text-[#A97142]/80 hover:text-white transition-colors"
              data-testid="button-back"
            >
              <ChevronLeft className="h-5 w-5 mr-1" />
              Back
            </button>
            <div className="text-center flex-1">
              <h2 className="font-medium text-white" data-testid="text-session-title">
                {currentSession?.title || "Loading..."}
              </h2>
            </div>
            <button
              onClick={() => {
                if (confirm("Delete this conversation?")) {
                  deleteSessionMutation.mutate(selectedSession);
                }
              }}
              className="text-[#A97142]/60 hover:text-[#DC143C] transition-colors"
              data-testid="button-delete-session"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </div>

          <div className="p-4 bg-gradient-to-r from-[#8B0000]/10 to-[#DC143C]/10 border-b border-[#CD7F32]/10/30">
            <div className="max-w-2xl mx-auto">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-sm font-medium text-white">Attraction Ladder</span>
                <span className="text-xs text-[#A97142]/80">
                  Rung {currentSession?.currentLadderRung || 1}/5
                </span>
              </div>
              <div className="flex gap-1">
                {ladderRungs.map((rung, idx) => (
                  <div
                    key={rung.rung}
                    className={`flex-1 h-2 rounded-full transition-all ${
                      idx < (currentSession?.currentLadderRung || 1) 
                        ? "bg-gradient-to-r from-[#8B0000] to-[#4A0404]" 
                        : "bg-[#1a0b0c]"
                    }`}
                    title={rung.name}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-1">
                <span className="text-xs text-[#8B0000]">
                  {ladderRungs[(currentSession?.currentLadderRung || 1) - 1]?.icon} {ladderRungs[(currentSession?.currentLadderRung || 1) - 1]?.name}
                </span>
                <span className="text-xs text-[#A97142]/60">
                  Phase {currentSession?.currentPhase}: {relationshipPhases[(currentSession?.currentPhase || 1) - 1]?.name}
                </span>
              </div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {sessionLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin h-8 w-8 border-2 border-[#8B0000] border-t-transparent rounded-full" />
              </div>
            ) : (
              <>
                {currentSession?.messages?.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                    data-testid={`message-${message.id}`}
                  >
                    <div
                      className={`max-w-[85%] p-4 rounded-2xl ${
                        message.role === "user"
                          ? "bg-[#8B0000] text-white rounded-br-md"
                          : "bg-[#120808]/80 text-white rounded-bl-md border border-[#CD7F32]/15/50"
                      }`}
                    >
                      {message.role === "assistant" && (
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                            <Sparkles className="h-3 w-3 text-white" />
                          </div>
                          <span className="text-xs font-medium text-[#8B0000]">Saphira</span>
                        </div>
                      )}
                      <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                      {message.coachingInsights?.insight && (
                        <div className="mt-3 pt-2 border-t border-[#CD7F32]/20/30">
                          <p className="text-xs text-[#CD7F32] italic flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {message.coachingInsights.insight}
                          </p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
                <div ref={messagesEndRef} />
              </>
            )}
          </div>

          <div className="p-4 border-t border-[#CD7F32]/10/50 bg-[#0A0505]/80 backdrop-blur-sm">
            <div className="max-w-2xl mx-auto flex gap-2">
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Ask Saphira for guidance..."
                className="flex-1 bg-[#120808]/50 border-[#CD7F32]/15 text-white placeholder:text-[#A97142]/60 min-h-[50px] max-h-[120px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                data-testid="input-message"
              />
              <Button
                onClick={handleSendMessage}
                disabled={!newMessage.trim() || sendMessageMutation.isPending}
                className="bg-[#8B0000] hover:bg-[#8B0000]/90 self-end"
                data-testid="button-send"
              >
                {sendMessageMutation.isPending ? (
                  <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </Button>
            </div>
          </div>
        </>
      )}

      <AnimatePresence>
        {showNewSession && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 flex items-center justify-center p-4 z-50"
            onClick={() => setShowNewSession(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="luxury-card p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-display font-bold text-white">New Conversation</h3>
                <button onClick={() => setShowNewSession(false)} className="text-[#A97142]/80 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#A97142]/80 mb-2">Title (optional)</label>
                  <Input
                    value={newSessionTitle}
                    onChange={(e) => setNewSessionTitle(e.target.value)}
                    placeholder="My dating journey"
                    className="bg-[#120808]/50 border-[#CD7F32]/15 text-white"
                    data-testid="input-session-title"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#A97142]/80 mb-2">
                    Partner's Name (optional)
                  </label>
                  <Input
                    value={partnerName}
                    onChange={(e) => setPartnerName(e.target.value)}
                    placeholder="e.g., Sarah, Alex"
                    className="bg-[#120808]/50 border-[#CD7F32]/15 text-white"
                    data-testid="input-partner-name"
                  />
                  <p className="text-xs text-[#A97142]/60 mt-1">
                    If you're focusing on a specific person
                  </p>
                </div>

                <div>
                  <label className="block text-sm text-[#A97142]/80 mb-2">
                    Context (optional)
                  </label>
                  <Textarea
                    value={partnerContext}
                    onChange={(e) => setPartnerContext(e.target.value)}
                    placeholder="Met on a dating app, had 2 dates..."
                    className="bg-[#120808]/50 border-[#CD7F32]/15 text-white h-24"
                    data-testid="input-partner-context"
                  />
                </div>

                <div>
                  <label className="block text-sm text-[#A97142]/80 mb-2">Type</label>
                  <div className="flex gap-2">
                    {["dating", "relationship", "general"].map((type) => (
                      <button
                        key={type}
                        onClick={() => setRelationshipType(type)}
                        className={`flex-1 py-2 rounded-lg text-sm capitalize transition-all ${
                          relationshipType === type
                            ? "bg-[#8B0000] text-white"
                            : "bg-[#120808] text-[#A97142]/80 hover:bg-[#1a0b0c]"
                        }`}
                        data-testid={`button-type-${type}`}
                      >
                        {type}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  onClick={handleCreateSession}
                  disabled={createSessionMutation.isPending}
                  className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90"
                  data-testid="button-create-session"
                >
                  {createSessionMutation.isPending ? (
                    <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      Start Chatting with Saphira
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
