import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Swords, Users, Trophy, Zap, Clock, Eye, Crown, Flame, 
  Play, User, Star, Target, Shield, Sparkles, Timer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { User as UserType } from "@shared/schema";

import swordsImage from "@assets/generated_images/crossed_swords_dramatic_lighting.png";

type DuelStatus = "waiting" | "matched" | "countdown" | "active" | "voting" | "completed" | "cancelled";

interface RizzDuel {
  id: number;
  player1Id: string;
  player2Id: string | null;
  status: DuelStatus;
  matchType: string;
  stakes: number;
  player1Score: number;
  player2Score: number;
  player1Ready: boolean;
  player2Ready: boolean;
  currentRound: number;
  totalRounds: number;
  winnerId: string | null;
  spectatorCount: number;
  votesPlayer1: number;
  votesPlayer2: number;
  xpReward: number;
  apReward: number;
  matchStartedAt: string | null;
  matchEndedAt: string | null;
  createdAt: string;
  player1?: UserType;
  player2?: UserType;
  winner?: UserType;
}

export default function Arena() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [selectedMatchType, setSelectedMatchType] = useState<"ranked" | "casual">("ranked");
  const [selectedStakes, setSelectedStakes] = useState(50);
  const [isSearching, setIsSearching] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);

  const { data: activeDuels = [] } = useQuery<RizzDuel[]>({
    queryKey: ["/api/duels/active"],
    enabled: isAuthenticated,
    refetchInterval: 5000,
  });

  const { data: myDuels = [] } = useQuery<RizzDuel[]>({
    queryKey: ["/api/duels/my"],
    enabled: isAuthenticated,
    refetchInterval: 3000,
  });

  const { data: duelStats } = useQuery<{
    totalDuels: number;
    wins: number;
    losses: number;
    winRate: number;
    currentStreak: number;
  }>({
    queryKey: ["/api/duels/stats"],
    enabled: isAuthenticated,
  });

  const { data: topDuelists = [] } = useQuery<(UserType & { duelWins: number })[]>({
    queryKey: ["/api/duels/leaderboard"],
    enabled: isAuthenticated,
  });

  const findMatchMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/duels/find-match", {
        matchType: selectedMatchType,
        stakes: selectedStakes,
      });
    },
    onSuccess: () => {
      setIsSearching(true);
      queryClient.invalidateQueries({ queryKey: ["/api/duels/my"] });
    },
  });

  const cancelSearchMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/duels/cancel-search");
    },
    onSuccess: () => {
      setIsSearching(false);
      queryClient.invalidateQueries({ queryKey: ["/api/duels/my"] });
    },
  });

  const readyUpMutation = useMutation({
    mutationFn: async (duelId: number) => {
      return apiRequest("POST", `/api/duels/${duelId}/ready`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/duels/my"] });
    },
  });

  const spectatorCount = activeDuels.reduce((sum, d) => sum + (d.spectatorCount || 0), 0);
  const waitingDuels = myDuels.filter(d => d.status === "waiting");
  const matchedDuels = myDuels.filter(d => d.status === "matched" || d.status === "countdown");
  const activeDuel = myDuels.find(d => d.status === "active");

  useEffect(() => {
    if (waitingDuels.length > 0) {
      setIsSearching(true);
    } else {
      setIsSearching(false);
    }
  }, [waitingDuels]);

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <Swords className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
        <p className="text-[#A97142]/80">Sign in to enter the Rizz Arena</p>
        <a href="/api/login">
          <Button className="mt-4 bg-[#8B0000]">Sign In</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 pb-24">
      {/* Hero Banner */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 h-40 sm:h-48 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={swordsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(139, 0, 0, 0.4) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="absolute inset-0 overflow-hidden">
          {[...Array(5)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 bg-[#CD7F32] rounded-full"
              style={{ left: `${20 + i * 15}%`, top: `${30 + (i % 3) * 20}%` }}
              animate={{ 
                y: [-10, 10, -10], 
                opacity: [0.3, 1, 0.3],
                scale: [0.8, 1.2, 0.8]
              }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
        <div className="relative z-10 h-full flex items-center justify-between p-4 sm:p-8">
          <div>
            <h1 className="text-3xl sm:text-5xl font-display font-bold text-white text-glow-strong mb-2">
              ⚔️ Rizz Arena
            </h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper mb-1">
              Battle for glory. Prove your rizz. Become legend.
            </p>
            <p className="text-white/50 text-xs sm:text-sm max-w-md">
              Challenge other players to real-time charm duels. Compete head-to-head, earn XP and AP rewards, and climb the duel leaderboard!
            </p>
          </div>
          <div className="hidden sm:flex gap-4">
            <div className="text-center luxury-card p-3 backdrop-blur-sm bg-black/30">
              <div className="text-2xl font-bold text-[#8B0000]">{activeDuels.length}</div>
              <div className="text-xs text-white/60">Live Duels</div>
            </div>
            <div className="text-center luxury-card p-3 backdrop-blur-sm bg-black/30">
              <div className="text-2xl font-bold text-[#CD7F32]">{spectatorCount}</div>
              <div className="text-xs text-white/60">Spectators</div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats Bar */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <motion.div 
          className="luxury-card p-3 text-center"
          whileHover={{ scale: 1.02 }}
        >
          <Swords className="h-5 w-5 mx-auto mb-1 text-[#8B0000]" />
          <div className="text-lg font-bold text-white">{duelStats?.totalDuels || 0}</div>
          <div className="text-xs text-white/60">Total Duels</div>
        </motion.div>
        <motion.div 
          className="luxury-card p-3 text-center"
          whileHover={{ scale: 1.02 }}
        >
          <Trophy className="h-5 w-5 mx-auto mb-1 text-[#CD7F32]" />
          <div className="text-lg font-bold text-white">{duelStats?.wins || 0}</div>
          <div className="text-xs text-white/60">Victories</div>
        </motion.div>
        <motion.div 
          className="luxury-card p-3 text-center"
          whileHover={{ scale: 1.02 }}
        >
          <Target className="h-5 w-5 mx-auto mb-1 text-emerald-400" />
          <div className="text-lg font-bold text-white">{duelStats?.winRate || 0}%</div>
          <div className="text-xs text-white/60">Win Rate</div>
        </motion.div>
        <motion.div 
          className="luxury-card p-3 text-center"
          whileHover={{ scale: 1.02 }}
        >
          <Flame className="h-5 w-5 mx-auto mb-1 text-orange-400" />
          <div className="text-lg font-bold text-white">{duelStats?.currentStreak || 0}</div>
          <div className="text-xs text-white/60">Win Streak</div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Matchmaking Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Active Duel */}
          <AnimatePresence>
            {activeDuel && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="luxury-card p-6 border-2 border-[#8B0000] glow-pulse"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Flame className="h-5 w-5 text-orange-400 animate-pulse" />
                    LIVE DUEL
                  </h2>
                  <span className="bg-[#8B0000] px-3 py-1 rounded-full text-xs font-bold animate-pulse">
                    ROUND {activeDuel.currentRound}/{activeDuel.totalRounds}
                  </span>
                </div>
                <DuelCard duel={activeDuel} isParticipant />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Matched - Ready Up */}
          <AnimatePresence>
            {matchedDuels.map((duel) => (
              <motion.div
                key={duel.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="luxury-card p-6 border-2 border-[#CD7F32]"
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold text-white flex items-center gap-2">
                    <Shield className="h-5 w-5 text-[#CD7F32]" />
                    MATCH FOUND!
                  </h2>
                  <span className="bg-[#CD7F32] px-3 py-1 rounded-full text-xs font-bold">
                    READY UP
                  </span>
                </div>
                <DuelCard duel={duel} isParticipant />
                <Button
                  onClick={() => readyUpMutation.mutate(duel.id)}
                  className="w-full mt-4 bg-gradient-to-r from-[#8B0000] to-[#CD7F32] hover:opacity-90"
                  disabled={
                    (duel.player1Id === user?.id && duel.player1Ready) ||
                    (duel.player2Id === user?.id && duel.player2Ready)
                  }
                  data-testid={`button-ready-${duel.id}`}
                >
                  {(duel.player1Id === user?.id && duel.player1Ready) ||
                   (duel.player2Id === user?.id && duel.player2Ready)
                    ? "✓ READY - Waiting for opponent..."
                    : "⚔️ READY TO DUEL"}
                </Button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Find Match */}
          {!activeDuel && matchedDuels.length === 0 && (
            <motion.div 
              className="luxury-card p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Target className="h-5 w-5 text-[#8B0000]" />
                Enter the Arena
              </h2>

              {/* Match Type Selection */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <motion.button
                  onClick={() => setSelectedMatchType("ranked")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedMatchType === "ranked" 
                      ? "border-[#8B0000] bg-[#8B0000]/20" 
                      : "border-white/10 hover:border-white/30"
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid="button-match-type-ranked"
                >
                  <Crown className="h-6 w-6 mx-auto mb-2 text-[#CD7F32]" />
                  <div className="text-white font-semibold">Ranked</div>
                  <div className="text-xs text-white/60">Climb the ladder</div>
                </motion.button>
                <motion.button
                  onClick={() => setSelectedMatchType("casual")}
                  className={`p-4 rounded-xl border-2 transition-all ${
                    selectedMatchType === "casual" 
                      ? "border-[#8B0000] bg-[#8B0000]/20" 
                      : "border-white/10 hover:border-white/30"
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  data-testid="button-match-type-casual"
                >
                  <Sparkles className="h-6 w-6 mx-auto mb-2 text-[#DC143C]" />
                  <div className="text-white font-semibold">Casual</div>
                  <div className="text-xs text-white/60">Practice mode</div>
                </motion.button>
              </div>

              {/* Stakes Selection */}
              <div className="mb-6">
                <label className="text-white/70 text-sm mb-2 block">Stakes (AP)</label>
                <div className="flex gap-2">
                  {[25, 50, 100, 250].map((amount) => (
                    <motion.button
                      key={amount}
                      onClick={() => setSelectedStakes(amount)}
                      className={`flex-1 py-2 rounded-lg transition-all ${
                        selectedStakes === amount
                          ? "bg-gradient-to-r from-[#8B0000] to-[#CD7F32] text-white font-bold"
                          : "bg-[#120808]/5 text-white/60 hover:bg-[#120808]/10"
                      }`}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      data-testid={`button-stakes-${amount}`}
                    >
                      {amount} AP
                    </motion.button>
                  ))}
                </div>
              </div>

              {/* Find Match Button */}
              {isSearching ? (
                <motion.div 
                  className="text-center py-6"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                >
                  <motion.div
                    className="w-16 h-16 mx-auto mb-4 border-4 border-[#8B0000] border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  />
                  <p className="text-white font-semibold mb-2">Searching for opponent...</p>
                  <p className="text-white/60 text-sm mb-4">Finding a worthy rival</p>
                  <Button
                    onClick={() => cancelSearchMutation.mutate()}
                    variant="outline"
                    className="border-white/20 text-white hover:bg-[#120808]/10"
                    data-testid="button-cancel-search"
                  >
                    Cancel Search
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Button
                    onClick={() => findMatchMutation.mutate()}
                    disabled={findMatchMutation.isPending || (user?.ap || 0) < selectedStakes}
                    className="w-full py-6 text-lg bg-gradient-to-r from-[#8B0000] to-[#CD7F32] hover:opacity-90 glow-pulse"
                    data-testid="button-find-match"
                  >
                    <Swords className="h-6 w-6 mr-2" />
                    {(user?.ap || 0) < selectedStakes 
                      ? `Not enough AP (need ${selectedStakes})` 
                      : `FIND OPPONENT • ${selectedStakes} AP`}
                  </Button>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* Live Duels to Spectate */}
          <div className="luxury-card p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Eye className="h-5 w-5 text-[#DC143C]" />
              Live Duels
              <span className="ml-auto text-sm text-white/60">{activeDuels.length} active</span>
            </h2>
            {activeDuels.length === 0 ? (
              <div className="text-center py-8 text-white/50">
                <Swords className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p>No live duels right now</p>
                <p className="text-sm">Be the first to start one!</p>
              </div>
            ) : (
              <div className="space-y-4">
                {activeDuels.slice(0, 5).map((duel) => (
                  <DuelCard key={duel.id} duel={duel} isSpectator />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Top Duelists */}
          <div className="luxury-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Crown className="h-5 w-5 text-[#CD7F32]" />
              Arena Champions
            </h3>
            <div className="space-y-3">
              {topDuelists.length === 0 ? (
                <p className="text-white/50 text-sm text-center py-4">
                  No duelists yet. Be the first!
                </p>
              ) : (
                topDuelists.slice(0, 5).map((duelist, index) => (
                  <motion.div
                    key={duelist.id}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-[#120808]/5"
                    whileHover={{ x: 4 }}
                  >
                    <div className={`text-lg font-bold w-6 ${
                      index === 0 ? "text-[#CD7F32]" : 
                      index === 1 ? "text-[#A97142]/80" : 
                      index === 2 ? "text-orange-400" : "text-white/40"
                    }`}>
                      #{index + 1}
                    </div>
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={duelist.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#CD7F32]">
                        {duelist.firstName?.[0] || duelist.username?.[0] || "?"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm truncate">
                        {duelist.username || duelist.firstName || "Charmer"}
                      </div>
                      <div className="text-white/50 text-xs">
                        Level {duelist.level}
                      </div>
                    </div>
                    <div className="text-[#CD7F32] font-bold text-sm">
                      {duelist.duelWins}W
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>

          {/* Rewards Info */}
          <div className="luxury-card p-6 bg-gradient-to-br from-[#CD7F32]/10 to-[#8B0000]/10 border border-[#CD7F32]/20">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Zap className="h-5 w-5 text-[#CD7F32]" />
              Duel Rewards
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-white/80">
                <span>Victory Bonus</span>
                <span className="text-[#CD7F32]">+200 XP</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Win Streak (3+)</span>
                <span className="text-[#CD7F32]">+50% XP</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Spectator Votes</span>
                <span className="text-emerald-400">+25 AP each</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Perfect Victory</span>
                <span className="text-[#8B0000]">+500 XP</span>
              </div>
            </div>
          </div>

          {/* Arena Rules */}
          <div className="luxury-card p-6">
            <h3 className="text-lg font-bold text-white mb-3 flex items-center gap-2">
              <Shield className="h-5 w-5 text-[#DC143C]" />
              Arena Rules
            </h3>
            <ul className="space-y-2 text-sm text-white/70">
              <li className="flex items-start gap-2">
                <span className="text-[#8B0000]">•</span>
                3 rounds per duel
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#8B0000]">•</span>
                AI judges each response
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#8B0000]">•</span>
                Spectators can vote for bonus AP
              </li>
              <li className="flex items-start gap-2">
                <span className="text-[#8B0000]">•</span>
                Winner takes the AP stakes
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function DuelCard({ duel, isParticipant, isSpectator }: { 
  duel: RizzDuel; 
  isParticipant?: boolean;
  isSpectator?: boolean;
}) {
  return (
    <motion.div
      className={`relative p-4 rounded-xl ${
        isParticipant ? "bg-gradient-to-r from-[#8B0000]/20 to-[#CD7F32]/20" : "bg-[#120808]/5"
      }`}
      whileHover={{ scale: isSpectator ? 1.02 : 1 }}
    >
      <div className="flex items-center justify-between">
        {/* Player 1 */}
        <div className="flex items-center gap-3 flex-1">
          <div className="relative">
            <Avatar className="h-12 w-12 ring-2 ring-[#8B0000]">
              <AvatarImage src={duel.player1?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-[#8B0000] to-[#6B0000]">
                {duel.player1?.firstName?.[0] || "?"}
              </AvatarFallback>
            </Avatar>
            {duel.player1Ready && (
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1">
                <Shield className="h-3 w-3 text-white" />
              </div>
            )}
          </div>
          <div>
            <div className="text-white font-semibold">
              {duel.player1?.username || duel.player1?.firstName || "Waiting..."}
            </div>
            <div className="text-white/50 text-xs">Level {duel.player1?.level || 1}</div>
          </div>
        </div>

        {/* VS / Scores */}
        <div className="text-center px-4">
          {duel.status === "active" || duel.status === "completed" ? (
            <div className="flex items-center gap-2">
              <span className="text-2xl font-bold text-[#8B0000]">{duel.player1Score}</span>
              <span className="text-white/50">vs</span>
              <span className="text-2xl font-bold text-[#CD7F32]">{duel.player2Score}</span>
            </div>
          ) : (
            <div className="relative">
              <Swords className="h-8 w-8 text-white/30" />
              <motion.div
                className="absolute inset-0 text-[#8B0000]"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <Swords className="h-8 w-8" />
              </motion.div>
            </div>
          )}
          {isSpectator && (
            <div className="flex items-center justify-center gap-1 text-xs text-white/50 mt-1">
              <Eye className="h-3 w-3" />
              {duel.spectatorCount}
            </div>
          )}
        </div>

        {/* Player 2 */}
        <div className="flex items-center gap-3 flex-1 justify-end">
          <div className="text-right">
            <div className="text-white font-semibold">
              {duel.player2?.username || duel.player2?.firstName || "Waiting..."}
            </div>
            <div className="text-white/50 text-xs">Level {duel.player2?.level || "?"}</div>
          </div>
          <div className="relative">
            <Avatar className="h-12 w-12 ring-2 ring-[#CD7F32]">
              <AvatarImage src={duel.player2?.profileImageUrl || undefined} />
              <AvatarFallback className="bg-gradient-to-br from-[#CD7F32] to-[#CD7F32]">
                {duel.player2?.firstName?.[0] || "?"}
              </AvatarFallback>
            </Avatar>
            {duel.player2Ready && (
              <div className="absolute -bottom-1 -right-1 bg-emerald-500 rounded-full p-1">
                <Shield className="h-3 w-3 text-white" />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Stakes & Status */}
      <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/10">
        <div className="flex items-center gap-2">
          <Zap className="h-4 w-4 text-[#CD7F32]" />
          <span className="text-white/70 text-sm">{duel.stakes} AP Stakes</span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`px-2 py-1 rounded-full text-xs font-semibold ${
            duel.status === "active" ? "bg-[#8B0000]/20 text-[#DC143C]" :
            duel.status === "completed" ? "bg-emerald-500/20 text-emerald-400" :
            duel.status === "matched" ? "bg-[#CD7F32]/20 text-[#CD7F32]" :
            "bg-[#120808]/10 text-white/60"
          }`}>
            {duel.status.toUpperCase()}
          </div>
        </div>
      </div>

      {isSpectator && (
        <Button
          size="sm"
          variant="outline"
          className="w-full mt-3 border-[#8B0000]/50 text-[#DC143C] hover:bg-[#8B0000]/20"
          data-testid={`button-spectate-${duel.id}`}
        >
          <Eye className="h-4 w-4 mr-2" />
          Watch Duel
        </Button>
      )}
    </motion.div>
  );
}
