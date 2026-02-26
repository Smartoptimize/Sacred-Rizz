import { useState, useEffect, useCallback, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Heart, Users, Sparkles, Clock, Flame, MessageCircle,
  Play, User, Star, Zap, Timer, Coffee, Wine, 
  MapPin, Calendar, Crown, HeartHandshake, Video, Phone,
  VideoOff, Mic, MicOff, PhoneOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { User as UserType } from "@shared/schema";
import { useAgora } from "@/hooks/useAgora";

type SessionStatus = "waiting" | "matched" | "warmup" | "live" | "feedback" | "completed" | "cancelled";

interface SpeedDateSession {
  id: number;
  sessionCode: string;
  user1Id: string;
  user2Id: string | null;
  status: SessionStatus;
  sessionType: string;
  duration: number;
  extendedDuration: number;
  compatibilityScore: number | null;
  currentPromptId: number | null;
  startedAt: string | null;
  endedAt: string | null;
  user1Hearted: boolean;
  user2Hearted: boolean;
  mutualMatch: boolean;
  xpReward: number;
  apReward: number;
  createdAt: string;
  user1?: UserType;
  user2?: UserType;
  otherUser?: UserType;
}

interface SpeedDateStats {
  userId: string;
  totalSessions: number;
  totalConnections: number;
  totalHeartsSent: number;
  totalHeartsReceived: number;
  mutualMatchRate: number;
  averageSessionDuration: number;
  longestStreak: number;
  currentStreak: number;
  favoriteTimeSlot: string | null;
  preferredAgeRange: string | null;
  topInterests: string[] | null;
}

interface SpeedDateEvent {
  id: number;
  name: string;
  description: string | null;
  eventType: string;
  startTime: string;
  endTime: string;
  venueName: string | null;
  venueAddress: string | null;
  maxParticipants: number;
  currentParticipants: number;
  entryFee: number;
  status: string;
  theme: string | null;
  dresscode: string | null;
  hostId: string | null;
  host?: UserType;
}

interface ReadinessStatus {
  isReady: boolean;
  totalSessions: number;
  avgScore: number;
  minSessions: number;
  minAvgScore: number;
  sessionsNeeded: number;
  scoreNeeded: number;
  message: string;
}

export default function SpeedDates() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [isSearching, setIsSearching] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [dateTimer, setDateTimer] = useState<number>(180);
  const [currentPromptIndex, setCurrentPromptIndex] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [hearted, setHearted] = useState(false);
  const [activeSession, setActiveSession] = useState<SpeedDateSession | null>(null);
  
  // Video refs
  const localVideoRef = useRef<HTMLDivElement>(null);
  const remoteVideoRef = useRef<HTMLDivElement>(null);

  // Check readiness status for live dating
  const { data: readiness } = useQuery<ReadinessStatus>({
    queryKey: ["/api/speed-dates/readiness"],
    enabled: isAuthenticated,
  });

  // Track if we have an active session for polling
  const [hasActiveSession, setHasActiveSession] = useState(false);

  // Poll for active session using dedicated endpoint
  const { data: mySession, refetch: refetchSession } = useQuery<SpeedDateSession | null>({
    queryKey: ["/api/speed-dates/session/active"],
    enabled: isAuthenticated && readiness?.isReady,
    refetchInterval: isSearching || activeSession !== null || hasActiveSession ? 2000 : 5000,
  });

  // Update hasActiveSession when mySession changes
  useEffect(() => {
    if (mySession && ["waiting", "matched", "warmup", "live"].includes(mySession.status)) {
      setHasActiveSession(true);
    } else {
      setHasActiveSession(false);
    }
  }, [mySession?.status]);

  const { data: stats } = useQuery<SpeedDateStats>({
    queryKey: ["/api/speed-dates/stats"],
    enabled: isAuthenticated,
  });

  const { data: connections = [] } = useQuery<any[]>({
    queryKey: ["/api/speed-dates/connections"],
    enabled: isAuthenticated,
  });

  const { data: history = [] } = useQuery<SpeedDateSession[]>({
    queryKey: ["/api/speed-dates/history"],
    enabled: isAuthenticated,
  });

  const { data: upcomingEvents = [] } = useQuery<SpeedDateEvent[]>({
    queryKey: ["/api/speed-dates/events"],
    enabled: isAuthenticated,
  });

  const { data: prompts = [] } = useQuery<any[]>({
    queryKey: ["/api/speed-dates/prompts"],
    enabled: isAuthenticated,
  });

  const findMatchMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/speed-dates/queue/join", {
        sessionType: "live",
      });
    },
    onSuccess: (data: any) => {
      if (data.session) {
        setActiveSession(data.session);
      }
      setIsSearching(data.status === "waiting");
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/session/active"] });
    },
  });

  const cancelSearchMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/speed-dates/queue/leave");
    },
    onSuccess: () => {
      setIsSearching(false);
      setActiveSession(null);
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/session/active"] });
    },
  });

  const heartMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      return apiRequest("POST", `/api/speed-dates/session/${sessionId}/heart`, { hearted: true });
    },
    onSuccess: () => {
      setHearted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/history"] });
    },
  });

  const endSessionMutation = useMutation({
    mutationFn: async (sessionId: number) => {
      return apiRequest("POST", `/api/speed-dates/session/${sessionId}/end`);
    },
    onSuccess: (data: any) => {
      if (data) {
        setActiveSession(data);
      }
      setShowFeedback(true);
      agora.disconnect();
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/session/active"] });
    },
  });

  // Agora for video calls
  const channelName = mySession?.status === "live" ? mySession.sessionCode : null;
  const agora = useAgora(channelName);
  
  // Connect to video room when session goes live
  useEffect(() => {
    if (mySession?.status === "live" && mySession.sessionCode) {
      agora.connectToRoom();
    }
    return () => {
      if (mySession?.status !== "live") {
        agora.disconnect();
      }
    };
  }, [mySession?.status, mySession?.sessionCode]);
  
  // Attach local Agora video track to element
  useEffect(() => {
    if (localVideoRef.current && agora.localVideoTrack) {
      agora.localVideoTrack.play(localVideoRef.current);
    }
  }, [agora.localVideoTrack]);
  
  // Attach remote Agora video track to element
  const remoteVideoTrack = agora.remoteUsers.length > 0 ? agora.remoteUsers[0].videoTrack : null;
  useEffect(() => {
    if (remoteVideoRef.current && remoteVideoTrack) {
      remoteVideoTrack.play(remoteVideoRef.current);
    }
    return () => {
      remoteVideoTrack?.stop();
    };
  }, [remoteVideoTrack]);

  // Timer effect for active dates
  useEffect(() => {
    if (mySession?.status === "live" && dateTimer > 0) {
      const timer = setInterval(() => {
        setDateTimer(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            if (mySession) {
              endSessionMutation.mutate(mySession.id);
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [mySession?.status, dateTimer]);

  // Countdown effect for matched sessions
  useEffect(() => {
    if (mySession?.status === "matched") {
      setCountdown(5);
      const timer = setInterval(() => {
        setCountdown(prev => {
          if (prev === null || prev <= 1) {
            clearInterval(timer);
            return null;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(timer);
    }
  }, [mySession?.status]);

  // Reset timer when new session starts
  useEffect(() => {
    if (mySession?.status === "live") {
      setDateTimer((mySession.duration || 180) + (mySession.extendedDuration || 0));
      setHearted(false);
      setCurrentPromptIndex(0);
    }
  }, [mySession?.id, mySession?.status]);

  // Update searching state based on session
  useEffect(() => {
    if (mySession?.status === "waiting") {
      setIsSearching(true);
    } else {
      setIsSearching(false);
    }
  }, [mySession?.status]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20" data-testid="speed-dates-unauthenticated">
        <Heart className="h-16 w-16 mx-auto mb-4 text-[#F04D98]" />
        <h2 className="text-2xl font-display text-white mb-2">Live Speed Dates</h2>
        <p className="text-[#C7B7D8]/80 mb-4">Meet amazing people in 3-minute live conversations!</p>
        <p className="text-[#C7B7D8]/60 text-sm mb-6 max-w-md mx-auto">Practice your charm with real people. Get matched, chat, and if there's chemistry - send a heart to connect!</p>
        <a href="/api/login">
          <Button className="bg-[#F04D98] hover:bg-[#F04D98]/90" data-testid="button-signin">
            Sign In to Start Dating
          </Button>
        </a>
      </div>
    );
  }

  // Readiness Gate - Show if user hasn't unlocked live dating yet
  if (readiness && !readiness.isReady) {
    const sessionProgress = Math.min(100, (readiness.totalSessions / readiness.minSessions) * 100);
    const scoreProgress = readiness.avgScore > 0 ? Math.min(100, (readiness.avgScore / readiness.minAvgScore) * 100) : 0;
    
    return (
      <div className="max-w-2xl mx-auto p-6" data-testid="speed-dates-readiness-gate">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-8"
        >
          <div className="relative inline-block mb-6">
            <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#F04D98]/20 to-[#F04D98]/20 flex items-center justify-center border-2 border-[#F04D98]/30">
              <Heart className="h-12 w-12 text-[#F04D98]/50" />
            </div>
            <div className="absolute -bottom-1 -right-1 bg-[#C7B7D8]/20 rounded-full p-2 border border-[#C7B7D8]/30">
              <Clock className="h-5 w-5 text-#C6714E" />
            </div>
          </div>
          
          <h2 className="text-2xl font-display text-white mb-2">Build Your Presence First</h2>
          <p className="text-[#C7B7D8]/80 mb-6 max-w-md mx-auto">
            Before connecting with real people, practice with Saphira to develop your confidence and presence. 
            This protects both you and your future matches.
          </p>
          
          <div className="bg-[#1A0A12]/5 rounded-2xl p-6 mb-6 border border-white/10">
            <div className="space-y-6">
              {/* Sessions Progress */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#C7B7D8] flex items-center gap-2">
                    <Flame className="h-4 w-4 text-orange-400" />
                    Practice Sessions
                  </span>
                  <span className="text-white font-medium">
                    {readiness.totalSessions} / {readiness.minSessions}
                  </span>
                </div>
                <Progress value={sessionProgress} className="h-3" />
                {readiness.sessionsNeeded > 0 && (
                  <p className="text-sm text-[#C7B7D8]/60 mt-1">
                    {readiness.sessionsNeeded} more session{readiness.sessionsNeeded > 1 ? 's' : ''} needed
                  </p>
                )}
              </div>
              
              {/* Score Progress */}
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[#C7B7D8] flex items-center gap-2">
                    <Star className="h-4 w-4 text-yellow-400" />
                    Average Score
                  </span>
                  <span className="text-white font-medium">
                    {Math.round(readiness.avgScore)} / {readiness.minAvgScore}
                  </span>
                </div>
                <Progress value={scoreProgress} className="h-3" />
                {readiness.avgScore > 0 && readiness.avgScore < readiness.minAvgScore && (
                  <p className="text-sm text-[#C7B7D8]/60 mt-1">
                    Raise your score by {Math.round(readiness.minAvgScore - readiness.avgScore)} points
                  </p>
                )}
              </div>
            </div>
          </div>
          
          <div className="bg-gradient-to-r from-[#F04D98]/10 to-[#F04D98]/10 rounded-xl p-4 border border-[#F04D98]/20 mb-6">
            <p className="text-[#F04D98] text-sm font-medium mb-1">Why the gate?</p>
            <p className="text-[#C7B7D8]/80 text-sm">
              Users who practice first have 3x better connection rates and report feeling more confident 
              in live conversations. Your presence is growing — trust the process.
            </p>
          </div>
          
          <a href="/score">
            <Button className="bg-gradient-to-r from-[#F04D98] to-[#F04D98] hover:from-[#4A0404] hover:to-[#4A0404]" data-testid="button-practice-now">
              <Sparkles className="h-4 w-4 mr-2" />
              Practice with Saphira
            </Button>
          </a>
        </motion.div>
      </div>
    );
  }

  // Active Date Session View
  if (mySession?.status === "live") {
    const otherUser = mySession.user1Id === user?.id ? mySession.user2 : mySession.user1;
    const currentPrompt = prompts[currentPromptIndex];
    
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#1a0a1a] via-[#0D0208] to-[#0a0a1a] z-50" data-testid="speed-date-active">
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
        <div className="absolute top-0 left-0 right-0 p-4 z-20">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[#C7B7D8]/80 text-sm">Time Remaining</span>
              <span className={`text-2xl font-mono font-bold ${dateTimer <= 30 ? 'text-[#F04D98] animate-pulse' : 'text-white'}`}>
                {formatTime(dateTimer)}
              </span>
            </div>
            <Progress 
              value={(dateTimer / ((mySession.duration || 180) + (mySession.extendedDuration || 0))) * 100} 
              className="h-2 bg-[#1A0A12]"
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="flex flex-col items-center justify-center min-h-screen p-4 pt-24 pb-32">
          {/* Video Container */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="relative w-full max-w-2xl mb-8"
          >
            {/* Remote Video (Main) */}
            <div className="relative aspect-[4/3] bg-[#0D0208] rounded-2xl overflow-hidden border-2 border-[#F04D98]/30 shadow-xl shadow-[#F04D98]/20">
              {remoteVideoTrack ? (
                <div
                  ref={remoteVideoRef}
                  className="w-full h-full"
                  data-testid="video-remote"
                />
              ) : (
                <div className="flex flex-col items-center justify-center h-full">
                  <Avatar className="h-24 w-24 border-4 border-[#F04D98] shadow-lg shadow-[#F04D98]/30 mb-4">
                    <AvatarImage src={otherUser?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-[#F04D98] to-[#F04D98] text-white text-2xl">
                      {otherUser?.firstName?.[0] || otherUser?.username?.[0] || '?'}
                    </AvatarFallback>
                  </Avatar>
                  <p className="text-[#C7B7D8]/80 text-sm">
                    {agora.connectionState === "connecting" ? "Connecting video..." : "Waiting for video..."}
                  </p>
                </div>
              )}
              
              {/* Partner name overlay */}
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm rounded-lg px-3 py-2">
                <p className="text-white font-medium">{otherUser?.firstName || otherUser?.username || 'Your Date'}</p>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-[#C7B7D8]">Level {otherUser?.level || 1}</span>
                  {mySession.compatibilityScore && (
                    <span className="text-[#F04D98] flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      {mySession.compatibilityScore}% Match
                    </span>
                  )}
                </div>
              </div>
              
              {/* Connection status */}
              <div className="absolute top-4 right-4">
                <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${
                  agora.isConnected ? 'bg-green-500/20 text-green-400' : 'bg-[#C6714E]/20 text-yellow-400'
                }`}>
                  <div className={`w-2 h-2 rounded-full ${agora.isConnected ? 'bg-green-500' : 'bg-[#C6714E] animate-pulse'}`} />
                  <span className="text-xs font-medium">{agora.isConnected ? 'Connected' : 'Connecting...'}</span>
                </div>
              </div>
            </div>
            
            {/* Local Video (Picture-in-Picture) */}
            <div className="absolute bottom-4 right-4 w-32 h-24 bg-[#1A0A12] rounded-xl overflow-hidden border-2 border-[#C6714E]/20 shadow-lg">
              {agora.localVideoTrack ? (
                <div
                  ref={localVideoRef}
                  className="w-full h-full"
                  data-testid="video-local"
                />
              ) : (
                <div className="flex items-center justify-center h-full">
                  <User className="h-8 w-8 text-[#C7B7D8]/60" />
                </div>
              )}
              
              {/* Mute/Video status indicators */}
              <div className="absolute bottom-1 right-1 flex gap-1">
                {!agora.isAudioEnabled && (
                  <div className="bg-[#F04D98]/80 rounded-full p-1">
                    <MicOff className="h-3 w-3 text-white" />
                  </div>
                )}
                {!agora.isVideoEnabled && (
                  <div className="bg-[#F04D98]/80 rounded-full p-1">
                    <VideoOff className="h-3 w-3 text-white" />
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Conversation Prompt */}
          <motion.div
            key={currentPromptIndex}
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="glass-card p-6 max-w-xl w-full text-center mb-8"
          >
            <div className="text-[#F04D98] text-sm mb-2 flex items-center justify-center gap-2">
              <MessageCircle className="h-4 w-4" />
              Conversation Starter
            </div>
            <p className="text-white text-lg">
              {currentPrompt?.text || "What's something that made you smile today?"}
            </p>
            <Button
              variant="ghost"
              size="sm"
              className="mt-4 text-[#C7B7D8]/80 hover:text-white"
              onClick={() => setCurrentPromptIndex(prev => (prev + 1) % Math.max(prompts.length, 1))}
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
                className="absolute text-[#F04D98]/20"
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
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-[#0D0208] to-transparent z-20">
          <div className="max-w-xl mx-auto">
            {/* Video Controls */}
            <div className="flex items-center justify-center gap-3 mb-4">
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={agora.toggleAudio}
                className={`p-3 rounded-full transition-all ${
                  agora.isAudioEnabled 
                    ? 'bg-[#1A0A12] text-white hover:bg-[#3D0808]' 
                    : 'bg-[#F04D98] text-white'
                }`}
                data-testid="button-toggle-audio"
              >
                {agora.isAudioEnabled ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={agora.toggleVideo}
                className={`p-3 rounded-full transition-all ${
                  agora.isVideoEnabled 
                    ? 'bg-[#1A0A12] text-white hover:bg-[#3D0808]' 
                    : 'bg-[#F04D98] text-white'
                }`}
                data-testid="button-toggle-video"
              >
                {agora.isVideoEnabled ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
              </motion.button>
            </div>
            
            {/* Main Actions */}
            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                className="flex-1 border-[#F04D98]/50 text-[#F04D98] hover:bg-[#F04D98]/10 hover:border-[#F04D98]"
                onClick={() => {
                  agora.disconnect();
                  mySession && endSessionMutation.mutate(mySession.id);
                }}
                data-testid="button-end-date"
              >
                <PhoneOff className="h-4 w-4 mr-2" />
                End Call
              </Button>
              <motion.button
                whileTap={{ scale: 0.9 }}
                onClick={() => mySession && heartMutation.mutate(mySession.id)}
                disabled={hearted}
                className={`p-4 rounded-full transition-all ${
                  hearted 
                    ? 'bg-[#F04D98] text-white shadow-lg shadow-[#F04D98]/50' 
                    : 'bg-[#1A0A12] text-[#C7B7D8]/80 hover:bg-[#F04D98]/20 hover:text-[#F04D98]'
                }`}
                data-testid="button-heart"
              >
                <Heart className={`h-8 w-8 ${hearted ? 'fill-current' : ''}`} />
              </motion.button>
              <Button
                className="flex-1 bg-[#F04D98] hover:bg-[#4A0404]"
                data-testid="button-extend"
              >
                <Zap className="h-4 w-4 mr-2" />
                Extend +2 min
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Matched Countdown View
  if (mySession?.status === "matched" && countdown !== null) {
    const otherUser = mySession.user1Id === user?.id ? mySession.user2 : mySession.user1;
    
    return (
      <div className="fixed inset-0 bg-gradient-to-br from-[#0D0208] via-[#1A0A12] to-[#0D0208] flex items-center justify-center z-50" data-testid="speed-date-countdown">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            className="text-8xl font-bold text-[#F04D98] mb-8"
          >
            {countdown}
          </motion.div>
          <div className="flex items-center gap-4 justify-center mb-6">
            <Avatar className="h-16 w-16 border-2 border-[#F04D98]">
              <AvatarImage src={user?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-[#F04D98] text-white">
                {user?.firstName?.[0] || 'Y'}
              </AvatarFallback>
            </Avatar>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <HeartHandshake className="h-8 w-8 text-[#F04D98]" />
            </motion.div>
            <Avatar className="h-16 w-16 border-2 border-[#F04D98]">
              <AvatarImage src={otherUser?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-[#F04D98] text-white">
                {otherUser?.firstName?.[0] || '?'}
              </AvatarFallback>
            </Avatar>
          </div>
          <p className="text-[#C7B7D8]/80">
            Connecting you with <span className="text-white font-semibold">{otherUser?.firstName || 'your date'}</span>
          </p>
        </motion.div>
      </div>
    );
  }

  // Feedback View
  if (mySession?.status === "feedback" || showFeedback) {
    const otherUser = mySession?.user1Id === user?.id ? mySession?.user2 : mySession?.user1;
    const isMutualMatch = mySession?.mutualMatch;
    
    return (
      <div className="max-w-2xl mx-auto p-6 py-12" data-testid="speed-date-feedback">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          {isMutualMatch ? (
            <>
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1, rotate: [0, 10, -10, 0] }}
                transition={{ duration: 0.5 }}
                className="text-6xl mb-4"
              >
                💕
              </motion.div>
              <h2 className="text-3xl font-display text-white mb-2">It's a Match!</h2>
              <p className="text-[#C7B7D8]/80 mb-8">You both hearted each other! Start a conversation now.</p>
              <div className="flex items-center gap-4 justify-center mb-8">
                <Avatar className="h-20 w-20 border-4 border-[#F04D98]">
                  <AvatarImage src={user?.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-[#F04D98] text-white">
                    {user?.firstName?.[0] || 'Y'}
                  </AvatarFallback>
                </Avatar>
                <Heart className="h-10 w-10 text-[#F04D98] fill-current" />
                <Avatar className="h-20 w-20 border-4 border-[#F04D98]">
                  <AvatarImage src={otherUser?.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-[#F04D98] text-white">
                    {otherUser?.firstName?.[0] || '?'}
                  </AvatarFallback>
                </Avatar>
              </div>
              <div className="flex gap-4 justify-center">
                <Button className="bg-[#F04D98] hover:bg-[#F04D98]/90" data-testid="button-message-match">
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Send Message
                </Button>
                <Button 
                  variant="outline" 
                  className="border-[#C6714E]/20"
                  onClick={() => {
                    setShowFeedback(false);
                    setActiveSession(null);
                  }}
                  data-testid="button-find-another"
                >
                  Find Another Date
                </Button>
              </div>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-display text-white mb-4">Date Complete!</h2>
              <p className="text-[#C7B7D8]/80 mb-8">
                Thanks for being open. Keep practicing and you'll find your match!
              </p>
              <div className="glass-card p-6 mb-8">
                <h3 className="text-white font-semibold mb-4">How was your date?</h3>
                <div className="flex justify-center gap-4">
                  {['😐', '🙂', '😊', '😍', '🤩'].map((emoji, i) => (
                    <motion.button
                      key={emoji}
                      whileHover={{ scale: 1.2 }}
                      whileTap={{ scale: 0.9 }}
                      className="text-3xl p-2 hover:bg-[#1A0A12]/10 rounded-xl transition-colors"
                      data-testid={`button-rating-${i + 1}`}
                    >
                      {emoji}
                    </motion.button>
                  ))}
                </div>
              </div>
              <Button 
                className="bg-[#F04D98] hover:bg-[#F04D98]/90"
                onClick={() => {
                  setShowFeedback(false);
                  setActiveSession(null);
                  queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/history"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/speed-dates/session/active"] });
                }}
                data-testid="button-continue"
              >
                Continue
              </Button>
            </>
          )}
        </motion.div>
      </div>
    );
  }

  // Main Lobby View
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 pb-24" data-testid="speed-dates-lobby">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 h-48 sm:h-56 rounded-3xl"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-[#F04D98]/30 via-[#F04D98]/20 to-[#F04D98]/30" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 50% 50%, rgba(139, 0, 0, 0.4) 0%, transparent 60%)' }}
          animate={{ opacity: [0.4, 0.8, 0.4], scale: [1, 1.1, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
        />
        
        {/* Floating hearts */}
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute text-[#F04D98]"
              initial={{ y: 200, opacity: 0 }}
              animate={{ 
                y: -100, 
                opacity: [0, 0.6, 0],
                x: Math.sin(i) * 30 
              }}
              transition={{ 
                duration: 4 + i * 0.5, 
                repeat: Infinity, 
                delay: i * 0.4 
              }}
              style={{ left: `${10 + i * 8}%` }}
            >
              <Heart className="h-4 w-4" fill="currentColor" />
            </motion.div>
          ))}
        </div>

        <div className="relative z-10 h-full flex items-center justify-between p-6 sm:p-8">
          <div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white text-glow-strong mb-2">
              💕 Live Speed Dates
            </h1>
            <p className="text-[#C7B7D8] text-lg mb-1">
              3-minute live video dates with real people
            </p>
            <p className="text-[#C7B7D8]/80 text-sm max-w-md">
              Get matched based on your cosmic profile and personality compatibility. 
              Connect via video, and if there's chemistry - send a heart to match!
            </p>
          </div>
          <div className="hidden sm:flex items-center gap-4">
            <div className="glass-card p-4 text-center">
              <div className="text-3xl font-bold text-[#F04D98]">{stats?.totalConnections || 0}</div>
              <div className="text-[#C7B7D8]/80 text-sm">Connections</div>
            </div>
            <div className="glass-card p-4 text-center">
              <div className="text-3xl font-bold text-[#F04D98]">{stats?.mutualMatchRate || 0}%</div>
              <div className="text-[#C7B7D8]/80 text-sm">Match Rate</div>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Action Area */}
        <div className="lg:col-span-2 space-y-6">
          {/* Find Match Button */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card p-8 text-center"
          >
            {isSearching ? (
              <div className="space-y-6">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                >
                  <Heart className="h-16 w-16 mx-auto text-[#F04D98]" />
                </motion.div>
                <div>
                  <h3 className="text-xl font-display text-white mb-2">Finding Your Match...</h3>
                  <p className="text-[#C7B7D8]/80">Looking for someone special</p>
                </div>
                <div className="flex justify-center gap-2">
                  {[...Array(3)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 bg-[#F04D98] rounded-full"
                      animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
                      transition={{ duration: 0.8, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
                <Button
                  variant="outline"
                  className="border-[#C6714E]/20"
                  onClick={() => cancelSearchMutation.mutate()}
                  data-testid="button-cancel-search"
                >
                  Cancel Search
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="mb-4">
                  <Video className="h-12 w-12 mx-auto mb-4 text-[#F04D98]" />
                  <h3 className="text-2xl font-display text-white mb-2">Ready for a Live Date?</h3>
                  <p className="text-[#C7B7D8]/80">
                    Get matched with someone for a 3-minute live video conversation
                  </p>
                </div>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Button
                    size="lg"
                    className="bg-gradient-to-r from-[#F04D98] to-[#F04D98] hover:from-[#F04D98]/90 hover:to-[#F04D98]/90 text-lg px-12 py-6 h-auto"
                    onClick={() => findMatchMutation.mutate()}
                    disabled={findMatchMutation.isPending}
                    data-testid="button-find-match"
                  >
                    <Heart className="h-5 w-5 mr-2" />
                    Find My Date
                  </Button>
                </motion.div>
                <p className="text-[#C7B7D8]/60 text-sm">
                  <Clock className="h-4 w-4 inline mr-1" />
                  Average wait: 30 seconds
                </p>
              </div>
            )}
          </motion.div>

          {/* Recent Connections */}
          {connections.length > 0 && (
            <div className="glass-card p-6">
              <h3 className="text-lg font-display text-white mb-4 flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-[#F04D98]" />
                Recent Connections
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                {connections.slice(0, 6).map((conn: any) => (
                  <motion.div
                    key={conn.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-[#1A0A12]/5 rounded-xl p-4 text-center cursor-pointer"
                    data-testid={`connection-${conn.id}`}
                  >
                    <Avatar className="h-12 w-12 mx-auto mb-2 border-2 border-[#F04D98]">
                      <AvatarImage src={conn.otherUser?.profileImageUrl} />
                      <AvatarFallback className="bg-[#F04D98]/20 text-[#F04D98]">
                        {conn.otherUser?.firstName?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-white text-sm font-medium truncate">
                      {conn.otherUser?.firstName || 'Anonymous'}
                    </div>
                    <div className="text-[#C7B7D8]/60 text-xs">
                      {formatDistanceToNow(new Date(conn.createdAt), { addSuffix: true })}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Stats Card */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-display text-white mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-#C6714E" />
              Your Stats
            </h3>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-[#C7B7D8]/80">Total Dates</span>
                <span className="text-white font-semibold">{stats?.totalSessions || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#C7B7D8]/80">Connections</span>
                <span className="text-[#F04D98] font-semibold">{stats?.totalConnections || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#C7B7D8]/80">Hearts Given</span>
                <span className="text-[#F04D98] font-semibold">{stats?.totalHeartsSent || 0}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#C7B7D8]/80">Hearts Received</span>
                <span className="text-[#F04D98] font-semibold">{stats?.totalHeartsReceived || 0}</span>
              </div>
              <div className="pt-2 border-t border-[#C6714E]/15">
                <div className="flex justify-between items-center">
                  <span className="text-[#C7B7D8]/80">Current Streak</span>
                  <span className="text-#C6714E font-semibold flex items-center gap-1">
                    <Flame className="h-4 w-4" />
                    {stats?.currentStreak || 0}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Upcoming Events */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-display text-white mb-4 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-[#F04D98]" />
              Upcoming Events
            </h3>
            {upcomingEvents.length > 0 ? (
              <div className="space-y-3">
                {upcomingEvents.slice(0, 3).map(event => (
                  <motion.div
                    key={event.id}
                    whileHover={{ scale: 1.02 }}
                    className="bg-[#1A0A12]/5 rounded-xl p-4 cursor-pointer"
                    data-testid={`event-${event.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${event.eventType === 'in_person' ? 'bg-[#C7B7D8]/20 text-#C6714E' : 'bg-[#F04D98]/20 text-[#F04D98]'}`}>
                        {event.eventType === 'in_person' ? <MapPin className="h-4 w-4" /> : <Video className="h-4 w-4" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-white font-medium text-sm truncate">{event.name}</div>
                        <div className="text-[#C7B7D8]/60 text-xs mt-1">
                          {new Date(event.startTime).toLocaleDateString()}
                        </div>
                        <div className="text-[#C7B7D8]/80 text-xs mt-1">
                          {event.currentParticipants}/{event.maxParticipants} attending
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-[#C7B7D8]/60 text-sm text-center py-4">
                No upcoming events
              </p>
            )}
          </div>

          {/* Date History */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-display text-white mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-[#C7B7D8]/80" />
              Recent Dates
            </h3>
            {history.length > 0 ? (
              <div className="space-y-3">
                {history.slice(0, 5).map(session => (
                  <div
                    key={session.id}
                    className="flex items-center gap-3 py-2 border-b border-[#C6714E]/15/50 last:border-0"
                    data-testid={`history-${session.id}`}
                  >
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={session.otherUser?.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-[#1A0A12] text-[#C7B7D8] text-xs">
                        {session.otherUser?.firstName?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="text-[#C7B7D8] text-sm truncate">
                        {session.otherUser?.firstName || 'Anonymous'}
                      </div>
                      <div className="text-[#C7B7D8]/60 text-xs">
                        {formatDistanceToNow(new Date(session.createdAt), { addSuffix: true })}
                      </div>
                    </div>
                    {session.mutualMatch && (
                      <Heart className="h-4 w-4 text-[#F04D98] fill-current" />
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-[#C7B7D8]/60 text-sm text-center py-4">
                No dates yet. Start swiping!
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
