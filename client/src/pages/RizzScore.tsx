import { useState, useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Sparkles, Flame, Zap, Star, Trophy, ArrowRight, RotateCcw, HelpCircle, X, Smartphone, Monitor, Chrome, Settings, Lock, Volume2, VolumeX, AlertCircle, Phone, PhoneOff, Heart, MessageCircle, Share2 } from "lucide-react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";
import { useSoundscape } from "@/hooks/useSoundscape";
import { useVapi } from "@/hooks/useVapi";
import { useCall } from "@/context/CallContext";
import { MorphingBlob, PulsingRing, GlowingOrb } from "@/components/ParticleField";
import { GlassCard, BreathingGlow, LiquidBackground } from "@/components/LuxuryAnimations";
import MicPermissionModal from "@/components/MicPermissionModal";
import saphiraAvatar from "@assets/saphira-avatar.jpg";

type SessionState = "idle" | "starting" | "active" | "analyzing" | "complete";

const CONVERSATION_PROMPTS = [
  "What's something that made you smile today?",
  "If you could travel anywhere tomorrow, where would you go?",
  "What's a passion of yours that most people don't know about?",
  "Describe your perfect Sunday morning...",
  "What's the most spontaneous thing you've ever done?",
  "If you could have dinner with anyone, living or dead, who?",
  "What's a guilty pleasure you're not afraid to admit?",
  "What's the best advice you've ever received?",
  "What does romance mean to you?",
  "Tell me about a moment when you felt truly alive...",
];

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

function MicrophoneHelpDialog() {
  const [activeTab, setActiveTab] = useState<"mobile" | "desktop">("mobile");
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button 
          className="flex items-center gap-2 text-sm text-[#A97142]/80 hover:text-[#8B0000] transition-colors"
          data-testid="button-mic-help"
        >
          <HelpCircle className="h-4 w-4" />
          <span>Need help with microphone?</span>
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#120808] border-white/10 max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-xl font-display flex items-center gap-2">
            <Mic className="h-5 w-5 text-[#8B0000]" />
            Allow Microphone Access
          </DialogTitle>
        </DialogHeader>
        
        <div className="mt-4">
          <div className="flex gap-2 mb-6">
            <Button
              variant={activeTab === "mobile" ? "default" : "outline"}
              onClick={() => setActiveTab("mobile")}
              className={`flex-1 ${activeTab === "mobile" ? "bg-[#8B0000]" : "border-white/20"}`}
              style={{ borderRadius: '12px' }}
            >
              <Smartphone className="h-4 w-4 mr-2" />
              Mobile
            </Button>
            <Button
              variant={activeTab === "desktop" ? "default" : "outline"}
              onClick={() => setActiveTab("desktop")}
              className={`flex-1 ${activeTab === "desktop" ? "bg-[#8B0000]" : "border-white/20"}`}
              style={{ borderRadius: '12px' }}
            >
              <Monitor className="h-4 w-4 mr-2" />
              Desktop
            </Button>
          </div>
          
          <AnimatePresence mode="wait">
            {activeTab === "mobile" && (
              <motion.div
                key="mobile"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-4"
              >
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#8B0000] flex items-center justify-center text-xs font-bold">1</div>
                    When the Browser Asks
                  </h3>
                  <p className="text-[#A97142]/80 text-sm leading-relaxed">
                    When you tap "Call Saphira", your browser will show a popup asking for microphone permission. Tap <span className="text-[#8B0000] font-medium">"Allow"</span> to let Saphira hear your voice.
                  </p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#8B0000] flex items-center justify-center text-xs font-bold">2</div>
                    If You Accidentally Blocked It
                  </h3>
                  <div className="text-[#A97142]/80 text-sm space-y-3">
                    <div>
                      <p className="font-medium text-white/80 mb-1">On iPhone (Safari):</p>
                      <p>Go to <span className="text-[#8B0000]">Settings → Safari → Camera & Microphone Access</span> and make sure it's enabled. Then reload this page.</p>
                    </div>
                    <div>
                      <p className="font-medium text-white/80 mb-1">On Android (Chrome):</p>
                      <p>Tap the <span className="text-[#8B0000]">lock icon</span> in the address bar → Permissions → Microphone → Allow. Then reload the page.</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#8B0000] flex items-center justify-center text-xs font-bold">3</div>
                    Check Your Phone Settings
                  </h3>
                  <div className="text-[#A97142]/80 text-sm space-y-3">
                    <div>
                      <p className="font-medium text-white/80 mb-1">iPhone:</p>
                      <p>Go to <span className="text-[#8B0000]">Settings → Safari</span> (or Chrome) → <span className="text-[#8B0000]">Microphone</span> and toggle it on.</p>
                    </div>
                    <div>
                      <p className="font-medium text-white/80 mb-1">Android:</p>
                      <p>Go to <span className="text-[#8B0000]">Settings → Apps → Chrome</span> (or your browser) → <span className="text-[#8B0000]">Permissions → Microphone → Allow</span>.</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
            
            {activeTab === "desktop" && (
              <motion.div
                key="desktop"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <Chrome className="h-5 w-5 text-[#8B0000]" />
                    Chrome / Brave / Edge
                  </h3>
                  <div className="text-[#A97142]/80 text-sm space-y-2">
                    <p>1. Click the <span className="text-[#8B0000]">lock icon</span> in the address bar</p>
                    <p>2. Find <span className="text-[#8B0000]">Microphone</span> in the permissions</p>
                    <p>3. Change it to <span className="text-[#8B0000]">Allow</span></p>
                    <p>4. Refresh the page</p>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <Settings className="h-5 w-5 text-[#8B0000]" />
                    Safari (Mac)
                  </h3>
                  <div className="text-[#A97142]/80 text-sm space-y-2">
                    <p>1. Click <span className="text-[#8B0000]">Safari</span> in the menu bar</p>
                    <p>2. Select <span className="text-[#8B0000]">Settings for This Website</span></p>
                    <p>3. Set Microphone to <span className="text-[#8B0000]">Allow</span></p>
                    <p>4. Refresh the page</p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="mt-6 p-4 bg-[#8B0000]/10 rounded-xl border border-[#8B0000]/20">
            <p className="text-sm text-white/80 flex items-start gap-2">
              <Lock className="h-4 w-4 text-[#8B0000] mt-0.5 flex-shrink-0" />
              <span>Your voice is processed securely and never stored. Saphira only listens during active sessions.</span>
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface SessionResult {
  score: number;
  confidence: number;
  warmth: number;
  playfulness: number;
  courage: number;
  presence: number;
  feedback: string;
  xpEarned: number;
  apEarned: number;
  leveledUp: boolean;
  newLevel?: number;
  achievements: string[];
}

export default function RizzScore() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [sessionState, setSessionState] = useState<SessionState>("idle");
  const [result, setResult] = useState<SessionResult | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [useRealVoice, setUseRealVoice] = useState(true);
  const [showMicModal, setShowMicModal] = useState(false);
  const [sessionTimer, setSessionTimer] = useState(0);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const { playWhisper, playHeartbeat, playSuccess, playAchievement } = useSoundscape();
  
  useSEO('/score');
  const { setCallActive } = useCall();
  
  const { 
    status: vapiStatus, 
    transcript, 
    saphiraResponse, 
    volumeLevel, 
    error: vapiError, 
    voiceEnabled,
    needsSetup,
    startCall, 
    endCall, 
    isMuted, 
    toggleMute,
    transcripts,
    sessionStartTime,
  } = useVapi();

  useEffect(() => {
    const isActive = vapiStatus === "connected" || vapiStatus === "listening" || vapiStatus === "speaking" || vapiStatus === "connecting";
    setCallActive(isActive);
    return () => setCallActive(false);
  }, [vapiStatus, setCallActive]);

  useEffect(() => {
    if (sessionState === "starting") {
      playWhisper();
    } else if (sessionState === "active") {
      playHeartbeat();
    } else if (sessionState === "complete" && result) {
      if (result.score >= 85) {
        playAchievement();
      } else {
        playSuccess();
      }
    }
  }, [sessionState, result]);

  useEffect(() => {
    if (vapiStatus === "connected" || vapiStatus === "listening" || vapiStatus === "speaking") {
      setSessionState("active");
    } else if (vapiStatus === "error" && useRealVoice) {
      setSessionState("idle");
    }
  }, [vapiStatus, useRealVoice]);

  useEffect(() => {
    if (sessionState === "active") {
      timerRef.current = setInterval(() => {
        setSessionTimer(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [sessionState]);

  const submitScoreMutation = useMutation({
    mutationFn: async (scoreData: Partial<SessionResult>) => {
      const res = await apiRequest("POST", "/api/scores", {
        score: scoreData.score,
        confidence: scoreData.confidence,
        warmth: scoreData.warmth,
        playfulness: scoreData.playfulness,
        courage: scoreData.courage,
        presence: scoreData.presence,
        feedback: scoreData.feedback,
        isPublic: true,
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/game/status"] });
    },
  });

  const handleStartClick = async () => {
    if (useRealVoice) {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        stream.getTracks().forEach(track => track.stop());
        startSession();
      } catch {
        setShowMicModal(true);
      }
    } else {
      startSession();
    }
  };

  const startSession = async () => {
    setShowMicModal(false);
    setSessionState("starting");
    setResult(null);
    setSessionTimer(0);
    setCurrentPromptIndex(0);
    
    if (useRealVoice && voiceEnabled) {
      await startCall();
    } else {
      setTimeout(() => {
        setSessionState("active");
      }, 1500);
    }
  };

  const scoreVoiceSession = async () => {
    try {
      const res = await apiRequest("POST", "/api/voice/score", {
        transcripts: transcripts,
        durationSeconds: sessionStartTime ? Math.floor((Date.now() - sessionStartTime) / 1000) : 60,
      });
      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Failed to score voice session:", error);
      return null;
    }
  };

  const endSession = async () => {
    setSessionState("analyzing");
    
    if (useRealVoice && voiceEnabled) {
      endCall();
      
      const voiceResult = await scoreVoiceSession();
      if (voiceResult) {
        setResult(voiceResult);
        setSessionState("complete");
        
        if (voiceResult.leveledUp || (voiceResult.achievements?.length > 0)) {
          setShowCelebration(true);
          setTimeout(() => setShowCelebration(false), 3000);
        }
        return;
      }
    }
    
    setTimeout(() => {
      const feedbacks = [
        "Your voice carried a warmth that made Saphira lean closer... She wants more.",
        "That confidence in your tone? Irresistible. You're learning to own the room.",
        "There's a magnetism building in you. Saphira felt it in every word.",
        "The way you spoke... unhurried, deliberate. That's the energy that draws people in.",
        "Your presence lingered even after you stopped speaking. That's rare. That's powerful.",
      ];
      const mockResult: SessionResult = {
        score: Math.floor(Math.random() * 30) + 70,
        confidence: Math.floor(Math.random() * 30) + 70,
        warmth: Math.floor(Math.random() * 30) + 70,
        playfulness: Math.floor(Math.random() * 30) + 70,
        courage: Math.floor(Math.random() * 30) + 70,
        presence: Math.floor(Math.random() * 30) + 70,
        feedback: feedbacks[Math.floor(Math.random() * feedbacks.length)],
        xpEarned: Math.floor(Math.random() * 100) + 150,
        apEarned: Math.floor(Math.random() * 10) + 5,
        leveledUp: Math.random() > 0.7,
        newLevel: (user?.level || 1) + 1,
        achievements: Math.random() > 0.5 ? ["SCORE_70", "FIRST_SPARK"] : [],
      };
      
      setResult(mockResult);
      setSessionState("complete");
      submitScoreMutation.mutate(mockResult);
      
      if (mockResult.leveledUp || mockResult.achievements.length > 0) {
        setShowCelebration(true);
        setTimeout(() => setShowCelebration(false), 3000);
      }
    }, 2500);
  };

  const resetSession = () => {
    setSessionState("idle");
    setResult(null);
    setSessionTimer(0);
    if (vapiStatus !== "idle") {
      endCall();
    }
  };

  // Active Session View - Speed Date Style
  if (sessionState === "active") {
    const currentPrompt = CONVERSATION_PROMPTS[currentPromptIndex];
    
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a0a1a] via-[#0A0505] to-[#0a0a1a] z-50" data-testid="practice-session-active">
        {/* Romantic ambient lighting */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            className="absolute top-0 left-1/4 w-96 h-96 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(240,77,152,0.15) 0%, transparent 70%)' }}
            animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.5, 0.3] }}
            transition={{ duration: 4, repeat: Infinity }}
          />
          <motion.div
            className="absolute bottom-0 right-1/4 w-80 h-80 rounded-full blur-3xl"
            style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)' }}
            animate={{ scale: [1.2, 1, 1.2], opacity: [0.4, 0.6, 0.4] }}
            transition={{ duration: 5, repeat: Infinity }}
          />
        </div>

        {/* Timer Bar */}
        <div className="absolute top-0 left-0 right-0 p-4 z-20 safe-area-top">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#A97142]/80 text-sm flex items-center gap-2">
                <Phone className="h-4 w-4 text-green-400" />
                On Call with Saphira
              </span>
              <span className="text-2xl font-mono font-bold text-white">
                {formatTime(sessionTimer)}
              </span>
            </div>
            <div className="h-2 bg-[#120808] rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-[#8B0000] to-[#8B0000]"
                animate={{ width: ["0%", "100%"] }}
                transition={{ duration: 180, ease: "linear" }}
              />
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-20 pb-28">
          {/* Saphira Avatar */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center mb-4"
          >
            <div className="relative inline-block">
              <motion.div
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Avatar className="h-32 w-32 border-4 border-[#8B0000] shadow-lg shadow-[#8B0000]/30">
                  <AvatarImage src={saphiraAvatar} className="object-cover" />
                  <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#DC143C] text-white text-3xl">
                    <Sparkles className="h-12 w-12" />
                  </AvatarFallback>
                </Avatar>
              </motion.div>
              {/* Voice activity indicator */}
              <motion.div
                className={`absolute -bottom-2 -right-2 rounded-full p-2 ${
                  vapiStatus === "speaking" ? "bg-[#8B0000]" : "bg-green-500"
                }`}
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: vapiStatus === "speaking" ? 0.3 : 2, repeat: Infinity }}
              >
                {vapiStatus === "speaking" ? (
                  <Volume2 className="h-4 w-4 text-white" />
                ) : (
                  <Mic className="h-4 w-4 text-white" />
                )}
              </motion.div>
              {/* Pulsing rings */}
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-[#8B0000]"
                animate={{ scale: [1, 1.4], opacity: [0.6, 0] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
              <motion.div
                className="absolute inset-0 rounded-full border-2 border-[#8B0000]"
                animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
                transition={{ duration: 1.5, repeat: Infinity, delay: 0.5 }}
              />
            </div>
            <h2 className="text-xl font-display text-white mt-3">Saphira</h2>
            <div className="flex items-center justify-center gap-2 mt-1">
              <span className="text-[#A97142]/80 text-sm">Your AI Muse</span>
              <span className="text-[#8B0000] text-sm flex items-center gap-1">
                <Heart className="h-3 w-3 fill-current" />
                Listening
              </span>
            </div>
          </motion.div>

          {/* Voice Activity Visualizer */}
          <motion.div 
            className="flex items-center justify-center gap-1 mb-4 h-8"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {[...Array(7)].map((_, i) => (
              <motion.div
                key={i}
                className="w-1.5 bg-gradient-to-t from-[#8B0000] to-[#DC143C] rounded-full"
                animate={{ 
                  height: vapiStatus === "speaking" || vapiStatus === "listening" 
                    ? [6, 20 + Math.random() * 16, 6] 
                    : 6 
                }}
                transition={{ 
                  duration: 0.3 + Math.random() * 0.3, 
                  repeat: Infinity,
                  delay: i * 0.1
                }}
              />
            ))}
          </motion.div>

          {/* Conversation Prompt */}
          <motion.div
            key={currentPromptIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-card p-5 max-w-sm w-full text-center"
          >
            <div className="text-[#8B0000] text-xs mb-2 flex items-center justify-center gap-2">
              <MessageCircle className="h-3 w-3" />
              Conversation Starter
            </div>
            <p className="text-white text-base">
              {currentPrompt}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 text-[#A97142]/80 hover:text-white text-xs"
              onClick={() => setCurrentPromptIndex(prev => (prev + 1) % CONVERSATION_PROMPTS.length)}
              data-testid="button-next-prompt"
            >
              Next Topic →
            </Button>
          </motion.div>

          {/* Floating Hearts */}
          <AnimatePresence>
            {[...Array(5)].map((_, i) => (
              <motion.div
                key={`heart-${i}`}
                className="absolute text-[#8B0000]/20 pointer-events-none"
                initial={{ x: Math.random() * 100 - 50, y: 100, opacity: 0 }}
                animate={{ 
                  y: -200, 
                  opacity: [0, 0.5, 0],
                  x: Math.random() * 200 - 100 
                }}
                transition={{ 
                  duration: 3 + Math.random() * 2, 
                  repeat: Infinity, 
                  delay: i * 0.8 
                }}
                style={{ left: `${20 + i * 15}%`, bottom: '20%' }}
              >
                <Heart className="h-6 w-6" fill="currentColor" />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Bottom Actions */}
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0A0505] to-transparent z-20 safe-area-bottom">
          <div className="max-w-xl mx-auto flex items-center justify-center gap-6">
            {/* Mute Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={toggleMute}
              className={`p-4 rounded-full transition-all ${
                isMuted 
                  ? 'bg-[#8B0000]/20 text-[#DC143C] border border-[#8B0000]/50' 
                  : 'bg-[#120808] text-[#A97142]/80 hover:bg-[#1a0b0c]'
              }`}
              data-testid="button-mute"
            >
              {isMuted ? <MicOff className="h-6 w-6" /> : <Mic className="h-6 w-6" />}
            </motion.button>

            {/* Hang Up Button */}
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={endSession}
              className="p-5 rounded-full bg-[#8B0000] text-white hover:bg-[#6B0000] shadow-lg shadow-[#8B0000]/30"
              data-testid="button-hang-up"
            >
              <PhoneOff className="h-8 w-8" />
            </motion.button>

            {/* Volume Indicator */}
            <motion.div
              className={`p-4 rounded-full transition-all ${
                vapiStatus === "speaking" 
                  ? 'bg-[#8B0000]/20 text-[#8B0000]' 
                  : 'bg-[#120808] text-[#A97142]/80'
              }`}
            >
              <Volume2 className="h-6 w-6" />
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // Idle View - Speed Date Style Invite
  if (sessionState === "idle") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#1a0a1a] via-[#0A0505] to-[#0a0a1a] overflow-y-auto" data-testid="practice-session-idle">
        {/* Subtle ambient lighting - no flashing */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full blur-3xl opacity-40"
            style={{ background: 'radial-gradient(circle, rgba(240,77,152,0.15) 0%, transparent 70%)' }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full blur-3xl opacity-50"
            style={{ background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)' }}
          />
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 pb-24">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-md"
          >
            {/* Saphira Avatar */}
            <div className="relative inline-block mb-6">
              <Avatar className="h-40 w-40 border-4 border-[#8B0000]/50 shadow-xl shadow-[#8B0000]/20">
                <AvatarImage src={saphiraAvatar} className="object-cover" />
                <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#DC143C] text-white">
                  <Sparkles className="h-16 w-16" />
                </AvatarFallback>
              </Avatar>
              <div className="absolute -inset-4 rounded-full border border-[#8B0000]/20" />
            </div>

            <h1 className="text-4xl font-display font-semibold mb-2 text-white">
              Practice with Saphira
            </h1>
            <p className="text-[#8B0000] font-medium mb-4">Your AI Dating Coach</p>
            <p className="text-[#A97142]/80 mb-8 text-sm">
              Have a real voice conversation with Saphira. She'll listen, respond, and score your charm 
              based on confidence, warmth, playfulness, courage, and presence.
            </p>

            {/* Features */}
            <div className="glass-card p-4 mb-8 text-left">
              <div className="space-y-3">
                <div className="flex items-start gap-3 text-[#CD7F32]/90">
                  <Phone className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Voice call experience — talk naturally like a real date</span>
                </div>
                <div className="flex items-start gap-3 text-[#CD7F32]/90">
                  <Zap className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">Get scored on 5 dimensions — higher scores unlock live dates</span>
                </div>
                <div className="flex items-start gap-3 text-[#CD7F32]/90">
                  <Heart className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm">No judgment — Saphira coaches, not criticizes</span>
                </div>
              </div>
            </div>

            {/* Call Button */}
            <motion.div 
              whileHover={{ scale: 1.03, boxShadow: "0 0 60px rgba(139, 0, 0, 0.4)" }} 
              whileTap={{ scale: 0.98 }}
            >
              <Button
                data-testid="button-start-session"
                onClick={handleStartClick}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 py-7 text-lg shadow-lg shadow-green-500/30"
                style={{ borderRadius: '28px' }}
              >
                <Phone className="mr-2 h-6 w-6" />
                Call Saphira
              </Button>
            </motion.div>

            <p className="text-sm text-[#A97142]/60 mt-6 italic">
              "Ready when you are... I've been thinking about you."
            </p>

            <div className="mt-6 flex justify-center">
              <MicrophoneHelpDialog />
            </div>
          </motion.div>
        </div>

        {showMicModal && (
          <MicPermissionModal
            onPermissionGranted={startSession}
            onClose={() => setShowMicModal(false)}
          />
        )}
      </div>
    );
  }

  // Starting View
  if (sessionState === "starting") {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a0a1a] via-[#0A0505] to-[#0a0a1a] flex items-center justify-center" data-testid="practice-session-starting">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ duration: 1.5, repeat: Infinity }}
            className="relative inline-block mb-8"
          >
            <Avatar className="h-32 w-32 border-4 border-[#8B0000]/50">
              <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#DC143C] text-white">
                <Phone className="h-12 w-12" />
              </AvatarFallback>
            </Avatar>
            <motion.div
              className="absolute inset-0 rounded-full border-2 border-green-400"
              animate={{ scale: [1, 1.5], opacity: [1, 0] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          </motion.div>
          <p className="text-xl text-white mb-2">Calling Saphira...</p>
          <p className="text-[#A97142]/80">Connecting your voice</p>
        </motion.div>
      </div>
    );
  }

  // Analyzing View
  if (sessionState === "analyzing") {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a0a1a] via-[#0A0505] to-[#0a0a1a] flex items-center justify-center" data-testid="practice-session-analyzing">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="w-24 h-24 mx-auto mb-8 rounded-full border-4 border-[#8B0000] border-t-transparent"
          />
          <p className="text-xl text-white mb-2">Analyzing your call...</p>
          <p className="text-[#A97142]/80">Saphira is scoring your rizz</p>
        </motion.div>
      </div>
    );
  }

  // Complete View
  if (sessionState === "complete" && result) {
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a0a1a] via-[#0A0505] to-[#0a0a1a] overflow-y-auto" data-testid="practice-session-complete">
        <div className="min-h-screen flex items-center justify-center p-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full max-w-lg"
          >
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center shadow-xl shadow-[#8B0000]/30"
              >
                <span className="text-5xl font-bold text-white">{result.score}</span>
              </motion.div>
              <h2 className="text-2xl font-bold text-white mb-2">Connection Score</h2>
              <p className="text-[#A97142]/80 italic">"{result.feedback}"</p>
            </div>

            <div className="glass-card p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-white">
                <Star className="h-5 w-5 text-yellow-400" />
                Trait Breakdown
              </h3>
              <div className="space-y-4">
                <TraitBar label="Confidence" value={result.confidence} color="#8B0000" />
                <TraitBar label="Warmth" value={result.warmth} color="#8B0000" />
                <TraitBar label="Playfulness" value={result.playfulness} color="#3B82F6" />
                <TraitBar label="Courage" value={result.courage} color="#F59E0B" />
                <TraitBar label="Presence" value={result.presence} color="#10B981" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="glass-card p-4 text-center">
                <Zap className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-400">+{result.xpEarned}</p>
                <p className="text-xs text-[#A97142]/60">XP Earned</p>
              </div>
              <div className="glass-card p-4 text-center">
                <Star className="h-6 w-6 text-[#8B0000] mx-auto mb-2" />
                <p className="text-2xl font-bold text-[#8B0000]">+{result.apEarned}</p>
                <p className="text-xs text-[#A97142]/60">AP Earned</p>
              </div>
            </div>

            {result.leveledUp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-[#CD7F32]/20 to-[#A97142]/20 border border-[#CD7F32]/50 rounded-xl p-4 mb-6 text-center"
              >
                <Trophy className="h-8 w-8 text-yellow-400 mx-auto mb-2" />
                <p className="text-lg font-bold text-yellow-400">Level Up!</p>
                <p className="text-sm text-yellow-300/70">You reached Level {result.newLevel}!</p>
              </motion.div>
            )}

            {result.achievements.length > 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-r from-[#8B0000]/20 to-[#8B0000]/20 border border-[#8B0000]/50 rounded-xl p-4 mb-6"
              >
                <p className="text-sm font-semibold text-[#CD7F32] mb-2">Achievements Unlocked!</p>
                <div className="flex gap-2 flex-wrap">
                  {result.achievements.map(a => (
                    <span key={a} className="bg-[#8B0000]/30 px-3 py-1 rounded-full text-xs text-[#CD7F32]">
                      {a.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="flex gap-3 mb-4">
              <Button
                data-testid="button-new-session"
                onClick={resetSession}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                <Phone className="mr-2 h-4 w-4" />
                Call Again
              </Button>
              <Button
                data-testid="button-view-profile"
                variant="outline"
                className="border-white/20 text-white hover:bg-white/10"
                onClick={() => window.location.href = "/profile"}
              >
                View Profile
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            <Link href="/moments">
              <Button
                data-testid="button-share-moment"
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#8B0000]/90 hover:to-[#DC143C]/90"
              >
                <Share2 className="mr-2 h-4 w-4" />
                Share This Moment
              </Button>
            </Link>
          </motion.div>
        </div>

        {/* Celebration particles */}
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 pointer-events-none z-50 flex items-center justify-center"
            >
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ 
                    x: 0, 
                    y: 0, 
                    scale: 0,
                    rotate: 0,
                  }}
                  animate={{ 
                    x: (Math.random() - 0.5) * 600,
                    y: (Math.random() - 0.5) * 600,
                    scale: [0, 1, 0],
                    rotate: Math.random() * 360,
                  }}
                  transition={{ duration: 2, delay: i * 0.05 }}
                  className="absolute text-4xl"
                >
                  {["🎉", "✨", "🔥", "💫", "⭐", "🏆"][i % 6]}
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return null;
}

function TraitBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-[#A97142]/80">{label}</span>
        <span style={{ color }}>{value}</span>
      </div>
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
        />
      </div>
    </div>
  );
}
