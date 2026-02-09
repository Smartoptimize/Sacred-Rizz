import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Trophy, Flame, Target, Calendar, Users, Crown, Star, Zap, Award, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { format, differenceInDays, differenceInHours } from "date-fns";

interface WeeklyChallenge {
  id: number;
  title: string;
  description: string;
  challengeType: string;
  targetValue: number;
  xpReward: number;
  apReward: number;
  badgeReward?: string;
  startDate: string;
  endDate: string;
  status: string;
}

interface ChallengeParticipant {
  id: number;
  challengeId: number;
  userId: string;
  progress: number;
  rank?: number;
  rewardClaimed: boolean;
  user: {
    id: string;
    username: string;
    profileImageUrl?: string;
    level: number;
    title?: string;
  };
}

const challengeThemes: Record<string, { icon: React.ReactNode; gradient: string; description: string }> = {
  highest_score: { 
    icon: <Target className="w-6 h-6" />, 
    gradient: "from-amber-500 via-orange-500 to-red-500",
    description: "Score the highest in a single session"
  },
  most_sessions: { 
    icon: <Flame className="w-6 h-6" />, 
    gradient: "from-indigo-500 via-indigo-500 to-red-500",
    description: "Complete the most practice sessions"
  },
  best_streak: { 
    icon: <Zap className="w-6 h-6" />, 
    gradient: "from-purple-500 via-violet-500 to-indigo-500",
    description: "Maintain the longest daily streak"
  },
  most_reactions: { 
    icon: <Star className="w-6 h-6" />, 
    gradient: "from-yellow-500 via-amber-500 to-orange-500",
    description: "Get the most reactions on your posts"
  },
  most_follows: { 
    icon: <Users className="w-6 h-6" />, 
    gradient: "from-cyan-500 via-blue-500 to-indigo-500",
    description: "Attract the most new followers"
  },
};

function TimeRemaining({ endDate }: { endDate: string }) {
  const end = new Date(endDate);
  const now = new Date();
  const daysLeft = differenceInDays(end, now);
  const hoursLeft = differenceInHours(end, now) % 24;
  
  if (daysLeft > 0) {
    return (
      <div className="flex items-center gap-1 text-sm text-muted-foreground">
        <Clock className="w-4 h-4" />
        <span>{daysLeft}d {hoursLeft}h left</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1 text-sm text-amber-500">
      <Clock className="w-4 h-4 animate-pulse" />
      <span>{hoursLeft}h left</span>
    </div>
  );
}

function ActiveChallengeCard({ 
  challenge, 
  onJoin, 
  isJoining,
  hasJoined,
  userProgress
}: { 
  challenge: WeeklyChallenge; 
  onJoin: () => void;
  isJoining: boolean;
  hasJoined: boolean;
  userProgress?: number;
}) {
  const theme = challengeThemes[challenge.challengeType] || challengeThemes.highest_score;
  const progressPercent = challenge.targetValue > 0 
    ? Math.min(100, ((userProgress || 0) / challenge.targetValue) * 100)
    : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-white/10"
    >
      <div className={`absolute inset-0 bg-gradient-to-r ${theme.gradient} opacity-20`} />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
      
      <div className="relative p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${theme.gradient} text-white`}>
              {theme.icon}
            </div>
            <div>
              <Badge variant="secondary" className="mb-2">
                <Trophy className="w-3 h-3 mr-1" />
                Weekly Challenge
              </Badge>
              <h2 className="text-2xl font-bold text-white">{challenge.title}</h2>
            </div>
          </div>
          <TimeRemaining endDate={challenge.endDate} />
        </div>

        <p className="text-muted-foreground mb-6 max-w-2xl">
          {challenge.description || theme.description}
        </p>

        {hasJoined && (
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-muted-foreground">Your Progress</span>
              <span className="text-sm font-medium">{userProgress || 0} / {challenge.targetValue}</span>
            </div>
            <Progress value={progressPercent} className="h-3" />
          </div>
        )}

        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
            <Zap className="w-4 h-4 text-yellow-500" />
            <span className="font-medium">{challenge.xpReward} XP</span>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
            <Star className="w-4 h-4 text-indigo-500" />
            <span className="font-medium">{challenge.apReward} AP</span>
          </div>
          {challenge.badgeReward && (
            <div className="flex items-center gap-2 px-4 py-2 bg-white/10 rounded-lg backdrop-blur-sm">
              <Award className="w-4 h-4 text-purple-500" />
              <span className="font-medium">{challenge.badgeReward}</span>
            </div>
          )}
        </div>

        {!hasJoined ? (
          <Button
            onClick={onJoin}
            disabled={isJoining}
            className={`bg-gradient-to-r ${theme.gradient} text-white border-0 hover:opacity-90`}
            size="lg"
            data-testid="button-join-challenge"
          >
            {isJoining ? "Joining..." : "Join Challenge"}
          </Button>
        ) : (
          <div className="flex items-center gap-2 text-green-500">
            <Trophy className="w-5 h-5" />
            <span className="font-medium">You're competing!</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}

function LeaderboardEntry({ 
  participant, 
  rank 
}: { 
  participant: ChallengeParticipant; 
  rank: number;
}) {
  const isTop3 = rank <= 3;
  const crownColors = ["text-yellow-500", "text-gray-400", "text-amber-600"];

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: rank * 0.05 }}
      className={`flex items-center gap-4 p-4 rounded-xl transition-colors ${
        isTop3 ? "bg-gradient-to-r from-white/10 to-transparent" : "hover:bg-white/5"
      }`}
      data-testid={`leaderboard-entry-${rank}`}
    >
      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
        isTop3 ? "bg-gradient-to-br from-amber-500/20 to-orange-500/20" : "bg-white/5"
      }`}>
        {isTop3 ? (
          <Crown className={`w-5 h-5 ${crownColors[rank - 1]}`} />
        ) : (
          <span className="font-bold text-muted-foreground">{rank}</span>
        )}
      </div>

      <Avatar className="w-10 h-10 border-2 border-white/10">
        <AvatarImage src={participant.user.profileImageUrl} />
        <AvatarFallback>{participant.user.username?.[0]?.toUpperCase() || "U"}</AvatarFallback>
      </Avatar>

      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{participant.user.username}</div>
        <div className="text-sm text-muted-foreground">Level {participant.user.level}</div>
      </div>

      <div className="text-right">
        <div className="font-bold text-lg">{participant.progress || 0}</div>
        <div className="text-xs text-muted-foreground">points</div>
      </div>
    </motion.div>
  );
}

function PastChallengeCard({ challenge }: { challenge: WeeklyChallenge }) {
  const theme = challengeThemes[challenge.challengeType] || challengeThemes.highest_score;

  return (
    <Card className="bg-black/20 border-white/10 hover:border-white/20 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-center gap-3 mb-3">
          <div className={`p-2 rounded-lg bg-gradient-to-br ${theme.gradient} text-white opacity-60`}>
            {theme.icon}
          </div>
          <div>
            <h3 className="font-medium">{challenge.title}</h3>
            <p className="text-sm text-muted-foreground">
              {format(new Date(challenge.startDate), "MMM d")} - {format(new Date(challenge.endDate), "MMM d, yyyy")}
            </p>
          </div>
        </div>
        <div className="flex gap-3 text-sm text-muted-foreground">
          <span>{challenge.xpReward} XP</span>
          <span>•</span>
          <span>{challenge.apReward} AP</span>
        </div>
      </CardContent>
    </Card>
  );
}

export default function WeeklyChallenges() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("current");

  const { data: activeChallenge, isLoading: loadingActive } = useQuery<WeeklyChallenge | null>({
    queryKey: ["/api/weekly-challenges/active"],
  });

  const { data: allChallenges = [], isLoading: loadingAll } = useQuery<WeeklyChallenge[]>({
    queryKey: ["/api/weekly-challenges"],
  });

  const { data: leaderboard = [], isLoading: loadingLeaderboard } = useQuery<ChallengeParticipant[]>({
    queryKey: ["/api/weekly-challenges", activeChallenge?.id, "leaderboard"],
    queryFn: async () => {
      if (!activeChallenge?.id) return [];
      const res = await fetch(`/api/weekly-challenges/${activeChallenge.id}/leaderboard`);
      return res.json();
    },
    enabled: !!activeChallenge?.id,
  });

  const { data: myParticipations = [] } = useQuery<{ challengeId: number; progress: number; }[]>({
    queryKey: ["/api/user/challenge-participation"],
    enabled: !!user,
  });

  const joinChallengeMutation = useMutation({
    mutationFn: async (challengeId: number) => {
      return apiRequest("POST", `/api/weekly-challenges/${challengeId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user/challenge-participation"] });
      queryClient.invalidateQueries({ queryKey: ["/api/weekly-challenges"] });
    },
  });

  const hasJoinedActive = myParticipations.some(
    (p: any) => p.challengeId === activeChallenge?.id
  );

  const myActiveProgress = myParticipations.find(
    (p: any) => p.challengeId === activeChallenge?.id
  )?.progress;

  const pastChallenges = allChallenges.filter((c) => c.status === "completed");

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-black/50 py-6 px-4 md:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 bg-clip-text text-transparent"
          >
            Weekly Challenges
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground mt-2"
          >
            Compete with the community for exclusive rewards
          </motion.p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto bg-black/20 border border-white/10">
            <TabsTrigger value="current" data-testid="tab-current">Current</TabsTrigger>
            <TabsTrigger value="leaderboard" data-testid="tab-leaderboard">Leaderboard</TabsTrigger>
            <TabsTrigger value="past" data-testid="tab-past">Past</TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="current" className="mt-6">
              {loadingActive ? (
                <div className="text-center py-12 text-muted-foreground">
                  Loading challenge...
                </div>
              ) : activeChallenge ? (
                <ActiveChallengeCard
                  challenge={activeChallenge}
                  onJoin={() => joinChallengeMutation.mutate(activeChallenge.id)}
                  isJoining={joinChallengeMutation.isPending}
                  hasJoined={hasJoinedActive}
                  userProgress={myActiveProgress}
                />
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Active Challenge</h3>
                    <p className="text-muted-foreground">
                      Check back soon for the next weekly challenge!
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="leaderboard" className="mt-6">
              <Card className="bg-black/20 border-white/10">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    Challenge Leaderboard
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {loadingLeaderboard ? (
                    <div className="text-center py-8 text-muted-foreground">
                      Loading leaderboard...
                    </div>
                  ) : leaderboard.length > 0 ? (
                    <div className="space-y-2">
                      {leaderboard.map((participant, index) => (
                        <LeaderboardEntry
                          key={participant.id}
                          participant={participant}
                          rank={index + 1}
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No participants yet. Be the first to join!</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="past" className="mt-6">
              {loadingAll ? (
                <div className="text-center py-12 text-muted-foreground">
                  Loading past challenges...
                </div>
              ) : pastChallenges.length > 0 ? (
                <div className="grid gap-4 md:grid-cols-2">
                  {pastChallenges.map((challenge) => (
                    <PastChallengeCard key={challenge.id} challenge={challenge} />
                  ))}
                </div>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Award className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Past Challenges</h3>
                    <p className="text-muted-foreground">
                      Completed challenges will appear here.
                    </p>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}
