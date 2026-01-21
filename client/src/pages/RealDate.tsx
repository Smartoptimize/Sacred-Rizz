import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { apiRequest } from "@/lib/queryClient";
import {
  MapPin,
  Heart,
  Calendar,
  Check,
  ChevronRight,
  Sparkles,
  Star,
  Trophy,
  MessageCircle,
  ThumbsUp,
  ThumbsDown,
  Flame,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";

interface DateReflection {
  attended: boolean;
  howItWent: "amazing" | "good" | "okay" | "awkward" | null;
  bestMoment: string;
  whatLearned: string;
  wouldSeeAgain: boolean | null;
  chemistry: number;
}

export default function RealDate() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCheckin, setShowCheckin] = useState(false);
  const [reflection, setReflection] = useState<Partial<DateReflection>>({});
  const [submitted, setSubmitted] = useState(false);

  const completeStage = useMutation({
    mutationFn: async (xpAmount: number) => {
      return apiRequest("POST", "/api/journey/complete-stage", {
        stage: "real-date",
        xpReward: xpAmount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey/stage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const handleCheckin = () => {
    setShowCheckin(true);
  };

  const handleSubmitReflection = () => {
    const xpEarned = reflection.howItWent === "amazing" ? 300 : 
                     reflection.howItWent === "good" ? 250 : 200;
    completeStage.mutate(xpEarned);
    setSubmitted(true);
  };

  if (submitted) {
    const xpEarned = reflection.howItWent === "amazing" ? 300 : 
                     reflection.howItWent === "good" ? 250 : 200;
    
    return (
      <div className="min-h-screen p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-2xl mx-auto"
        >
          <Card className="bg-gradient-to-br from-[#F04D98]/20 to-purple-600/20 border-[#F04D98]/30">
            <CardContent className="p-8 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center"
              >
                <Trophy className="h-10 w-10 text-white" />
              </motion.div>
              
              <h1 className="text-2xl font-bold mb-2">Incredible Achievement!</h1>
              <p className="text-muted-foreground mb-6">
                You've completed the entire Sacred Rizz journey. From practicing with 
                AI to going on a real date—you did it!
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background/50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-[#F04D98]">+{xpEarned}</p>
                  <p className="text-sm text-muted-foreground">XP Earned</p>
                </div>
                <div className="bg-background/50 rounded-lg p-4">
                  <div className="flex justify-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= (reflection.chemistry || 0)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-muted-foreground"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-1">Chemistry</p>
                </div>
              </div>

              <div className="bg-background/30 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#F04D98]" />
                  Saphira's Message
                </h3>
                <p className="text-sm text-muted-foreground">
                  {reflection.howItWent === "amazing" || reflection.howItWent === "good" ? (
                    <>
                      Look at you! You showed up, you were present, and you connected. 
                      That chemistry you felt? That's real. That's you being authentically 
                      magnetic. Whether this leads to more dates or not, you've proven 
                      something important: you can do this. I'm so proud of you.
                    </>
                  ) : (
                    <>
                      Every date teaches us something. The fact that you showed up, 
                      put yourself out there, and stayed present—that takes courage. 
                      Not every connection becomes a relationship, but every experience 
                      becomes wisdom. You're growing, and that's what matters.
                    </>
                  )}
                </p>
              </div>

              {reflection.wouldSeeAgain && (
                <div className="bg-green-500/10 border border-green-500/30 rounded-lg p-4 mb-6">
                  <Flame className="h-6 w-6 text-green-400 mx-auto mb-2" />
                  <p className="text-sm text-green-400">
                    You want to see them again! Remember: Be direct, suggest a 
                    specific second date, and don't wait too long to reach out.
                  </p>
                </div>
              )}

              <Link href="/journey">
                <Button className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600">
                  Back to Journey
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>

              <p className="text-xs text-muted-foreground mt-4">
                You can always return to earlier stages to practice and prepare for your next date.
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (showCheckin) {
    return (
      <div className="min-h-screen p-4 sm:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto"
        >
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Date Debrief</h1>
            <p className="text-muted-foreground">
              Tell Saphira how your date went
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Did you go on your date?
                </label>
                <div className="flex gap-3">
                  <Button
                    variant={reflection.attended === true ? "default" : "outline"}
                    onClick={() => setReflection({ ...reflection, attended: true })}
                    className={reflection.attended === true ? "bg-green-500" : ""}
                    data-testid="attended-yes"
                  >
                    Yes!
                  </Button>
                  <Button
                    variant={reflection.attended === false ? "default" : "outline"}
                    onClick={() => setReflection({ ...reflection, attended: false })}
                    data-testid="attended-no"
                  >
                    Not yet
                  </Button>
                </div>
              </div>

              {reflection.attended && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  className="space-y-6"
                >
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      How did it go overall?
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { value: "amazing", label: "Amazing!", emoji: "🔥" },
                        { value: "good", label: "Good", emoji: "😊" },
                        { value: "okay", label: "Okay", emoji: "😐" },
                        { value: "awkward", label: "Awkward", emoji: "😅" },
                      ].map((option) => (
                        <Button
                          key={option.value}
                          variant={reflection.howItWent === option.value ? "default" : "outline"}
                          onClick={() =>
                            setReflection({ ...reflection, howItWent: option.value as any })
                          }
                          className={
                            reflection.howItWent === option.value
                              ? "bg-[#F04D98]"
                              : ""
                          }
                          data-testid={`how-${option.value}`}
                        >
                          {option.emoji} {option.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Rate the chemistry (1-5)
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 4, 5].map((num) => (
                        <Button
                          key={num}
                          variant={reflection.chemistry === num ? "default" : "outline"}
                          size="icon"
                          onClick={() => setReflection({ ...reflection, chemistry: num })}
                          className={reflection.chemistry === num ? "bg-yellow-500" : ""}
                          data-testid={`chemistry-${num}`}
                        >
                          <Star
                            className={`h-5 w-5 ${
                              reflection.chemistry && reflection.chemistry >= num
                                ? "fill-current"
                                : ""
                            }`}
                          />
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What was the best moment?
                    </label>
                    <textarea
                      className="w-full p-3 rounded-lg bg-muted/50 border border-border focus:border-[#F04D98] focus:outline-none resize-none"
                      rows={3}
                      placeholder="e.g., When we both laughed at the same thing..."
                      value={reflection.bestMoment || ""}
                      onChange={(e) =>
                        setReflection({ ...reflection, bestMoment: e.target.value })
                      }
                      data-testid="best-moment"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What did you learn about yourself?
                    </label>
                    <textarea
                      className="w-full p-3 rounded-lg bg-muted/50 border border-border focus:border-[#F04D98] focus:outline-none resize-none"
                      rows={3}
                      placeholder="e.g., I realized I'm actually pretty good at..."
                      value={reflection.whatLearned || ""}
                      onChange={(e) =>
                        setReflection({ ...reflection, whatLearned: e.target.value })
                      }
                      data-testid="what-learned"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Would you want to see them again?
                    </label>
                    <div className="flex gap-3">
                      <Button
                        variant={reflection.wouldSeeAgain === true ? "default" : "outline"}
                        onClick={() => setReflection({ ...reflection, wouldSeeAgain: true })}
                        className={reflection.wouldSeeAgain === true ? "bg-green-500" : ""}
                        data-testid="again-yes"
                      >
                        <ThumbsUp className="mr-2 h-4 w-4" />
                        Yes!
                      </Button>
                      <Button
                        variant={reflection.wouldSeeAgain === false ? "default" : "outline"}
                        onClick={() => setReflection({ ...reflection, wouldSeeAgain: false })}
                        data-testid="again-no"
                      >
                        <ThumbsDown className="mr-2 h-4 w-4" />
                        Not really
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleSubmitReflection}
                    className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600"
                    disabled={!reflection.howItWent || !reflection.chemistry}
                    data-testid="submit-reflection"
                  >
                    Complete Debrief
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </motion.div>
              )}

              {reflection.attended === false && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center py-4"
                >
                  <p className="text-muted-foreground mb-4">
                    No rush! When you've gone on your date, come back here to debrief with Saphira.
                  </p>
                  <Link href="/journey">
                    <Button variant="outline">
                      Back to Journey
                      <ChevronRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                </motion.div>
              )}
            </CardContent>
          </Card>

          <div className="mt-4 text-center">
            <button
              onClick={() => setShowCheckin(false)}
              className="text-sm text-muted-foreground hover:text-foreground"
            >
              ← Back
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center">
            <MapPin className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Real Date</h1>
          <p className="text-muted-foreground">
            Your in-person 1-on-1 date—this is what you've been practicing for
          </p>
        </div>

        <Card className="mb-6 bg-gradient-to-r from-[#F04D98]/10 to-purple-500/10 border-[#F04D98]/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-[#F04D98] mt-0.5" />
              <div>
                <p className="text-sm font-medium">Saphira Believes in You</p>
                <p className="text-sm text-muted-foreground mt-1">
                  You've done the work. You've practiced with AI, connected with 
                  real people online, navigated group settings, and prepared 
                  intentionally. Trust yourself. Be present. Enjoy the connection.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 mb-8">
          <h2 className="font-semibold text-lg">Before Your Date</h2>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <Check className="h-4 w-4 text-rose-400" />
                </div>
                <div>
                  <h3 className="font-medium">Review Your Prep</h3>
                  <p className="text-sm text-muted-foreground">
                    Revisit the Real Date Prep modules for a quick refresher
                  </p>
                  <Link href="/journey/date-prep">
                    <Button variant="link" className="p-0 h-auto text-[#F04D98]">
                      Go to Date Prep →
                    </Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="h-4 w-4 text-rose-400" />
                </div>
                <div>
                  <h3 className="font-medium">Quick Reminders</h3>
                  <ul className="text-sm text-muted-foreground mt-1 space-y-1">
                    <li>• Arrive 5 minutes early</li>
                    <li>• Put your phone away</li>
                    <li>• Be curious, not impressive</li>
                    <li>• Breathe, smile, have fun</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mb-6 border-dashed border-2 border-[#F04D98]/30">
          <CardContent className="p-6 text-center">
            <Heart className="h-8 w-8 text-[#F04D98] mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Been on Your Date?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Debrief with Saphira to track your progress and earn XP
            </p>
            <Button
              onClick={handleCheckin}
              className="bg-gradient-to-r from-[#F04D98] to-purple-600"
              data-testid="debrief-button"
            >
              Start Debrief
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <div className="text-center">
          <Link href="/journey">
            <Button variant="ghost" className="text-muted-foreground">
              ← Back to Journey
            </Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
