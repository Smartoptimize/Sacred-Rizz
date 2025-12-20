import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Ear, Sparkles, Heart, Flame, Crown, Lock, CheckCircle, Play, ChevronRight, Trophy, Target, Zap, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useSEO } from "@/hooks/useSEO";
import { apiRequest } from "@/lib/queryClient";

interface CourseLevel {
  id: number;
  levelNumber: number;
  title: string;
  subtitle: string;
  skill: string;
  coreProblem: string;
  whatTheyLearn: string[];
  icon: string;
  color: string;
  passCriteria: string[];
  realLifeChallenge: string;
  voicePractices: string[];
  requiredScore: number;
  xpReward: number;
}

interface UserProgress {
  id: number;
  levelId: number;
  status: string;
  highestScore: number;
  attempts: number;
  completedAt: string | null;
}

const iconMap: Record<string, React.ComponentType<any>> = {
  ear: Ear,
  sparkles: Sparkles,
  heart: Heart,
  flame: Flame,
  crown: Crown,
};

export default function Course() {
  useSEO("/course");

  const [selectedLevel, setSelectedLevel] = useState<CourseLevel | null>(null);
  const queryClient = useQueryClient();

  const { data: levels = [], isLoading: levelsLoading } = useQuery<CourseLevel[]>({
    queryKey: ["/api/course/levels"],
  });

  const { data: progress = [], isLoading: progressLoading } = useQuery<UserProgress[]>({
    queryKey: ["/api/course/progress"],
  });

  const seedMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/course/seed"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/course/levels"] });
    },
  });

  useEffect(() => {
    if (levels.length === 0 && !levelsLoading) {
      seedMutation.mutate();
    }
  }, [levels, levelsLoading]);

  const getProgressForLevel = (levelId: number) => {
    return progress.find(p => p.levelId === levelId);
  };

  const getLevelStatus = (levelNumber: number, levelId: number) => {
    const p = getProgressForLevel(levelId);
    if (p) return p.status;
    
    // First level is always unlocked
    if (levelNumber === 1) return "unlocked";
    
    // Check if previous level is completed
    const prevLevel = levels.find(l => l.levelNumber === levelNumber - 1);
    if (prevLevel) {
      const prevProgress = getProgressForLevel(prevLevel.id);
      if (prevProgress?.status === "completed") return "unlocked";
    }
    
    return "locked";
  };

  const isLoading = levelsLoading || progressLoading;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-[#F04D98] border-t-transparent rounded-full animate-spin" />
          <p className="text-[#F04D98] animate-pulse">Loading course...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24 px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <Badge className="bg-gradient-to-r from-[#F04D98] to-[#D946EF] text-white px-4 py-1 text-sm">
            Premium Course
          </Badge>
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-[#F04D98] via-[#D946EF] to-[#8B5CF6] bg-clip-text text-transparent">
            Real-World Connection Skills
          </h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            5 progressive levels of voice-AI training designed to transform how you connect.
            Practice with Saphira, get scored on embodiment, unlock real-life challenges.
          </p>
        </motion.div>

        <div className="grid gap-4">
          {levels.map((level, index) => {
            const Icon = iconMap[level.icon] || Sparkles;
            const status = getLevelStatus(level.levelNumber, level.id);
            const levelProgress = getProgressForLevel(level.id);
            const isLocked = status === "locked";
            const isCompleted = status === "completed";
            const isUnlocked = status === "unlocked" || status === "in_progress";

            return (
              <motion.div
                key={level.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card 
                  className={`relative overflow-hidden cursor-pointer transition-all duration-300 ${
                    isLocked 
                      ? "bg-gray-900/50 opacity-60 border-gray-700" 
                      : isCompleted
                        ? "bg-gradient-to-br from-green-900/30 to-green-800/20 border-green-500/50 hover:border-green-400"
                        : "bg-gradient-to-br from-[#151320] to-[#1a1528] border-[#F04D98]/30 hover:border-[#F04D98]"
                  }`}
                  onClick={() => !isLocked && setSelectedLevel(level)}
                  data-testid={`card-course-level-${level.levelNumber}`}
                >
                  <div className="p-5 flex items-center gap-4">
                    <div 
                      className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                        isLocked ? "bg-gray-800" : ""
                      }`}
                      style={{ backgroundColor: isLocked ? undefined : `${level.color}20` }}
                    >
                      {isLocked ? (
                        <Lock className="w-6 h-6 text-gray-500" />
                      ) : isCompleted ? (
                        <CheckCircle className="w-6 h-6 text-green-400" />
                      ) : (
                        <Icon className="w-6 h-6" style={{ color: level.color }} />
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-500 font-medium">{level.subtitle}</span>
                        {isCompleted && (
                          <Badge className="bg-green-500/20 text-green-400 text-xs">
                            Passed
                          </Badge>
                        )}
                      </div>
                      <h3 className={`text-lg font-bold ${isLocked ? "text-gray-500" : "text-white"}`}>
                        {level.title}
                      </h3>
                      <p className="text-sm text-gray-400 line-clamp-1">{level.coreProblem}</p>
                      
                      {levelProgress && levelProgress.highestScore > 0 && (
                        <div className="mt-2 flex items-center gap-2">
                          <Progress 
                            value={levelProgress.highestScore} 
                            className="h-2 flex-1 bg-gray-700"
                          />
                          <span className="text-xs text-[#F04D98] font-medium">
                            {levelProgress.highestScore}%
                          </span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex flex-col items-end gap-1">
                      <div className="flex items-center gap-1 text-yellow-400">
                        <Zap className="w-4 h-4" />
                        <span className="text-sm font-medium">+{level.xpReward} XP</span>
                      </div>
                      {!isLocked && (
                        <ChevronRight className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedLevel && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedLevel(null)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                className="bg-[#151320] border border-[#F04D98]/30 rounded-2xl max-w-lg w-full max-h-[85vh] overflow-y-auto"
                onClick={e => e.stopPropagation()}
              >
                <div 
                  className="p-6 border-b border-gray-800"
                  style={{ background: `linear-gradient(to bottom, ${selectedLevel.color}15, transparent)` }}
                >
                  <div className="flex items-center gap-4">
                    <div 
                      className="w-16 h-16 rounded-xl flex items-center justify-center"
                      style={{ backgroundColor: `${selectedLevel.color}30` }}
                    >
                      {(() => {
                        const Icon = iconMap[selectedLevel.icon] || Sparkles;
                        return <Icon className="w-8 h-8" style={{ color: selectedLevel.color }} />;
                      })()}
                    </div>
                    <div>
                      <span className="text-xs text-gray-400">{selectedLevel.subtitle}</span>
                      <h2 className="text-2xl font-bold text-white">{selectedLevel.title}</h2>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  <div>
                    <h4 className="text-sm font-semibold text-[#F04D98] uppercase tracking-wide mb-2">
                      The Problem
                    </h4>
                    <p className="text-gray-300">{selectedLevel.coreProblem}</p>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#F04D98] uppercase tracking-wide mb-2 flex items-center gap-2">
                      <Star className="w-4 h-4" /> What You'll Learn
                    </h4>
                    <ul className="space-y-2">
                      {selectedLevel.whatTheyLearn.map((item, i) => (
                        <li key={i} className="flex items-start gap-2 text-gray-300">
                          <CheckCircle className="w-4 h-4 text-green-400 mt-1 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#F04D98] uppercase tracking-wide mb-2 flex items-center gap-2">
                      <Play className="w-4 h-4" /> Voice Practices
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {selectedLevel.voicePractices.map((practice, i) => (
                        <Badge key={i} variant="secondary" className="bg-[#F04D98]/20 text-[#F04D98]">
                          {practice}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-[#F04D98] uppercase tracking-wide mb-2 flex items-center gap-2">
                      <Target className="w-4 h-4" /> Pass Criteria
                    </h4>
                    <ul className="space-y-1">
                      {selectedLevel.passCriteria.map((criteria, i) => (
                        <li key={i} className="text-sm text-gray-400 flex items-center gap-2">
                          <div className="w-1.5 h-1.5 rounded-full bg-[#F04D98]" />
                          {criteria}
                        </li>
                      ))}
                    </ul>
                    <p className="text-xs text-gray-500 mt-2">
                      Required Score: {selectedLevel.requiredScore}%
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-orange-500/10 to-red-500/10 rounded-xl p-4 border border-orange-500/20">
                    <h4 className="text-sm font-semibold text-orange-400 uppercase tracking-wide mb-2 flex items-center gap-2">
                      <Trophy className="w-4 h-4" /> Real-Life Challenge
                    </h4>
                    <p className="text-gray-300 text-sm">{selectedLevel.realLifeChallenge}</p>
                  </div>

                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      className="flex-1 border-gray-700"
                      onClick={() => setSelectedLevel(null)}
                      data-testid="button-close-level"
                    >
                      Close
                    </Button>
                    <Button 
                      className="flex-1 bg-gradient-to-r from-[#F04D98] to-[#D946EF] hover:opacity-90"
                      onClick={() => {
                        window.location.href = `/score?courseLevel=${selectedLevel.levelNumber}`;
                      }}
                      data-testid="button-start-practice"
                    >
                      <Play className="w-4 h-4 mr-2" />
                      Start Practice
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
