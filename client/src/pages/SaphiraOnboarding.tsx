import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Sparkles, Send, Mic, ArrowRight, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

interface Message {
  id: number;
  role: "saphira" | "user";
  content: string;
  options?: string[];
}

const onboardingFlow = [
  {
    id: 1,
    message: "Hey there, beautiful soul. I'm Saphira, and I'll be your guide on this journey to magnetic connection. Before we begin... what should I call you?",
    field: "displayName",
    type: "text",
  },
  {
    id: 2,
    message: "{{name}}, I love that. Now tell me... what's been your biggest challenge when it comes to meeting new people or dating?",
    field: "challenge",
    type: "options",
    options: [
      "I freeze up and don't know what to say",
      "I'm too nervous to even start conversations",
      "I struggle to keep conversations interesting",
      "I have trouble showing my true self",
      "I get friend-zoned a lot",
    ],
  },
  {
    id: 3,
    message: "I understand that feeling deeply. So many people experience exactly what you're describing. What would feel like a win for you?",
    field: "goal",
    type: "options",
    options: [
      "Feel confident starting conversations",
      "Go on more dates",
      "Find a meaningful connection",
      "Stop feeling so anxious around people I like",
      "Learn to be more playful and flirty",
    ],
  },
  {
    id: 4,
    message: "Beautiful. And where are you in your dating journey right now?",
    field: "status",
    type: "options",
    options: [
      "Single and ready to mingle",
      "Dating around, nothing serious",
      "Recently out of a relationship",
      "Haven't dated in a while",
      "Just exploring what's out there",
    ],
  },
  {
    id: 5,
    message: "One more thing... how do you prefer to connect with people?",
    field: "connectionStyle",
    type: "options",
    options: [
      "Deep, meaningful conversations",
      "Playful banter and humor",
      "Shared activities and adventures",
      "Intellectual discussions",
      "A mix of everything",
    ],
  },
];

export default function SaphiraOnboarding() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [currentStep, setCurrentStep] = useState(0);
  const [userInput, setUserInput] = useState("");
  const [profileData, setProfileData] = useState<Record<string, string>>({});
  const [isTyping, setIsTyping] = useState(false);
  const [showContinue, setShowContinue] = useState(false);

  const saveProfileMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const res = await apiRequest("POST", "/api/onboarding/complete", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setLocation("/journey/personality");
    },
  });

  useEffect(() => {
    if (currentStep === 0 && messages.length === 0) {
      addSaphiraMessage(onboardingFlow[0].message);
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const addSaphiraMessage = (content: string, options?: string[]) => {
    setIsTyping(true);
    
    setTimeout(() => {
      const processedContent = content.replace("{{name}}", profileData.displayName || "");
      setMessages(prev => [...prev, {
        id: Date.now(),
        role: "saphira",
        content: processedContent,
        options,
      }]);
      setIsTyping(false);
    }, 1000 + Math.random() * 500);
  };

  const handleUserResponse = (response: string) => {
    const currentFlow = onboardingFlow[currentStep];
    
    setMessages(prev => [...prev, {
      id: Date.now(),
      role: "user",
      content: response,
    }]);

    const newProfileData = {
      ...profileData,
      [currentFlow.field]: response,
    };
    setProfileData(newProfileData);

    setUserInput("");

    if (currentStep < onboardingFlow.length - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);
      
      setTimeout(() => {
        const nextFlow = onboardingFlow[nextStep];
        addSaphiraMessage(nextFlow.message, nextFlow.options);
      }, 500);
    } else {
      const userName = newProfileData.displayName || response;
      setTimeout(() => {
        addSaphiraMessage(`Perfect, ${userName}. I have everything I need to start your journey. You're going to discover things about yourself you never knew... and become the magnetic presence you were always meant to be.`);
        setShowContinue(true);
      }, 500);
    }
  };

  const handleContinue = () => {
    const dataToSave = {
      displayName: profileData.displayName,
      challenge: profileData.challenge,
      goal: profileData.goal,
      status: profileData.status,
      connectionStyle: profileData.connectionStyle,
    };
    saveProfileMutation.mutate(dataToSave);
  };

  const currentFlow = onboardingFlow[currentStep];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0A0A0F] via-[#1A1A2F] to-[#0A0A0F] flex flex-col">
      <div className="flex-1 flex flex-col max-w-2xl mx-auto w-full">
        <div className="p-4 text-center border-b border-[#CD7F32]/10/30">
          <div className="flex items-center justify-center gap-2">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg font-display font-bold text-white">Saphira</span>
          </div>
          <p className="text-xs text-[#A97142]/60 mt-1">Your guide to magnetic connection</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <motion.div
                key={message.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] p-4 rounded-2xl ${
                    message.role === "user"
                      ? "bg-[#8B0000] text-white rounded-br-md"
                      : "bg-[#120808]/80 text-white rounded-bl-md border border-[#CD7F32]/15/50"
                  }`}
                >
                  {message.role === "saphira" && (
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                        <Sparkles className="h-3 w-3 text-white" />
                      </div>
                      <span className="text-xs font-medium text-[#8B0000]">Saphira</span>
                    </div>
                  )}
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
                  
                  {message.options && message.role === "saphira" && (
                    <div className="mt-4 space-y-2">
                      {message.options.map((option, idx) => (
                        <motion.button
                          key={idx}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          onClick={() => handleUserResponse(option)}
                          className="w-full text-left p-3 rounded-xl bg-[#1a0b0c]/50 hover:bg-[#8B0000]/20 border border-[#CD7F32]/20/50 hover:border-[#8B0000]/50 transition-all text-sm"
                          data-testid={`option-${idx}`}
                        >
                          {option}
                        </motion.button>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {isTyping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center gap-2 text-[#A97142]/80"
            >
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="flex gap-1">
                <span className="w-2 h-2 bg-[#0A0505]0 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-2 h-2 bg-[#0A0505]0 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-2 h-2 bg-[#0A0505]0 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {showContinue ? (
          <div className="p-4 border-t border-[#CD7F32]/10/50">
            <Button
              onClick={handleContinue}
              disabled={saveProfileMutation.isPending}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90 py-6 text-lg"
              data-testid="button-continue"
            >
              {saveProfileMutation.isPending ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  <Heart className="h-5 w-5 mr-2" />
                  Begin My Journey
                </>
              )}
            </Button>
          </div>
        ) : currentFlow?.type === "text" && !isTyping && messages.length > 0 ? (
          <div className="p-4 border-t border-[#CD7F32]/10/50 bg-[#0A0A0F]/80 backdrop-blur-sm">
            <div className="flex gap-2">
              <Textarea
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Type your response..."
                className="flex-1 bg-[#120808]/50 border-[#CD7F32]/15 text-white placeholder:text-[#A97142]/60 min-h-[50px] max-h-[100px] resize-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey && userInput.trim()) {
                    e.preventDefault();
                    handleUserResponse(userInput.trim());
                  }
                }}
                data-testid="input-response"
              />
              <Button
                onClick={() => userInput.trim() && handleUserResponse(userInput.trim())}
                disabled={!userInput.trim()}
                className="bg-[#8B0000] hover:bg-[#8B0000]/90 self-end"
                data-testid="button-send"
              >
                <Send className="h-5 w-5" />
              </Button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}
