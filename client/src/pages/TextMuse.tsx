import { useState, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageCircle, Upload, Send, Sparkles, Copy, Check, 
  ArrowRight, TrendingUp, Heart, AlertCircle, Plus, X,
  Image as ImageIcon, ChevronRight, Target, Zap
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";

interface Message {
  id: number;
  sender: string;
  content: string;
  sentimentScore?: number;
  sentimentAnalysis?: any;
  suggestedReply?: string;
  replyReasoning?: string;
  conversationLadderStep?: number;
}

interface Conversation {
  id: number;
  contactName: string;
  conversationGoal: string;
  currentStatus: string;
  successfulDate: boolean;
  messages?: Message[];
}

const conversationLadderSteps = [
  { step: 1, name: "Ice Breaking", description: "Initial contact, building rapport" },
  { step: 2, name: "Building Interest", description: "Creating curiosity and attraction" },
  { step: 3, name: "Flirting", description: "Playful banter and chemistry building" },
  { step: 4, name: "Deep Connection", description: "Meaningful conversations, vulnerability" },
  { step: 5, name: "Date Planning", description: "Moving towards meeting in person" },
  { step: 6, name: "Date Confirmed", description: "Successfully secured a date!" },
];

export default function TextMuse() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [newContactName, setNewContactName] = useState("");
  
  useSEO('/premium/text-muse');
  const [newGoal, setNewGoal] = useState("");
  const [showNewConversation, setShowNewConversation] = useState(false);
  const [copiedReply, setCopiedReply] = useState<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const isPremium = user?.tier === "premium" || user?.tier === "yearly" || user?.tier === "monthly";

  const { data: conversations = [], isLoading } = useQuery<Conversation[]>({
    queryKey: ["/api/premium/text-conversations"],
    enabled: isAuthenticated, // Paywall disabled for testing
  });

  const { data: currentConversation } = useQuery<Conversation & { messages: Message[] }>({
    queryKey: ["/api/premium/text-conversations", selectedConversation],
    enabled: !!selectedConversation, // Paywall disabled for testing
  });

  const createConversationMutation = useMutation({
    mutationFn: async (data: { contactName: string; conversationGoal: string }) => {
      const res = await apiRequest("POST", "/api/premium/text-conversations", data);
      return res.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/text-conversations"] });
      setSelectedConversation(data.id);
      setShowNewConversation(false);
      setNewContactName("");
      setNewGoal("");
    },
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { conversationId: number; content: string; sender: string }) => {
      const res = await apiRequest("POST", "/api/premium/text-messages", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/premium/text-conversations", selectedConversation] });
      setNewMessage("");
    },
  });

  const handleCopyReply = (reply: string, messageId: number) => {
    navigator.clipboard.writeText(reply);
    setCopiedReply(messageId);
    setTimeout(() => setCopiedReply(null), 2000);
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <MessageCircle className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
        <p className="text-[#A97142]/80">Sign in to access the Text Message Muse</p>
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
          <MessageCircle className="h-16 w-16 mx-auto mb-4 text-[#8B0000]" />
          <h2 className="text-2xl font-display font-bold text-white mb-2">Premium Feature</h2>
          <p className="text-[#A97142]/80 mb-6 italic-whisper">
            The Text Message Muse is an exclusive feature for Amara Collective members.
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
        <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 80% 50%, rgba(139, 0, 0, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.8, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="relative z-10 h-full flex items-center p-6 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-2">Text Message Muse</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper max-w-lg">
              Upload your conversations. Saphira reads between the lines and crafts replies that climb the conversation ladder...
            </p>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="luxury-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display font-semibold text-white">Conversations</h3>
              <Button
                data-testid="button-new-conversation"
                size="sm"
                onClick={() => setShowNewConversation(true)}
                className="bg-[#8B0000] hover:bg-[#4A0404]"
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <AnimatePresence>
              {showNewConversation && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-4 bg-[#120808]/5 rounded-xl border border-white/10"
                >
                  <Input
                    data-testid="input-contact-name"
                    placeholder="Their name..."
                    value={newContactName}
                    onChange={(e) => setNewContactName(e.target.value)}
                    className="mb-2 bg-[#120808]/5 border-white/10"
                  />
                  <Input
                    data-testid="input-goal"
                    placeholder="Your goal (e.g., get a coffee date)"
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    className="mb-3 bg-[#120808]/5 border-white/10"
                  />
                  <div className="flex gap-2">
                    <Button
                      data-testid="button-cancel-new"
                      size="sm"
                      variant="outline"
                      onClick={() => setShowNewConversation(false)}
                      className="flex-1 border-white/20"
                    >
                      Cancel
                    </Button>
                    <Button
                      data-testid="button-create-conversation"
                      size="sm"
                      onClick={() => createConversationMutation.mutate({ contactName: newContactName, conversationGoal: newGoal })}
                      disabled={!newContactName || createConversationMutation.isPending}
                      className="flex-1 bg-[#8B0000]"
                    >
                      Create
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {isLoading ? (
              <div className="text-center py-8 text-[#A97142]/80">Loading...</div>
            ) : conversations.length === 0 ? (
              <div className="text-center py-8 text-[#A97142]/80 italic-whisper">
                <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-30" />
                <p>No conversations yet</p>
                <p className="text-sm">Start one above</p>
              </div>
            ) : (
              <div className="space-y-2">
                {conversations.map((conv) => (
                  <motion.div
                    key={conv.id}
                    whileHover={{ x: 4 }}
                    onClick={() => setSelectedConversation(conv.id)}
                    data-testid={`conversation-${conv.id}`}
                    className={`p-3 rounded-xl cursor-pointer transition-all ${
                      selectedConversation === conv.id
                        ? "bg-[#8B0000]/20 border border-[#8B0000]/50"
                        : "bg-[#120808]/5 border border-white/10 hover:bg-[#120808]/10"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-white">{conv.contactName}</span>
                      {conv.successfulDate && (
                        <Heart className="h-4 w-4 text-[#8B0000] fill-[#8B0000]" />
                      )}
                    </div>
                    <p className="text-xs text-[#A97142]/80 truncate">{conv.conversationGoal}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          {!selectedConversation ? (
            <div className="luxury-card p-8 text-center">
              <MessageCircle className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
              <h3 className="text-xl font-display text-white mb-2">Select a Conversation</h3>
              <p className="text-[#A97142]/80 italic-whisper">Choose a conversation from the left or start a new one</p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="luxury-card p-4">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex-1">
                    <h3 className="font-display font-semibold text-white text-lg">
                      {currentConversation?.contactName}
                    </h3>
                    <p className="text-sm text-[#A97142]/80">{currentConversation?.conversationGoal}</p>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <Target className="h-4 w-4 text-[#8B0000]" />
                    <span className="text-white">Ladder Step 1</span>
                  </div>
                </div>

                <div className="flex gap-1 mb-4 overflow-x-auto pb-2">
                  {conversationLadderSteps.map((step) => (
                    <div
                      key={step.step}
                      className={`flex-shrink-0 px-3 py-2 rounded-lg text-xs ${
                        step.step === 1
                          ? "bg-[#8B0000]/20 text-[#8B0000] border border-[#8B0000]/50"
                          : "bg-[#120808]/5 text-[#A97142]/80 border border-white/10"
                      }`}
                    >
                      {step.name}
                    </div>
                  ))}
                </div>
              </div>

              <div className="luxury-card p-4 min-h-[300px] max-h-[400px] overflow-y-auto">
                {!currentConversation?.messages?.length ? (
                  <div className="text-center py-12 text-[#A97142]/80 italic-whisper">
                    <MessageCircle className="h-12 w-12 mx-auto mb-2 opacity-30" />
                    <p>No messages yet</p>
                    <p className="text-sm">Add their message to get started</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentConversation.messages.map((message) => (
                      <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className={`p-4 rounded-xl ${
                          message.sender === "them"
                            ? "bg-[#120808]/5 border border-white/10 mr-8"
                            : "bg-[#8B0000]/10 border border-[#8B0000]/30 ml-8"
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-medium text-[#A97142]/80">
                            {message.sender === "them" ? currentConversation.contactName : "You"}
                          </span>
                          {message.sentimentScore && (
                            <span className={`text-xs px-2 py-0.5 rounded-full ${
                              message.sentimentScore > 70 ? "bg-green-500/20 text-green-400" :
                              message.sentimentScore > 40 ? "bg-[#CD7F32]/20 text-yellow-400" :
                              "bg-[#8B0000]/20 text-[#DC143C]"
                            }`}>
                              {message.sentimentScore}% positive
                            </span>
                          )}
                        </div>
                        <p className="text-white">{message.content}</p>

                        {message.sentimentAnalysis && (
                          <div className="mt-3 p-3 bg-[#120808]/5 rounded-lg">
                            <div className="flex items-center gap-2 mb-2">
                              <Sparkles className="h-4 w-4 text-[#8B0000]" />
                              <span className="text-xs font-medium text-[#8B0000]">Saphira's Insight</span>
                            </div>
                            <p className="text-sm text-[#A97142] italic-whisper">
                              {message.sentimentAnalysis.insight}
                            </p>
                          </div>
                        )}

                        {message.suggestedReply && (
                          <div className="mt-3 p-3 bg-[#8B0000]/10 rounded-lg border border-[#8B0000]/30">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <Zap className="h-4 w-4 text-#CD7F32" />
                                <span className="text-xs font-medium text-#CD7F32">Suggested Reply</span>
                              </div>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => handleCopyReply(message.suggestedReply!, message.id)}
                                className="h-7 px-2"
                              >
                                {copiedReply === message.id ? (
                                  <Check className="h-4 w-4 text-green-400" />
                                ) : (
                                  <Copy className="h-4 w-4 text-[#A97142]/80" />
                                )}
                              </Button>
                            </div>
                            <p className="text-white text-sm">{message.suggestedReply}</p>
                            {message.replyReasoning && (
                              <p className="text-xs text-[#A97142]/80 mt-2 italic-whisper">
                                {message.replyReasoning}
                              </p>
                            )}
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>

              <div className="luxury-card p-4">
                <div className="flex gap-2 mb-3">
                  <Button
                    data-testid="button-add-their-message"
                    size="sm"
                    variant="outline"
                    className="border-white/20 bg-[#120808]/5"
                  >
                    + Their Message
                  </Button>
                  <Button
                    data-testid="button-add-my-message"
                    size="sm"
                    variant="outline"
                    className="border-[#8B0000]/50 bg-[#8B0000]/10 text-[#8B0000]"
                  >
                    + My Message
                  </Button>
                  <Button
                    data-testid="button-upload-screenshot"
                    size="sm"
                    variant="outline"
                    className="border-white/20 bg-[#120808]/5"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="h-4 w-4 mr-1" />
                    Screenshot
                  </Button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                  />
                </div>
                
                <div className="flex gap-2">
                  <Textarea
                    data-testid="input-message"
                    placeholder="Paste or type the message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="flex-1 bg-[#120808]/5 border-white/10 min-h-[80px]"
                  />
                  <Button
                    data-testid="button-send-message"
                    onClick={() => sendMessageMutation.mutate({
                      conversationId: selectedConversation,
                      content: newMessage,
                      sender: "them"
                    })}
                    disabled={!newMessage || sendMessageMutation.isPending}
                    className="bg-[#8B0000] hover:bg-[#4A0404] self-end"
                  >
                    {sendMessageMutation.isPending ? (
                      <Sparkles className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
