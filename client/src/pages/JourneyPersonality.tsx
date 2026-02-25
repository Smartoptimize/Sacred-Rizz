import { useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronRight, Check, Star, Heart, Compass } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

type AssessmentType = "mbti" | "enneagram" | "love_language" | "complete";

interface Assessment {
  id: AssessmentType;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  color: string;
  questions: {
    question: string;
    options: { label: string; value: string }[];
  }[];
}

const assessments: Assessment[] = [
  {
    id: "mbti",
    title: "Mind Style",
    subtitle: "How you process the world",
    icon: Compass,
    color: "#8B0000",
    questions: [
      {
        question: "At a party, you typically...",
        options: [
          { label: "Work the room and meet everyone", value: "E" },
          { label: "Have deep talks with a few people", value: "I" },
        ],
      },
      {
        question: "When making decisions, you rely more on...",
        options: [
          { label: "Logic and objective analysis", value: "T" },
          { label: "Feelings and personal values", value: "F" },
        ],
      },
      {
        question: "You prefer plans that are...",
        options: [
          { label: "Flexible and open to change", value: "P" },
          { label: "Organized and structured", value: "J" },
        ],
      },
      {
        question: "You're more drawn to...",
        options: [
          { label: "Practical, concrete details", value: "S" },
          { label: "Patterns and possibilities", value: "N" },
        ],
      },
    ],
  },
  {
    id: "enneagram",
    title: "Core Drive",
    subtitle: "What motivates you deeply",
    icon: Star,
    color: "#a78bfa",
    questions: [
      {
        question: "Your deepest fear is...",
        options: [
          { label: "Being flawed or imperfect", value: "1" },
          { label: "Being unwanted or unloved", value: "2" },
          { label: "Being worthless or without value", value: "3" },
          { label: "Having no identity or significance", value: "4" },
          { label: "Being helpless or incompetent", value: "5" },
          { label: "Being without support or guidance", value: "6" },
          { label: "Being deprived or trapped", value: "7" },
          { label: "Being controlled or harmed", value: "8" },
          { label: "Conflict or disconnection", value: "9" },
        ],
      },
    ],
  },
  {
    id: "love_language",
    title: "Love Language",
    subtitle: "How you give and receive love",
    icon: Heart,
    color: "#fb923c",
    questions: [
      {
        question: "You feel most loved when someone...",
        options: [
          { label: "Tells you how much they appreciate you", value: "words" },
          { label: "Gives you their full, undivided attention", value: "time" },
          { label: "Surprises you with thoughtful gifts", value: "gifts" },
          { label: "Does helpful things for you", value: "acts" },
          { label: "Holds you and shows physical affection", value: "touch" },
        ],
      },
      {
        question: "You naturally show love by...",
        options: [
          { label: "Complimenting and encouraging", value: "words" },
          { label: "Spending quality time together", value: "time" },
          { label: "Finding the perfect gift", value: "gifts" },
          { label: "Helping with tasks and chores", value: "acts" },
          { label: "Hugs, kisses, and physical closeness", value: "touch" },
        ],
      },
    ],
  },
];

export default function JourneyPersonality() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [currentAssessment, setCurrentAssessment] = useState<AssessmentType | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [completedAssessments, setCompletedAssessments] = useState<AssessmentType[]>([]);

  const saveAssessmentMutation = useMutation({
    mutationFn: async (data: { type: string; answers: string[] }) => {
      const res = await apiRequest("POST", "/api/personality/save", data);
      return res.json();
    },
    onSuccess: (_, variables) => {
      setCompletedAssessments(prev => [...prev, variables.type as AssessmentType]);
      setCurrentAssessment(null);
      setCurrentQuestion(0);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const completeAllMutation = useMutation({
    mutationFn: async () => {
      const res = await apiRequest("POST", "/api/journey/complete-personality");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey/stage"] });
      setLocation("/journey/reveal");
    },
  });

  const handleAnswer = (value: string) => {
    if (!currentAssessment) return;
    
    const assessment = assessments.find(a => a.id === currentAssessment);
    if (!assessment) return;

    const newAnswers = {
      ...answers,
      [currentAssessment]: [...(answers[currentAssessment] || []), value],
    };
    setAnswers(newAnswers);

    if (currentQuestion < assessment.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else {
      saveAssessmentMutation.mutate({
        type: currentAssessment,
        answers: newAnswers[currentAssessment],
      });
    }
  };

  const startAssessment = (id: AssessmentType) => {
    setCurrentAssessment(id);
    setCurrentQuestion(0);
  };

  const allCompleted = completedAssessments.length === assessments.length;

  if (currentAssessment) {
    const assessment = assessments.find(a => a.id === currentAssessment)!;
    const question = assessment.questions[currentQuestion];
    const Icon = assessment.icon;

    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0A0A0F] to-[#1A1A2F]">
        <div className="p-4 border-b border-[#CD7F32]/10/30">
          <div className="flex items-center gap-3">
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${assessment.color}20` }}
            >
              <Icon className="h-5 w-5" style={{ color: assessment.color }} />
            </div>
            <div>
              <h2 className="font-medium text-white">{assessment.title}</h2>
              <p className="text-xs text-[#A97142]/60">
                Question {currentQuestion + 1} of {assessment.questions.length}
              </p>
            </div>
          </div>
          <div className="mt-3 h-1 bg-[#120808] rounded-full overflow-hidden">
            <div 
              className="h-full transition-all rounded-full"
              style={{ 
                width: `${((currentQuestion + 1) / assessment.questions.length) * 100}%`,
                backgroundColor: assessment.color,
              }}
            />
          </div>
        </div>

        <div className="flex-1 flex flex-col justify-center p-6">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="max-w-md mx-auto w-full"
          >
            <h3 className="text-xl font-display font-bold text-white mb-6 text-center">
              {question.question}
            </h3>
            <div className="space-y-3">
              {question.options.map((option, idx) => (
                <motion.button
                  key={option.value}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  onClick={() => handleAnswer(option.value)}
                  className="w-full p-4 rounded-xl bg-[#120808]/50 hover:bg-[#1a0b0c]/50 border border-[#CD7F32]/15/50 hover:border-[#8B0000]/50 transition-all text-left"
                  style={{ 
                    "--hover-color": assessment.color,
                  } as React.CSSProperties}
                  data-testid={`option-${idx}`}
                >
                  <span className="text-white">{option.label}</span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6 bg-gradient-to-b from-[#0A0A0F] to-[#1A1A2F]">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md mx-auto"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl font-display font-bold text-white mb-2">
            Discover Yourself
          </h1>
          <p className="text-[#A97142]/80 text-sm">
            Saphira uses these insights to match you with compatible souls
          </p>
        </div>

        <div className="space-y-4 mb-8">
          {assessments.map((assessment) => {
            const isCompleted = completedAssessments.includes(assessment.id);
            const Icon = assessment.icon;
            
            return (
              <motion.div
                key={assessment.id}
                whileHover={{ scale: isCompleted ? 1 : 1.02 }}
                whileTap={{ scale: isCompleted ? 1 : 0.98 }}
                onClick={() => !isCompleted && startAssessment(assessment.id)}
                className={`luxury-card p-4 ${isCompleted ? "opacity-60" : "cursor-pointer"}`}
                data-testid={`card-${assessment.id}`}
              >
                <div className="flex items-center gap-4">
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: isCompleted ? "#22c55e20" : `${assessment.color}20` }}
                  >
                    {isCompleted ? (
                      <Check className="h-5 w-5 text-green-400" />
                    ) : (
                      <Icon className="h-5 w-5" style={{ color: assessment.color }} />
                    )}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-white">{assessment.title}</h3>
                    <p className="text-sm text-[#A97142]/80">{assessment.subtitle}</p>
                  </div>
                  {!isCompleted && (
                    <ChevronRight className="h-5 w-5 text-[#A97142]/60" />
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>

        {allCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="text-center mb-4">
              <p className="text-green-400 text-sm flex items-center justify-center gap-2">
                <Check className="h-4 w-4" />
                All assessments complete!
              </p>
            </div>
            <Button
              onClick={() => completeAllMutation.mutate()}
              disabled={completeAllMutation.isPending}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90 py-6 text-lg"
              data-testid="button-continue"
            >
              {completeAllMutation.isPending ? (
                <div className="animate-spin h-5 w-5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <>
                  Continue to Practice Arena
                  <ChevronRight className="h-5 w-5 ml-2" />
                </>
              )}
            </Button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
