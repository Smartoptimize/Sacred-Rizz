import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "wouter";
import {
  Shirt,
  Users,
  Brain,
  Heart,
  Sparkles,
  ChevronRight,
  Check,
  Lock,
  Play,
  MessageCircle,
  Eye,
  Hand,
  Wind,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";

interface CoachingModule {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  duration: string;
  content: string[];
  tips: string[];
  completed: boolean;
}

export default function RealWorldReadiness() {
  const { user } = useAuth();
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [completedModules, setCompletedModules] = useState<Set<string>>(new Set());

  const modules: CoachingModule[] = [
    {
      id: "dress",
      title: "How to Dress",
      description: "Present yourself with intention",
      icon: Shirt,
      duration: "5 min",
      completed: completedModules.has("dress"),
      content: [
        "Your clothes communicate before you speak. They signal self-respect, awareness, and intentionality.",
        "The goal isn't to impress—it's to feel grounded and comfortable in your own skin.",
        "Choose clothes that fit well. Loose or too-tight clothing creates subconscious discomfort.",
        "Dress one level above the venue. Coffee date? Clean casual. Dinner? Smart casual.",
        "Colors matter: Earth tones convey warmth. Blues create trust. Black suggests confidence.",
      ],
      tips: [
        "Prepare your outfit the night before to reduce decision fatigue",
        "Wear something that makes you feel confident, not just fashionable",
        "Clean shoes matter more than you think",
        "A signature accessory can be a conversation starter",
        "When in doubt, slightly underdressed beats overdressed",
      ],
    },
    {
      id: "body-language",
      title: "Body Language",
      description: "Communicate confidence without words",
      icon: Hand,
      duration: "7 min",
      completed: completedModules.has("body-language"),
      content: [
        "Your body speaks louder than your words. Open posture invites connection.",
        "Face your body toward who you're talking to. This signals full attention.",
        "Keep your hands visible—hidden hands trigger subconscious distrust.",
        "Mirror their energy subtly. If they lean in, lean in. This builds rapport.",
        "Smile with your eyes. A genuine smile reaches your whole face.",
      ],
      tips: [
        "Uncross your arms—it creates a barrier",
        "Nod occasionally to show you're listening",
        "Maintain comfortable eye contact (3-5 seconds, then look away naturally)",
        "Keep your phone away and out of sight",
        "Slow down your movements—rushed gestures signal anxiety",
      ],
    },
    {
      id: "posture",
      title: "Posture & Presence",
      description: "Ground yourself in the moment",
      icon: Users,
      duration: "5 min",
      completed: completedModules.has("posture"),
      content: [
        "Good posture isn't about standing rigid—it's about being rooted and relaxed.",
        "Imagine a string pulling the crown of your head toward the ceiling.",
        "Roll your shoulders back and down. This opens your chest and invites connection.",
        "Plant your feet firmly. Shifting weight or fidgeting signals nervousness.",
        "Take up space. You belong where you are.",
      ],
      tips: [
        "Before entering, take 3 deep breaths and reset your posture",
        "Stand with feet hip-width apart for stability",
        "Keep your chin parallel to the ground—not up (arrogant) or down (insecure)",
        "Sit tall in chairs, slightly forward shows engagement",
        "Practice the 'power pose' in private before important moments",
      ],
    },
    {
      id: "grounding",
      title: "Grounding Techniques",
      description: "Calm your nerves in real-time",
      icon: Wind,
      duration: "6 min",
      completed: completedModules.has("grounding"),
      content: [
        "Nervousness is normal—it means you care. The goal is regulation, not elimination.",
        "Your nervous system responds to breath. Slow exhales activate calm.",
        "The 4-7-8 technique: Breathe in for 4, hold for 7, out for 8. Repeat 3 times.",
        "Ground through your senses: Notice 5 things you see, 4 you hear, 3 you feel.",
        "Arrive early. Rushing creates stress hormones that take 20 minutes to clear.",
      ],
      tips: [
        "Splash cold water on your wrists before arriving",
        "Clench and release your toes—invisible tension release",
        "Name your emotion silently: 'I notice I'm feeling nervous'",
        "Remember: they're probably nervous too",
        "Focus on being curious about them, not impressive to them",
      ],
    },
    {
      id: "conversation",
      title: "Conversation Themes",
      description: "What to talk about in person",
      icon: MessageCircle,
      duration: "8 min",
      completed: completedModules.has("conversation"),
      content: [
        "In-person conversation is about energy exchange, not information exchange.",
        "Ask about experiences, not facts. 'What was that like?' beats 'Where do you work?'",
        "Share vulnerably but appropriately. Authenticity creates connection.",
        "Follow curiosity, not scripts. What genuinely interests you about them?",
        "Silence is okay. Comfortable pauses show confidence.",
      ],
      tips: [
        "FORD: Family, Occupation, Recreation, Dreams—safe conversation starters",
        "Avoid RAPE: Religion, Abortion, Politics, Economics—on early dates",
        "Listen more than you speak (60/40 rule)",
        "Reference something they said earlier to show you listened",
        "End conversations on a high note—leave them wanting more",
      ],
    },
  ];

  const completedCount = completedModules.size;
  const progress = (completedCount / modules.length) * 100;
  const allCompleted = completedCount === modules.length;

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
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">
            Real-World Readiness
          </h1>
          <p className="text-muted-foreground">
            Prepare for in-person social life with Saphira's coaching
          </p>
        </div>

        <Card className="mb-6 bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Your Progress</span>
              <span className="text-sm text-muted-foreground">
                {completedCount} of {modules.length} modules
              </span>
            </div>
            <Progress value={progress} className="h-2" />
            {allCompleted && (
              <p className="text-sm text-emerald-400 mt-2 flex items-center gap-1">
                <Check className="h-4 w-4" />
                You're ready for real-world connection!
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
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center">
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
                        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                          <span className="text-xs text-emerald-400">{i + 1}</span>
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
                          <Check className="h-4 w-4 text-emerald-400 mt-0.5 flex-shrink-0" />
                          <span>{tip}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <Button
                    onClick={() => handleCompleteModule(activeModuleData.id)}
                    className="w-full bg-gradient-to-r from-emerald-500 to-teal-600"
                    disabled={activeModuleData.completed}
                    data-testid={`complete-module-${activeModuleData.id}`}
                  >
                    {activeModuleData.completed ? (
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
              {modules.map((module, index) => (
                <motion.div
                  key={module.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Card
                    className={`cursor-pointer transition-all hover:border-emerald-500/50 ${
                      module.completed ? "border-emerald-500/30 bg-emerald-500/5" : ""
                    }`}
                    onClick={() => setActiveModule(module.id)}
                    data-testid={`module-card-${module.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center gap-4">
                        <div
                          className={`w-12 h-12 rounded-full flex items-center justify-center ${
                            module.completed
                              ? "bg-emerald-500"
                              : "bg-gradient-to-br from-emerald-500/20 to-teal-600/20"
                          }`}
                        >
                          {module.completed ? (
                            <Check className="h-6 w-6 text-white" />
                          ) : (
                            <module.icon className="h-6 w-6 text-emerald-400" />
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
              ))}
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
                  You've completed all readiness modules. Time to discover
                  in-person events and put your skills into practice.
                </p>
                <Link href="/cosmic-events">
                  <Button className="bg-gradient-to-r from-[#F04D98] to-purple-600">
                    Explore Cosmic Events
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
