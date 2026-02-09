import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  HeartHandshake,
  Sparkles,
  ChevronRight,
  Check,
  Shirt,
  Hand,
  MessageCircle,
  MapPin,
  Clock,
  Heart,
  Zap,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import SaphiraCheckIn from "@/components/SaphiraCheckIn";

interface CoachingModule {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  duration: string;
  content: string[];
  tips: string[];
}

export default function DatePrep() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [stageSaved, setStageSaved] = useState(false);

  const completeStage = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/journey/complete-stage", {
        stage: "date-prep",
        xpReward: 75,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey/stage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setStageSaved(true);
    },
  });

  const modules: CoachingModule[] = [
    {
      id: "date-outfit",
      title: "Dressing for a Date",
      description: "Look your best while feeling comfortable",
      icon: Shirt,
      duration: "5 min",
      content: [
        "This is a 1-on-1 date—you want to look intentional and attractive, not overdressed.",
        "Choose an outfit that makes YOU feel confident. When you feel good, you project confidence.",
        "Dress appropriately for the venue but add one element that shows personality.",
        "Fit matters more than brand. Well-fitting basics beat ill-fitting designer clothes.",
        "Grooming matters: fresh haircut, clean nails, subtle fragrance. Details signal care.",
      ],
      tips: [
        "Try on your outfit the day before to avoid last-minute stress",
        "Choose clothes you can move comfortably in",
        "Wear a color that complements your skin tone",
        "Avoid wearing something brand new—you want to feel like yourself",
        "Light fragrance only—not everyone likes strong scents",
      ],
    },
    {
      id: "date-mindset",
      title: "Pre-Date Mindset",
      description: "Get in the right headspace",
      icon: Zap,
      duration: "4 min",
      content: [
        "Your mindset before the date affects everything. Approach it with curiosity, not pressure.",
        "Reframe the goal: You're not trying to impress them. You're discovering if you're compatible.",
        "They're probably nervous too. Being warm and calm helps both of you relax.",
        "Expect nothing, enjoy everything. The best dates happen when you're present, not performing.",
        "You've practiced for this. Trust your preparation and let yourself be natural.",
      ],
      tips: [
        "Do something calming beforehand: music, a walk, deep breathing",
        "Remind yourself: 'I'm enough exactly as I am'",
        "Visualize the date going well—your brain responds to positive imagery",
        "Eat something light so you're not hungry or sluggish",
        "Arrive 5 minutes early to settle your nerves",
      ],
    },
    {
      id: "date-conversation",
      title: "Date Conversation",
      description: "Connect through meaningful dialogue",
      icon: MessageCircle,
      duration: "6 min",
      content: [
        "Great date conversation feels like play, not an interview. Be curious and share authentically.",
        "Ask questions that reveal character: 'What made you excited this week?' over 'What do you do?'",
        "Share vulnerably but appropriately. First dates are for connection, not therapy.",
        "Listen more than you talk. Show genuine interest in their answers.",
        "Don't be afraid of flirtation. Playful teasing and compliments create chemistry.",
      ],
      tips: [
        "Have 3-4 conversation topics ready, but don't force them",
        "Reference something from their profile or previous conversations",
        "Use their name occasionally—it creates intimacy",
        "If there's silence, smile and say 'I'm enjoying this'",
        "Compliment something they chose, not just appearance: 'I love that jacket'",
      ],
    },
    {
      id: "date-body-language",
      title: "Romantic Body Language",
      description: "Signal interest without words",
      icon: Hand,
      duration: "5 min",
      content: [
        "On a date, body language creates chemistry. Open, engaged, and slightly forward signals interest.",
        "Lean in when they're talking. It shows you're captivated by them.",
        "Eye contact is powerful. Hold it slightly longer than usual, then look away with a smile.",
        "Mirror their energy. If they lean back, you can too. This builds subconscious rapport.",
        "Light, appropriate touch can escalate connection: brief arm touch, guiding them through a door.",
      ],
      tips: [
        "Sit at a 45-degree angle rather than directly across—it's less confrontational",
        "Uncross your arms and keep your body open toward them",
        "Smile genuinely—it's the most attractive thing you can do",
        "Watch for their interest signals: leaning in, playing with hair, touching you",
        "Match their energy—don't come on too strong if they're reserved",
      ],
    },
    {
      id: "date-venue",
      title: "Venue & Logistics",
      description: "Set the stage for success",
      icon: MapPin,
      duration: "4 min",
      content: [
        "Where you go matters. Choose somewhere you're comfortable that allows conversation.",
        "First date rule: Keep it simple. Coffee, drinks, or a walk beats elaborate dinner.",
        "Choose somewhere with moderate noise—quiet enough to talk, busy enough to feel alive.",
        "Have a backup plan. If the first spot is crowded, know where else you could go.",
        "Plan timing that allows for extension. Meeting at 7pm gives room to continue if it's going well.",
      ],
      tips: [
        "Scout the venue beforehand if possible",
        "Know where to park or how to get there",
        "Pick a place near other options to extend the date naturally",
        "Arrive first and get a good seat",
        "Have the bartender/server's name—it shows social competence",
      ],
    },
    {
      id: "date-nerves",
      title: "Managing Nerves",
      description: "Stay calm when it matters",
      icon: Wind,
      duration: "4 min",
      content: [
        "Nerves before a date are normal—they mean you care. The goal is regulation, not elimination.",
        "Before leaving: 4-7-8 breathing. Inhale for 4, hold for 7, exhale for 8. Repeat 3 times.",
        "Power pose for 2 minutes in private: hands on hips, chest open. It changes your hormones.",
        "Splash cold water on your wrists and neck—it activates your parasympathetic system.",
        "Remember: You've already practiced. This is just the next conversation. You've got this.",
      ],
      tips: [
        "Limit caffeine beforehand if you're anxiety-prone",
        "Clench and release your toes to release tension invisibly",
        "Focus on making THEM comfortable—it takes focus off yourself",
        "Remind yourself they swiped right too—they want this to go well",
        "Worst case? You have a story. Best case? A connection. Either way, you win.",
      ],
    },
    {
      id: "date-ending",
      title: "Ending the Date Well",
      description: "Leave them wanting more",
      icon: Heart,
      duration: "4 min",
      content: [
        "How you end the date matters as much as how it went. Leave on a high note.",
        "End slightly before you're ready to. Leaving them wanting more is better than overstaying.",
        "Be direct about interest: 'I had a great time. I'd love to do this again.'",
        "If you want to see them again, suggest a specific next activity, not just 'let's hang out.'",
        "A warm, confident goodbye creates lasting impression. Smile, make eye contact, say their name.",
      ],
      tips: [
        "Watch for signs they're ready to end: checking phone, looking around",
        "Offer to walk them to their car or transportation",
        "If chemistry is strong and mutual, a brief kiss is appropriate",
        "Send a follow-up text within a few hours: 'I had a great time tonight'",
        "Don't play games. If you liked them, say so.",
      ],
    },
  ];

  const completedCount = completedModules.size;
  const progress = (completedCount / modules.length) * 100;
  const allCompleted = completedCount === modules.length;

  useEffect(() => {
    if (allCompleted && !stageSaved && !completeStage.isPending) {
      completeStage.mutate();
    }
  }, [allCompleted, stageSaved]);

  const handleCompleteModule = (moduleId: string) => {
    setCompletedModules((prev) => new Set(Array.from(prev).concat(moduleId)));
    setActiveModule(null);
  };

  const activeModuleData = modules.find((m) => m.id === activeModule);

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
            <HeartHandshake className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Real Date Prep
          </h1>
          <p className="text-muted-foreground">
            Saphira's complete guide to your 1-on-1 date
          </p>
          <p className="text-sm text-muted-foreground/70 mt-2">
            This is it—your real in-person date. You've been preparing for this moment.
          </p>
        </div>

        <SaphiraCheckIn 
          intent="real-date-prep"
          title="Pre-Date Check-in with Saphira"
          description="Get personalized coaching from Saphira before your date."
        />

        <Card className="mb-6 bg-gradient-to-r from-indigo-500/10 to-indigo-500/10 border-indigo-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Progress</span>
              <span className="text-sm text-muted-foreground">
                {completedCount} of {modules.length} modules
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {allCompleted && (
              <p className="text-sm text-indigo-400 mt-2 flex items-center gap-1">
                <Check className="h-4 w-4" />
                You're ready for your Real Date!
              </p>
            )}
          </CardContent>
        </Card>

        <AnimatePresence mode="wait">
          {activeModule && activeModuleData ? (
            <motion.div
              key="module-detail"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <Card className="mb-4">
                <CardContent className="p-6">
                  <button
                    onClick={() => setActiveModule(null)}
                    className="text-sm text-muted-foreground hover:text-foreground mb-4 flex items-center gap-1"
                    data-testid="back-button"
                  >
                    ← Back to modules
                  </button>

                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center">
                      <activeModuleData.icon className="h-6 w-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold">{activeModuleData.title}</h2>
                      <p className="text-sm text-muted-foreground">
                        {activeModuleData.duration} read
                      </p>
                    </div>
                  </div>

                  <div className="space-y-4 mb-8">
                    <h3 className="font-semibold text-lg">Key Insights</h3>
                    {activeModuleData.content.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex gap-3"
                      >
                        <div className="w-6 h-6 rounded-full bg-indigo-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-indigo-400">{i + 1}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{item}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-4 mb-8">
                    <h3 className="font-semibold text-lg">Quick Tips</h3>
                    <div className="grid gap-2">
                      {activeModuleData.tips.map((tip, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + i * 0.05 }}
                          className="flex items-start gap-2 text-sm bg-muted/30 rounded-lg p-3"
                        >
                          <Check className="h-4 w-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleCompleteModule(activeModuleData.id)}
                    className="w-full bg-gradient-to-r from-indigo-500 to-indigo-600"
                    disabled={completedModules.has(activeModuleData.id)}
                    data-testid={`complete-module-${activeModuleData.id}`}
                  >
                    {completedModules.has(activeModuleData.id) ? (
                      <>
                        <Check className="mr-2 h-4 w-4" />
                        Completed
                      </>
                    ) : (
                      <>
                        Mark as Complete
                        <ChevronRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              key="module-list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-3"
            >
              {modules.map((module, index) => {
                const isCompleted = completedModules.has(module.id);
                return (
                  <motion.div
                    key={module.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      className={`cursor-pointer transition-all hover:border-indigo-500/50 ${
                        isCompleted ? "border-indigo-500/30 bg-indigo-500/5" : ""
                      }`}
                      onClick={() => setActiveModule(module.id)}
                      data-testid={`module-card-${module.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? "bg-indigo-500"
                                : "bg-gradient-to-br from-indigo-500/20 to-indigo-600/20"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-6 w-6 text-white" />
                            ) : (
                              <module.icon className="h-6 w-6 text-indigo-400" />
                            )}
                          </div>
                          <div className="flex-1">
                            <h3 className="font-semibold">{module.title}</h3>
                            <p className="text-sm text-muted-foreground">
                              {module.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">
                              {module.duration}
                            </span>
                            <ChevronRight className="h-5 w-5 text-muted-foreground" />
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>

        {allCompleted && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8"
          >
            <Card className="bg-gradient-to-r from-[#6366F1]/10 to-blue-600/10 border-[#6366F1]/30">
              <CardContent className="p-6 text-center">
                <Sparkles className="h-8 w-8 text-[#6366F1] mx-auto mb-3" />
                <h3 className="text-lg font-bold mb-2">You're Ready!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Go on your date and come back to check in with Saphira afterward.
                </p>
                <Link href="/journey/real-date">
                  <Button className="bg-gradient-to-r from-[#6366F1] to-blue-600">
                    Go to Real Date
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </motion.div>
        )}

        <div className="mt-8 text-center">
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
