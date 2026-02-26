import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  MessageCircle,
  Ear,
  Users,
  Sparkles,
  ChevronRight,
  Check,
  Play,
  Clock,
  Lightbulb,
  Heart,
  Volume2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import SaphiraCheckIn from "@/components/SaphiraCheckIn";

interface PracticeModule {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  duration: string;
  content: string[];
  exercises: string[];
}

export default function WatchPartyPractice() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());
  const [stageSaved, setStageSaved] = useState(false);

  const completeStage = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/journey/complete-stage", {
        stage: "watch-prep",
        xpReward: 50,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey/stage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setStageSaved(true);
    },
  });

  const modules: PracticeModule[] = [
    {
      id: "active-listening",
      title: "Active Listening",
      description: "Be fully present when others speak",
      icon: Ear,
      duration: "5 min",
      content: [
        "In group settings, the best conversationalists are often the best listeners.",
        "Active listening means giving full attention—not just waiting for your turn to speak.",
        "Show you're listening: nod, react naturally, and make brief sounds of acknowledgment.",
        "Remember details others share. Referencing them later shows you genuinely care.",
        "Don't interrupt. Let people finish their thoughts before responding.",
      ],
      exercises: [
        "Practice summarizing what someone said before adding your own point",
        "Count to 2 after someone finishes before you respond",
        "Notice when you're planning your response instead of listening",
        "Ask follow-up questions based on what they shared",
      ],
    },
    {
      id: "group-dynamics",
      title: "Group Dynamics",
      description: "Navigate conversations with multiple people",
      icon: Users,
      duration: "6 min",
      content: [
        "Group conversations have a different rhythm than one-on-one. Learn to read the room.",
        "Don't try to dominate. The goal is contribution, not control.",
        "Include quieter people by asking their opinion or redirecting attention to them.",
        "Build on what others say rather than changing the topic abruptly.",
        "Know when to step back. Comfortable silence in groups shows confidence.",
      ],
      exercises: [
        "Practice saying 'What do you think?' to someone who hasn't spoken",
        "Try the 'Yes, and...' technique to build on others' ideas",
        "Notice the group energy and match your volume/pace to it",
        "If you notice someone being talked over, help redirect attention back to them",
      ],
    },
    {
      id: "shared-experience",
      title: "Shared Experience Comments",
      description: "Connect through what you're watching together",
      icon: Play,
      duration: "5 min",
      content: [
        "Watch parties are about shared experience. Use what you're watching as fuel for connection.",
        "React authentically. If something's funny, laugh. If it's surprising, say so.",
        "Make observations that invite others to respond: 'Did you notice...' or 'I wonder if...'",
        "Avoid monologuing about your own interpretations. Keep comments brief and open.",
        "Reference something someone else said earlier about the content.",
      ],
      exercises: [
        "Practice making a comment that ends with a question",
        "Share a genuine reaction rather than an 'expert' opinion",
        "Notice what others are reacting to and connect with that",
        "Try relating something in the content to a shared experience or question",
      ],
    },
    {
      id: "timing-rhythm",
      title: "Timing & Rhythm",
      description: "Know when to speak and when to listen",
      icon: Clock,
      duration: "4 min",
      content: [
        "Good timing in group conversation is like dancing—you find the rhythm together.",
        "Don't speak during tense or important moments in what you're watching.",
        "Natural pauses are opportunities. During transitions or credits is a good time to chat.",
        "If multiple people start talking, gracefully yield sometimes. It shows awareness.",
        "Match the energy of the moment. Quiet reflection after emotional scenes, excitement after action.",
      ],
      exercises: [
        "Practice noticing natural conversation breaks before speaking",
        "If you and someone else start talking at the same time, let them go first occasionally",
        "Try commenting during a scene transition rather than during the scene",
        "Notice when the group energy shifts and adjust your contributions",
      ],
    },
    {
      id: "authentic-engagement",
      title: "Authentic Engagement",
      description: "Be yourself in group settings",
      icon: Heart,
      duration: "5 min",
      content: [
        "The goal isn't to perform. It's to be genuinely present with others.",
        "Share your real reactions, even if they're different from the group's.",
        "It's okay to not have an opinion on everything. 'I'm not sure' is valid.",
        "Vulnerability creates connection. Share what genuinely moves or confuses you.",
        "Enjoy the company. Your enjoyment is contagious and makes others comfortable.",
      ],
      exercises: [
        "Practice saying 'I don't know much about this, but...'",
        "Share a genuine emotional reaction to something you're watching",
        "Ask a question you're actually curious about, not one that sounds smart",
        "Focus on having fun rather than making an impression",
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Watch Party Prep
          </h1>
          <p className="text-muted-foreground">
            Saphira's tips for group watch behavior
          </p>
        </div>

        <SaphiraCheckIn 
          intent="watch-party-prep"
          title="Pre-Watch Party Check-in"
          description="Talk with Saphira about your upcoming watch party for personalized tips."
        />

        <Card className="mb-6 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border-blue-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <Sparkles className="h-5 w-5 text-blue-400" />
              <p className="text-sm">
                Get ready for your Watch Together session. These tips focus on 
                conversation, listening, and authentic engagement in group video settings.
              </p>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Progress</span>
              <span className="text-sm text-muted-foreground">
                {completedCount} of {modules.length} modules
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {allCompleted && (
              <p className="text-sm text-blue-400 mt-2 flex items-center gap-1">
                <Check className="h-4 w-4" />
                You're ready for your Watch Party!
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center">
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
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Lightbulb className="h-5 w-5 text-blue-400" />
                      Key Insights
                    </h3>
                    {activeModuleData.content.map((item, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="flex gap-3"
                      >
                        <div className="w-6 h-6 rounded-full bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-blue-400">{i + 1}</span>
                        </div>
                        <p className="text-sm leading-relaxed">{item}</p>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-4 mb-8">
                    <h3 className="font-semibold text-lg flex items-center gap-2">
                      <Volume2 className="h-5 w-5 text-indigo-400" />
                      Practice Exercises
                    </h3>
                    <div className="grid gap-2">
                      {activeModuleData.exercises.map((exercise, i) => (
                        <motion.div
                          key={i}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 0.5 + i * 0.05 }}
                          className="flex items-start gap-2 text-sm bg-muted/30 rounded-lg p-3"
                        >
                          <div className="w-5 h-5 rounded-full bg-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs text-indigo-400">{i + 1}</span>
                          </div>
                          <span>{exercise}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleCompleteModule(activeModuleData.id)}
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600"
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
                      className={`cursor-pointer transition-all hover:border-blue-500/50 ${
                        isCompleted ? "border-blue-500/30 bg-blue-500/5" : ""
                      }`}
                      onClick={() => setActiveModule(module.id)}
                      data-testid={`module-card-${module.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-full flex items-center justify-center ${
                              isCompleted
                                ? "bg-blue-500"
                                : "bg-gradient-to-br from-blue-500/20 to-indigo-600/20"
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="h-6 w-6 text-white" />
                            ) : (
                              <module.icon className="h-6 w-6 text-blue-400" />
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
                <h3 className="text-lg font-bold mb-2">Ready for Watch Together!</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You've mastered the art of group conversation. Time to join a 
                  Watch Together session and put these skills into practice.
                </p>
                <Link href="/watch">
                  <Button className="bg-gradient-to-r from-[#F04D98] to-purple-600">
                    Join Watch Together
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
