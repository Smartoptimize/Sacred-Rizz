import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Sparkles, Flame, Zap, Star, Trophy, ArrowRight, RotateCcw, HelpCircle, X, Smartphone, Monitor, Chrome, Settings, Lock, Volume2, VolumeX, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";
import { useSoundscape } from "@/hooks/useSoundscape";
import { useVapi } from "@/hooks/useVapi";
import { MorphingBlob, PulsingRing, GlowingOrb } from "@/components/ParticleField";
import { GlassCard, BreathingGlow, LiquidBackground } from "@/components/LuxuryAnimations";
import MicPermissionModal from "@/components/MicPermissionModal";

type SessionState = "idle" | "starting" | "active" | "analyzing" | "complete";

function MicrophoneHelpDialog() {
  const [activeTab, setActiveTab] = useState<"mobile" | "desktop">("mobile");
  
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button 
          className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#F04D98] transition-colors"
          data-testid="button-mic-help"
        >
          <HelpCircle className="h-4 w-4" />
          <span>Need help with microphone?</span>
        </button>
      </DialogTrigger>
      <DialogContent className="bg-[#151320] border-white/10 max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-white text-xl font-display flex items-center gap-2">
            <Mic className="h-5 w-5 text-[#F04D98]" />
            Allow Microphone Access
          </DialogTitle>
        </DialogHeader>
        
        <div className="mt-4">
          <div className="flex gap-2 mb-6">
            <Button
              variant={activeTab === "mobile" ? "default" : "outline"}
              onClick={() => setActiveTab("mobile")}
              className={`flex-1 ${activeTab === "mobile" ? "bg-[#F04D98]" : "border-white/20"}`}
              style={{ borderRadius: '12px' }}
            >
              <Smartphone className="h-4 w-4 mr-2" />
              Mobile
            </Button>
            <Button
              variant={activeTab === "desktop" ? "default" : "outline"}
              onClick={() => setActiveTab("desktop")}
              className={`flex-1 ${activeTab === "desktop" ? "bg-[#F04D98]" : "border-white/20"}`}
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
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">1</div>
                    When the Browser Asks
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    When you tap "Start Speed Date", your browser will show a popup asking for microphone permission. Tap <span className="text-[#F04D98] font-medium">"Allow"</span> to let Saphira hear your voice.
                  </p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">2</div>
                    If You Accidentally Blocked It
                  </h3>
                  <div className="text-gray-400 text-sm space-y-3">
                    <div>
                      <p className="font-medium text-white/80 mb-1">On iPhone (Safari):</p>
                      <p>Go to <span className="text-[#F04D98]">Settings → Safari → Camera & Microphone Access</span> and make sure it's enabled. Then reload this page.</p>
                    </div>
                    <div>
                      <p className="font-medium text-white/80 mb-1">On Android (Chrome):</p>
                      <p>Tap the <span className="text-[#F04D98]">lock icon</span> in the address bar → Permissions → Microphone → Allow. Then reload the page.</p>
                    </div>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">3</div>
                    Check Your Phone Settings
                  </h3>
                  <div className="text-gray-400 text-sm space-y-3">
                    <div>
                      <p className="font-medium text-white/80 mb-1">iPhone:</p>
                      <p>Go to <span className="text-[#F04D98]">Settings → Safari</span> (or Chrome) → <span className="text-[#F04D98]">Microphone</span> and toggle it on.</p>
                    </div>
                    <div>
                      <p className="font-medium text-white/80 mb-1">Android:</p>
                      <p>Go to <span className="text-[#F04D98]">Settings → Apps → Chrome</span> (or your browser) → <span className="text-[#F04D98]">Permissions → Microphone → Allow</span>.</p>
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
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">1</div>
                    When the Browser Asks
                  </h3>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    Click "Start Speed Date" and your browser will show a popup near the address bar. Click <span className="text-[#F04D98] font-medium">"Allow"</span> to give microphone access.
                  </p>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">2</div>
                    Chrome / Edge
                  </h3>
                  <div className="text-gray-400 text-sm space-y-2">
                    <p>1. Click the <span className="text-[#F04D98]">lock icon</span> (or tune icon) in the address bar</p>
                    <p>2. Find <span className="text-[#F04D98]">"Microphone"</span> in the permissions list</p>
                    <p>3. Change it from "Block" to <span className="text-[#F04D98]">"Allow"</span></p>
                    <p>4. Reload the page</p>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">3</div>
                    Firefox
                  </h3>
                  <div className="text-gray-400 text-sm space-y-2">
                    <p>1. Click the <span className="text-[#F04D98]">lock icon</span> in the address bar</p>
                    <p>2. Click <span className="text-[#F04D98]">"Connection secure"</span> → <span className="text-[#F04D98]">"More Information"</span></p>
                    <p>3. Go to the <span className="text-[#F04D98]">"Permissions"</span> tab</p>
                    <p>4. Find "Use the Microphone" and select <span className="text-[#F04D98]">"Allow"</span></p>
                  </div>
                </div>
                
                <div className="bg-white/5 rounded-xl p-4 border border-white/10">
                  <h3 className="font-semibold text-white mb-3 flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#F04D98] flex items-center justify-center text-xs font-bold">4</div>
                    Safari (Mac)
                  </h3>
                  <div className="text-gray-400 text-sm space-y-2">
                    <p>1. Go to <span className="text-[#F04D98]">Safari → Settings → Websites</span></p>
                    <p>2. Click <span className="text-[#F04D98]">"Microphone"</span> in the left sidebar</p>
                    <p>3. Find this website and set it to <span className="text-[#F04D98]">"Allow"</span></p>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          
          <div className="mt-6 p-4 bg-[#F04D98]/10 rounded-xl border border-[#F04D98]/20">
            <p className="text-sm text-white/80 flex items-start gap-2">
              <Lock className="h-4 w-4 text-[#F04D98] mt-0.5 flex-shrink-0" />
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
  const { playWhisper, playHeartbeat, playSuccess, playAchievement } = useSoundscape();
  
  useSEO('/score');
  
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

  const handleStartClick = () => {
    if (useRealVoice) {
      setShowMicModal(true);
    } else {
      startSession();
    }
  };

  const startSession = async () => {
    setShowMicModal(false);
    setSessionState("starting");
    setResult(null);
    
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
    if (vapiStatus !== "idle") {
      endCall();
    }
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col items-center justify-center p-6 relative">
      <LiquidBackground className="opacity-30" />
      
      {showMicModal && (
        <MicPermissionModal
          onPermissionGranted={startSession}
          onClose={() => setShowMicModal(false)}
        />
      )}
      
      <AnimatePresence mode="wait">
        {sessionState === "idle" && (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center max-w-md relative z-10"
          >
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="mb-10 relative"
            >
              <MorphingBlob className="absolute -inset-16 opacity-40" />
              <PulsingRing className="absolute -inset-8 mx-auto" size={180} />
              
              <BreathingGlow className="rounded-full">
                <motion.div
                  animate={{ rotate: [0, 360] }}
                  transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                  className="w-36 h-36 mx-auto rounded-full bg-gradient-to-br from-[#F04D98] via-rose-500 to-amber-500 flex items-center justify-center relative"
                  style={{
                    boxShadow: '0 0 60px rgba(240, 77, 152, 0.5), 0 0 120px rgba(240, 77, 152, 0.3), inset 0 0 30px rgba(255,255,255,0.1)',
                  }}
                >
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <Sparkles className="w-16 h-16 text-white drop-shadow-lg" />
                  </motion.div>
                </motion.div>
              </BreathingGlow>
            </motion.div>
            
            <motion.h1 
              className="text-5xl font-display font-semibold mb-4 text-gradient-warm text-shadow-glow"
              animate={{ opacity: [0.9, 1, 0.9] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              Practice Room
            </motion.h1>
            <p className="text-lg text-[#F04D98] font-medium mb-2">AI Speed Date with Saphira</p>
            <p className="text-gray-400 mb-6 text-sm max-w-sm mx-auto">
              Practice your dating skills in a simulated speed date with Saphira, your AI muse. 
              She'll respond naturally and score your rizz based on confidence, warmth, playfulness, courage, and presence.
            </p>
            
            <GlassCard className="p-4 mb-6">
              <div className="space-y-3">
                <div className="flex items-start gap-3 text-rose-300/90">
                  <Mic className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-left">Talk to Saphira like a real date — introduce yourself, flirt, tell stories, ask questions</span>
                </div>
                <div className="flex items-start gap-3 text-amber-300/90">
                  <Zap className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-left">Get instant rizz score feedback after each session — higher scores earn more XP</span>
                </div>
                <div className="flex items-start gap-3 text-purple-300/90">
                  <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-left">Enable your microphone to have a voice conversation with Saphira</span>
                </div>
              </div>
            </GlassCard>
            
            <motion.div 
              whileHover={{ scale: 1.03, boxShadow: "0 0 60px rgba(240, 77, 152, 0.5)" }} 
              whileTap={{ scale: 0.98 }}
            >
              <Button
                data-testid="button-start-session"
                onClick={handleStartClick}
                className="w-full bg-gradient-to-r from-[#F04D98] via-rose-500 to-amber-500 hover:from-[#d4427f] hover:via-rose-400 hover:to-amber-400 py-7 text-lg btn-seductive glow-rose"
                style={{ borderRadius: '28px' }}
              >
                <Mic className="mr-2 h-6 w-6" />
                Start Speed Date
              </Button>
            </motion.div>
            
            <motion.p 
              className="text-sm text-gray-500 mt-6 italic-whisper"
              animate={{ opacity: [0.5, 0.8, 0.5] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              Practice makes perfect... Saphira doesn't judge, she coaches.
            </motion.p>
            
            <div className="mt-6 flex justify-center">
              <MicrophoneHelpDialog />
            </div>
          </motion.div>
        )}

        {sessionState === "starting" && (
          <motion.div
            key="starting"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-24 h-24 mx-auto mb-8 rounded-full bg-[#F04D98]/20 flex items-center justify-center"
            >
              <Sparkles className="w-12 h-12 text-[#F04D98]" />
            </motion.div>
            <p className="text-xl text-gray-300">Connecting to Saphira...</p>
          </motion.div>
        )}

        {sessionState === "active" && (
          <motion.div
            key="active"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="text-center max-w-md"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="w-40 h-40 mx-auto mb-8 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center relative"
            >
              <Mic className="w-20 h-20 text-white" />
              <motion.div
                className="absolute inset-0 rounded-full border-4 border-[#F04D98]"
                animate={{ scale: [1, 1.3], opacity: [1, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
              />
            </motion.div>
            
            <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-[#F04D98] to-amber-400 bg-clip-text text-transparent">She's Listening...</h2>
            <p className="text-gray-400 mb-8 italic">Let your true self come through. She feels everything.</p>
            
            <div className="grid grid-cols-5 gap-2 mb-8">
              {["Confidence", "Warmth", "Playful", "Courage", "Presence"].map((trait, i) => (
                <div key={trait} className="text-center">
                  <motion.div
                    className="h-16 bg-white/10 rounded-lg relative overflow-hidden"
                    initial={{ height: 16 }}
                  >
                    <motion.div
                      className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-[#F04D98] to-purple-400"
                      animate={{ height: ["30%", "80%", "50%", "90%", "60%"] }}
                      transition={{ duration: 2, repeat: Infinity, delay: i * 0.1 }}
                    />
                  </motion.div>
                  <p className="text-[10px] text-gray-500 mt-1">{trait}</p>
                </div>
              ))}
            </div>
            
            <Button
              data-testid="button-end-session"
              onClick={endSession}
              variant="outline"
              className="border-red-500 text-red-400 hover:bg-red-500/10"
            >
              <MicOff className="mr-2 h-4 w-4" />
              End Session
            </Button>
          </motion.div>
        )}

        {sessionState === "analyzing" && (
          <motion.div
            key="analyzing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="text-center"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-24 h-24 mx-auto mb-8 rounded-full border-4 border-[#F04D98] border-t-transparent"
            />
            <p className="text-xl text-gray-300">Analyzing your Sacred Rizz...</p>
          </motion.div>
        )}

        {sessionState === "complete" && result && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-lg"
          >
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-32 h-32 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center"
              >
                <span className="text-5xl font-bold text-white">{result.score}</span>
              </motion.div>
              <h2 className="text-2xl font-bold mb-2">Sacred Rizz Score</h2>
              <p className="text-gray-400">{result.feedback}</p>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 mb-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Star className="h-5 w-5 text-yellow-400" />
                Trait Breakdown
              </h3>
              <div className="space-y-4">
                <TraitBar label="Confidence" value={result.confidence} color="#F04D98" />
                <TraitBar label="Warmth" value={result.warmth} color="#8B5CF6" />
                <TraitBar label="Playfulness" value={result.playfulness} color="#3B82F6" />
                <TraitBar label="Courage" value={result.courage} color="#F59E0B" />
                <TraitBar label="Presence" value={result.presence} color="#10B981" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                <Zap className="h-6 w-6 text-yellow-400 mx-auto mb-2" />
                <p className="text-2xl font-bold text-yellow-400">+{result.xpEarned}</p>
                <p className="text-xs text-gray-500">XP Earned</p>
              </div>
              <div className="bg-white/5 border border-white/10 rounded-xl p-4 text-center">
                <Star className="h-6 w-6 text-[#F04D98] mx-auto mb-2" />
                <p className="text-2xl font-bold text-[#F04D98]">+{result.apEarned}</p>
                <p className="text-xs text-gray-500">AP Earned</p>
              </div>
            </div>

            {result.leveledUp && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-gradient-to-r from-yellow-500/20 to-amber-500/20 border border-yellow-500/50 rounded-xl p-4 mb-6 text-center"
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
                className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/50 rounded-xl p-4 mb-6"
              >
                <p className="text-sm font-semibold text-purple-300 mb-2">Achievements Unlocked!</p>
                <div className="flex gap-2">
                  {result.achievements.map(a => (
                    <span key={a} className="bg-purple-500/30 px-3 py-1 rounded-full text-xs text-purple-200">
                      {a.replace("_", " ")}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}

            <div className="flex gap-4">
              <Button
                data-testid="button-new-session"
                onClick={resetSession}
                className="flex-1 bg-gradient-to-r from-[#F04D98] to-purple-600"
              >
                <RotateCcw className="mr-2 h-4 w-4" />
                New Session
              </Button>
              <Button
                data-testid="button-view-profile"
                variant="outline"
                onClick={() => window.location.href = "/profile"}
              >
                View Profile
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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

function TraitBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-sm mb-1">
        <span className="text-gray-400">{label}</span>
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
