import React from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { 
  Compass, Trophy, Sparkles, ChevronRight, Star, Users
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useSEO } from "@/hooks/useSEO";
import PatternReading from "@/components/PatternReading";
import type { User } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  useSEO('/');

  const { data: journeyData } = useQuery<{
    onboardingCompleted?: boolean;
    personalityCompleted?: boolean;
    practiceSessionsCompleted?: number;
    canAccessHumanDates?: boolean;
    watchPrepCompleted?: boolean;
    watchTogetherCompleted?: boolean;
    groupEventPrepCompleted?: boolean;
    groupEventCompleted?: boolean;
    datePrepCompleted?: boolean;
    realDateCompleted?: boolean;
  }>({
    queryKey: ["/api/journey/stage"],
    enabled: !!user,
  });

  const { data: leaderboard = [] } = useQuery<User[]>({
    queryKey: ["/api/leaderboard/daily"],
    queryFn: async () => {
      const res = await fetch("/api/leaderboard/daily");
      if (!res.ok) return [];
      const data = await res.json();
      return Array.isArray(data) ? data : [];
    },
  });

  const journeyStages = [
    "Meet Saphira",
    "Discover Yourself", 
    "AI Speed Dates",
    "Live Speed Dating",
    "Watch Party Prep",
    "Watch Together",
    "Group Event Prep",
    "Group Event",
    "Real Date Prep",
    "Real Date"
  ];

  const getCurrentStage = () => {
    if (!journeyData?.onboardingCompleted) return 0;
    if (!journeyData?.personalityCompleted) return 1;
    if ((journeyData?.practiceSessionsCompleted || 0) < 3) return 2;
    if (!journeyData?.canAccessHumanDates) return 3;
    if (!journeyData?.watchPrepCompleted) return 4;
    if (!journeyData?.watchTogetherCompleted) return 5;
    if (!journeyData?.groupEventPrepCompleted) return 6;
    if (!journeyData?.groupEventCompleted) return 7;
    if (!journeyData?.datePrepCompleted) return 8;
    if (!journeyData?.realDateCompleted) return 9;
    return 9; // completed
  };

  const currentStage = getCurrentStage();
  const completedStages = journeyData?.realDateCompleted ? 10 : currentStage;
  const progress = (completedStages / journeyStages.length) * 100;

  return (
    <div className="p-4 sm:p-6 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-8"
      >
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center">
          <Sparkles className="h-10 w-10 text-white" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold mb-2">
          Welcome, {user?.username || user?.firstName || "beautiful"}
        </h1>
        <p className="text-muted-foreground text-lg">
          Your journey to confidence starts here
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-8"
      >
        <Card className="bg-gradient-to-r from-[#F04D98]/10 to-purple-600/10 border-[#F04D98]/30">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <Compass className="h-6 w-6 text-[#F04D98]" />
                <div>
                  <h2 className="font-semibold text-lg">Your Journey</h2>
                  <p className="text-sm text-muted-foreground">
                    Stage {currentStage + 1}: {journeyStages[currentStage]}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-[#F04D98]">{Math.round(progress)}%</p>
                <p className="text-xs text-muted-foreground">Complete</p>
              </div>
            </div>
            
            <Progress value={progress} className="h-3 mb-4" />
            
            <Link href="/journey">
              <Button className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600 hover:opacity-90" data-testid="button-continue-journey">
                Continue Your Journey
                <ChevronRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="mb-8"
      >
        <PatternReading />
      </motion.div>

      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-amber-500/20 flex items-center justify-center">
                  <Star className="h-5 w-5 text-amber-400" />
                </div>
                <div>
                  <h3 className="font-semibold">Your Stats</h3>
                  <p className="text-sm text-muted-foreground">Track your progress</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-[#F04D98]">{user?.xp || 0}</p>
                  <p className="text-xs text-muted-foreground">XP</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-purple-400">Lv.{user?.level || 1}</p>
                  <p className="text-xs text-muted-foreground">Level</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-amber-400">{user?.streak || 0}</p>
                  <p className="text-xs text-muted-foreground">Day Streak</p>
                </div>
                <div className="text-center p-3 rounded-lg bg-muted/30">
                  <p className="text-2xl font-bold text-green-400">{user?.highestScore || 0}</p>
                  <p className="text-xs text-muted-foreground">Best Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="h-full">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center">
                    <Trophy className="h-5 w-5 text-purple-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Community</h3>
                    <p className="text-sm text-muted-foreground">Top performers today</p>
                  </div>
                </div>
                <Link href="/leaderboard" className="text-sm text-[#F04D98] hover:underline">
                  View All
                </Link>
              </div>
              
              {leaderboard.length === 0 ? (
                <p className="text-muted-foreground text-center py-4 text-sm">
                  No scores today yet. Be the first!
                </p>
              ) : (
                <div className="space-y-2">
                  {leaderboard.slice(0, 3).map((u, i) => (
                    <div 
                      key={u.id} 
                      className="flex items-center gap-3 p-2 rounded-lg bg-muted/30"
                      data-testid={`leaderboard-row-${i}`}
                    >
                      <span className={`w-6 h-6 flex items-center justify-center rounded-full font-bold text-xs ${
                        i === 0 ? "bg-yellow-500 text-black" :
                        i === 1 ? "bg-gray-400 text-black" :
                        "bg-amber-700 text-white"
                      }`}>{i + 1}</span>
                      <Avatar className="h-7 w-7">
                        <AvatarImage src={u.profileImageUrl || undefined} />
                        <AvatarFallback className="bg-[#F04D98] text-white text-xs">
                          {(u.firstName?.[0] || "?").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="flex-1 text-sm font-medium truncate">
                        {u.username || u.firstName || "Anonymous"}
                      </span>
                      <span className="text-[#F04D98] font-bold">{u.highestScore}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="text-center"
      >
        <Card className="bg-gradient-to-r from-amber-500/10 to-yellow-500/10 border-amber-500/30">
          <CardContent className="p-6">
            <Users className="h-8 w-8 text-amber-400 mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Join the Community</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Connect with others on the same journey
            </p>
            <Link href="/leaderboard">
              <Button variant="outline" className="border-amber-500/50 hover:bg-amber-500/10">
                Explore Community
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
