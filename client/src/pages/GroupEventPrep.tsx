import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  Users,
  Sparkles,
  ChevronRight,
  Check,
  Shirt,
  Hand,
  MessageCircle,
  Zap,
  Shield,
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

export default function GroupEventPrep() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [stageSaved, setStageSaved] = useState(false);

  const completeStage = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/journey/complete-stage", {
        stage: "group-event-prep",
        xpReward: 50,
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
      id: "dress-group",
      title: "Dressing for Groups",
      description: "Look approachable, not intimidating",
      icon: Shirt,
      duration: "4 min",
      content: [
        "Group events are social, not romantic. Dress to be approachable, not impressive.",
        "Comfort matters more here—you'll be standing, moving, and mingling for hours.",
        "Wear something that invites conversation: a subtle pattern, interesting accessory, or conversation-starter piece.",
        "Match the venue energy. Casual meetup? Relaxed. Networking event? Smart casual.",
        "Avoid overdressing—it can create distance in casual group settings.",
      ],
      tips: [
        "Choose clothes you can move freely in",
        "Layers help you adapt to different temperatures",
        "Wear comfortable shoes—you'll be on your feet",
        "A watch or unique accessory gives people something to comment on",
        "Keep cologne/perfume subtle—you'll be close to many people",
      ],
    },
    {
      id: "body-language-group",
      title: "Open Body Language",
      description: "Signal that you're approachable",
      icon: Hand,
      duration: "5 min",
      content: [
        "In groups, your body language broadcasts whether you're open to connection.",
        "Stand with open posture—uncrossed arms, visible hands, relaxed shoulders.",
        "Position yourself at the edge of groups, not with your back to the room.",
        "Make brief eye contact and smile at people passing by—it invites approach.",
        "When talking to someone, angle your body slightly open to welcome others to join.",
      ],
      tips: [
        "Don't check your phone constantly—it signals unavailability",
        "Face the room, not the wall or your friend group",
        "Nodding and reacting visibly makes you look engaged",
        "If you're nervous, hold a drink—it gives your hands something to do",
        "Take up comfortable space—shrinking signals insecurity",
      ],
    },
    {
      id: "mingling",
      title: "The Art of Mingling",
      description: "Move between conversations naturally",
      icon: Users,
      duration: "6 min",
      content: [
        "Mingling is about breadth, not depth. Your goal is to meet many people briefly.",
        "Enter conversations by standing nearby and making eye contact. Wait for a natural pause.",
        "Introduce yourself simply: 'Hi, I'm [name]. How do you know the host?' or 'What brings you here?'",
        "Don't monopolize anyone. After 5-10 minutes, gracefully exit: 'I'm going to grab a drink—great meeting you!'",
        "It's okay to revisit people later. 'Hey, we met earlier—how's your night going?'",
      ],
      tips: [
        "Set a goal: meet 5 new people tonight",
        "Remember names by repeating them: 'Nice to meet you, Sarah'",
        "Ask questions about them—people love talking about themselves",
        "Have a few go-to stories ready if asked about yourself",
        "If a conversation dies, it's okay to smile and move on",
      ],
    },
    {
      id: "energy-management",
      title: "Energy Management",
      description: "Stay present without burning out",
      icon: Zap,
      duration: "4 min",
      content: [
        "Group events are energetically demanding. Pace yourself to last the whole event.",
        "Take breaks. It's okay to step outside, use the restroom, or find a quiet corner.",
        "Eat before or early in the event—alcohol and hunger make you tired faster.",
        "Notice when you're fading and take a breather rather than pushing through.",
        "Quality connections > quantity. A few good conversations beat forced mingling.",
      ],
      tips: [
        "Arrive slightly early when it's less overwhelming",
        "Find a quiet spot to recharge if needed",
        "Stay hydrated—water between drinks",
        "Leave before you're exhausted—exit on a high note",
        "It's okay to leave early if you've made good connections",
      ],
    },
    {
      id: "grounding-group",
      title: "Grounding in Crowds",
      description: "Stay calm when overwhelmed",
      icon: Wind,
      duration: "4 min",
      content: [
        "Crowds can trigger anxiety. Having grounding techniques ready helps you stay present.",
        "Before entering: take 3 deep breaths, roll your shoulders back, and set an intention.",
        "If overwhelmed: feel your feet on the ground, notice 5 things you can see.",
        "Remember: everyone is focused on themselves. No one is watching you as closely as you think.",
        "You belong here. You were invited or chose to come. Own your presence.",
      ],
      tips: [
        "Splash cold water on your wrists in the restroom to reset",
        "Step outside for fresh air if it gets too intense",
        "Find one friendly face and start there",
        "Remind yourself: 'I can leave anytime I want'",
        "Focus on being curious about others, not impressive to them",
      ],
    },
    {
      id: "follow-up",
      title: "Following Up After",
      description: "Turn connections into relationships",
      icon: MessageCircle,
      duration: "3 min",
      content: [
        "The event is just the beginning. Real connection happens in the follow-up.",
        "Exchange contact info with people you genuinely connected with before leaving.",
        "Send a message within 24-48 hours: 'Great meeting you at [event]. Loved our chat about [topic].'",
        "Suggest a specific next step if appropriate: coffee, another event, a shared interest.",
        "Don't wait for them to reach out. Taking initiative shows confidence.",
      ],
      tips: [
        "Take notes after the event about who you met",
        "Connect on social media while faces are fresh",
        "Reference something specific from your conversation",
        "Keep first follow-up messages short and warm",
        "It's okay if not everyone responds—focus on those who do",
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
            <Users className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Group Event Prep
          </h1>
          <p className="text-muted-foreground">
            Prepare for in-person group settings with Saphira's coaching
          </p>
          <p className="text-sm text-muted-foreground/70 mt-2">
            This is for group events—not dates. Focus on socializing and making friends.
          </p>
        </div>

        <SaphiraCheckIn 
          intent="group-event-prep"
          title="Pre-Event Check-in"
          description="Talk with Saphira about the event you're attending for personalized advice."
        />

        <Card className="mb-6 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border-orange-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Progress</span>
              <span className="text-sm text-muted-foreground">
                {completedCount} of {modules.length} modules
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {allCompleted && (
              <p className="text-sm text-orange-400 mt-2 flex items-center gap-1">
                <Check className="h-4 w-4" />
                You're ready for your Group Event!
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-orange-500 to-amber-600 flex items-center justify-center">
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
                        <div className="w-6 h-6 rounded-full bg-orange-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-orange-400">{i + 1}</span>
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
                          <Check className="h-4 w-4 text-orange-400 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleCompleteModule(activeModuleData.id)}
                    className="w-full bg-gradient-to-r from-orange-500 to-amber-600"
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
                      className={`cursor-pointer transition-all hover:border-orange-500/50 ${
                        isCompleted ? "border-orange-500/30 bg-orange-500/5" : ""
                      }`}
                      onClick={() => setActiveModule(module.id)}
                      data-testid={`module-card-${module.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? "bg-orange-500"
                                : "bg-gradient-to-br from-orange-500/20 to-amber-600/20"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-6 w-6 text-white" />
                            ) : (
                              <module.icon className="h-6 w-6 text-orange-400" />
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
            <Card className="bg-gradient-to-r from-[#F04D98]/10 to-purple-600/10 border-[#F04D98]/30">
              <CardContent className="p-6 text-center">
                <Sparkles className="h-8 w-8 text-[#F04D98] mx-auto mb-3" />
                <h3 className="text-lg font-bold mb-2">You're Ready!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Time to attend a group event and put these skills into practice.
                </p>
                <Link href="/journey/group-event">
                  <Button className="bg-gradient-to-r from-[#F04D98] to-purple-600">
                    Find a Group Event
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
