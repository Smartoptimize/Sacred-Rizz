import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Check, Loader2, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  QuizQuestion,
  MBTI_QUESTIONS,
  ENNEAGRAM_QUESTIONS,
  LOVE_LANGUAGE_QUESTIONS,
  calculateMBTI,
  calculateEnneagram,
  calculateLoveLanguage,
} from "@shared/quizData";

interface QuizWizardProps {
  framework: "mbti" | "enneagram" | "love_languages";
  onComplete: (result: { primaryType: string; scores: Record<string, number> }) => void;
  onClose: () => void;
}

const QUIZ_CONFIG = {
  mbti: {
    title: "MBTI Personality Test",
    subtitle: "Discover your personality type through 20 questions",
    questions: MBTI_QUESTIONS,
    calculate: calculateMBTI,
    resultPrefix: "Your MBTI type is",
  },
  enneagram: {
    title: "Enneagram Assessment",
    subtitle: "Uncover your core motivations through 27 questions",
    questions: ENNEAGRAM_QUESTIONS,
    calculate: calculateEnneagram,
    resultPrefix: "Your Enneagram type is",
  },
  love_languages: {
    title: "Love Languages Quiz",
    subtitle: "Discover how you give and receive love through 30 questions",
    questions: LOVE_LANGUAGE_QUESTIONS,
    calculate: calculateLoveLanguage,
    resultPrefix: "Your primary love language is",
  },
};

export default function QuizWizard({ framework, onComplete, onClose }: QuizWizardProps) {
  const config = QUIZ_CONFIG[framework];
  const questions = config.questions;
  
  const [currentIndex, setCurrentIndex] = useState(0);
  const [responses, setResponses] = useState<Record<number, 'A' | 'B'>>({});
  const [isComplete, setIsComplete] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [resultName, setResultName] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentQuestion = questions[currentIndex];
  const progress = ((Object.keys(responses).length) / questions.length) * 100;
  const canGoNext = currentIndex < questions.length - 1 && responses[currentQuestion.id];
  const canGoBack = currentIndex > 0;
  const isLastQuestion = currentIndex === questions.length - 1;
  const allAnswered = Object.keys(responses).length === questions.length;

  const handleAnswer = (answer: 'A' | 'B') => {
    setResponses(prev => ({ ...prev, [currentQuestion.id]: answer }));
    
    if (currentIndex < questions.length - 1) {
      setTimeout(() => setCurrentIndex(prev => prev + 1), 300);
    }
  };

  const handleComplete = async () => {
    setIsSubmitting(true);
    
    const scores: Record<string, number> = {};
    
    if (framework === "mbti") {
      const mbtiResult = calculateMBTI(responses);
      setResult(mbtiResult);
      setResultName(mbtiResult);
      scores["E"] = 0; scores["I"] = 0; scores["S"] = 0; scores["N"] = 0;
      scores["T"] = 0; scores["F"] = 0; scores["J"] = 0; scores["P"] = 0;
      MBTI_QUESTIONS.forEach(q => {
        const answer = responses[q.id];
        if (answer && q.scoreA && q.scoreB) {
          if (answer === 'A') scores[q.scoreA]++;
          else scores[q.scoreB]++;
        }
      });
      
      setTimeout(() => {
        setIsComplete(true);
        setIsSubmitting(false);
        onComplete({ primaryType: mbtiResult, scores });
      }, 1000);
    } else if (framework === "enneagram") {
      const ennResult = calculateEnneagram(responses);
      setResult(ennResult.type);
      setResultName(`Type ${ennResult.type}: ${ennResult.name}`);
      ENNEAGRAM_QUESTIONS.forEach(q => {
        if (!scores[q.dimension!]) scores[q.dimension!] = 0;
        if (responses[q.id] === 'A') scores[q.dimension!]++;
      });
      
      setTimeout(() => {
        setIsComplete(true);
        setIsSubmitting(false);
        onComplete({ primaryType: ennResult.type, scores });
      }, 1000);
    } else {
      const llResult = calculateLoveLanguage(responses);
      setResult(llResult.type);
      setResultName(llResult.name);
      scores["words"] = 0; scores["acts"] = 0; scores["gifts"] = 0; scores["time"] = 0; scores["touch"] = 0;
      LOVE_LANGUAGE_QUESTIONS.forEach(q => {
        const answer = responses[q.id];
        if (answer && q.scoreA && q.scoreB) {
          if (answer === 'A') scores[q.scoreA]++;
          else scores[q.scoreB]++;
        }
      });
      
      setTimeout(() => {
        setIsComplete(true);
        setIsSubmitting(false);
        onComplete({ primaryType: llResult.type, scores });
      }, 1000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0505] flex flex-col">
      <div className="absolute inset-0 bg-gradient-to-br from-[#8B0000]/10 via-[#2A0202]/20 to-transparent" />
      
      <div className="relative z-10 flex flex-col h-full">
        <div className="flex items-center justify-between p-4 border-b border-white/10">
          <div>
            <h2 className="text-lg font-semibold text-white">{config.title}</h2>
            <p className="text-sm text-[#A97142]/80">{config.subtitle}</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="text-[#A97142]/80 hover:text-white"
            data-testid="button-close-quiz"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        <div className="px-4 py-3">
          <div className="flex items-center justify-between text-sm text-[#A97142]/80 mb-2">
            <span>Question {currentIndex + 1} of {questions.length}</span>
            <span>{Math.round(progress)}% complete</span>
          </div>
          <Progress value={progress} className="h-2 bg-[#120808]/10" />
        </div>

        <div className="flex-1 flex items-center justify-center px-4 py-8 overflow-y-auto">
          <AnimatePresence mode="wait">
            {!isComplete ? (
              <motion.div
                key={currentIndex}
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -50 }}
                transition={{ duration: 0.3 }}
                className="w-full max-w-lg"
              >
                <div className="text-center mb-8">
                  <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center text-2xl font-bold">
                    {currentIndex + 1}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-semibold text-white leading-relaxed">
                    {currentQuestion.text}
                  </h3>
                </div>

                <div className="space-y-4">
                  <button
                    onClick={() => handleAnswer('A')}
                    className={`w-full p-5 rounded-2xl text-left transition-all duration-200 border-2 ${
                      responses[currentQuestion.id] === 'A'
                        ? 'border-[#8B0000] bg-[#8B0000]/20'
                        : 'border-white/10 bg-[#120808]/5 hover:border-white/30 hover:bg-[#120808]/10'
                    }`}
                    data-testid="button-option-a"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        responses[currentQuestion.id] === 'A'
                          ? 'bg-[#8B0000] text-white'
                          : 'bg-[#120808]/10 text-[#A97142]/80'
                      }`}>
                        A
                      </div>
                      <span className="text-white font-medium">{currentQuestion.optionA}</span>
                    </div>
                  </button>

                  <button
                    onClick={() => handleAnswer('B')}
                    className={`w-full p-5 rounded-2xl text-left transition-all duration-200 border-2 ${
                      responses[currentQuestion.id] === 'B'
                        ? 'border-[#8B0000] bg-[#8B0000]/20'
                        : 'border-white/10 bg-[#120808]/5 hover:border-white/30 hover:bg-[#120808]/10'
                    }`}
                    data-testid="button-option-b"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold ${
                        responses[currentQuestion.id] === 'B'
                          ? 'bg-[#8B0000] text-white'
                          : 'bg-[#120808]/10 text-[#A97142]/80'
                      }`}>
                        B
                      </div>
                      <span className="text-white font-medium">{currentQuestion.optionB}</span>
                    </div>
                  </button>
                </div>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center"
              >
                <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                  <Sparkles className="w-12 h-12 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">
                  {config.resultPrefix}
                </h3>
                <div className="text-4xl font-bold text-glow-strong bg-gradient-to-r from-[#8B0000] to-[#DC143C] bg-clip-text text-transparent mb-4">
                  {resultName}
                </div>
                <p className="text-[#A97142]/80 mb-8">
                  Your results have been saved to your Cosmic Identity profile
                </p>
                <Button
                  onClick={onClose}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                  data-testid="button-finish-quiz"
                >
                  <Check className="w-4 h-4 mr-2" />
                  Done
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {!isComplete && (
          <div className="p-4 border-t border-white/10">
            <div className="flex items-center justify-between max-w-lg mx-auto">
              <Button
                variant="ghost"
                onClick={() => setCurrentIndex(prev => prev - 1)}
                disabled={!canGoBack}
                className="text-[#A97142]/80 hover:text-white"
                data-testid="button-prev-question"
              >
                <ChevronLeft className="w-5 h-5 mr-1" />
                Back
              </Button>

              {isLastQuestion && allAnswered ? (
                <Button
                  onClick={handleComplete}
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404]"
                  data-testid="button-submit-quiz"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  ) : (
                    <Sparkles className="w-4 h-4 mr-2" />
                  )}
                  See My Results
                </Button>
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => setCurrentIndex(prev => prev + 1)}
                  disabled={!canGoNext}
                  className="text-[#A97142]/80 hover:text-white"
                  data-testid="button-next-question"
                >
                  Next
                  <ChevronRight className="w-5 h-5 ml-1" />
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
