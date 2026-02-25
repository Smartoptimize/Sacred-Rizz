import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link, useLocation } from "wouter";
import { 
  Sparkles, MessageCircle, Users, Heart, Video, Calendar, 
  Check, Lock, ChevronRight, Star, Mic, Target, Headphones, 
  PartyPopper, MapPin, HeartHandshake
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface JourneyStage {
  id: string;
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  status: "completed" | "current" | "locked";
  requirement?: string;
}

export default function JourneyHub() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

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

  const getStatus = (
    isCompleted: boolean | undefined,
    previousCompleted: boolean | undefined
  ): "completed" | "current" | "locked" => {
    if (isCompleted) return "completed";
    if (previousCompleted) return "current";
    return "locked";
  };

  const stages: JourneyStage[] = [
    {
      id: "welcome",
      title: "Meet Saphira",
      description: "Get to know your guide and build your profile",
      icon: Sparkles,
      href: "/journey/welcome",
      status: journeyData?.onboardingCompleted ? "completed" : "current",
    },
    {
      id: "personality",
      title: "Discover Yourself",
      description: "Complete your personality assessments",
      icon: Star,
      href: "/journey/personality",
      status: getStatus(journeyData?.personalityCompleted, journeyData?.onboardingCompleted),
      requirement: "Complete Meet Saphira",
    },
    {
      id: "practice",
      title: "AI Speed Dates",
      description: "Build confidence in a safe, private space",
      icon: Mic,
      href: "/journey/practice",
      status: (journeyData?.practiceSessionsCompleted || 0) >= 3 ? "completed" :
              journeyData?.personalityCompleted ? "current" : "locked",
      requirement: "Complete personality assessments",
    },
    {
      id: "speed-dates",
      title: "Live Speed Dating",
      description: "Practice with real people—without the pressure",
      icon: Heart,
      href: "/speed-dates",
      status: journeyData?.watchPrepCompleted ? "completed" :
              journeyData?.canAccessHumanDates ? "current" : "locked",
      requirement: "Complete 3 AI practice sessions",
    },
    {
      id: "watch-prep",
      title: "Watch Party Prep",
      description: "Saphira's tips for group watch behavior",
      icon: Headphones,
      href: "/journey/watch-prep",
      status: getStatus(journeyData?.watchPrepCompleted, journeyData?.canAccessHumanDates),
      requirement: "Complete a live speed date",
    },
    {
      id: "watch-party",
      title: "Watch Together",
      description: "Share movies with your group",
      icon: Video,
      href: "/watch",
      status: getStatus(journeyData?.watchTogetherCompleted, journeyData?.watchPrepCompleted),
      requirement: "Complete Watch Party Prep",
    },
    {
      id: "group-event-prep",
      title: "Group Event Prep",
      description: "Prepare for in-person group settings",
      icon: Target,
      href: "/journey/group-event-prep",
      status: getStatus(journeyData?.groupEventPrepCompleted, journeyData?.watchTogetherCompleted),
      requirement: "Complete a Watch Together session",
    },
    {
      id: "group-event",
      title: "Group Event",
      description: "Attend an in-person group gathering",
      icon: PartyPopper,
      href: "/journey/group-event",
      status: getStatus(journeyData?.groupEventCompleted, journeyData?.groupEventPrepCompleted),
      requirement: "Complete Group Event Prep",
    },
    {
      id: "date-prep",
      title: "Real Date Prep",
      description: "Saphira prepares you for your date",
      icon: HeartHandshake,
      href: "/journey/date-prep",
      status: getStatus(journeyData?.datePrepCompleted, journeyData?.groupEventCompleted),
      requirement: "Attend a Group Event",
    },
    {
      id: "real-date",
      title: "Real Date",
      description: "Your in-person 1-on-1 date",
      icon: MapPin,
      href: "/journey/real-date",
      status: getStatus(journeyData?.realDateCompleted, journeyData?.datePrepCompleted),
      requirement: "Complete Real Date Prep",
    },
  ];

  const currentStage = stages.find(s => s.status === "current") || stages[0];

  return (
    <div className="min-h-screen p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
            <Sparkles className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-display font-bold text-white mb-2" data-testid="text-title">
            Your Journey
          </h1>
          <p className="text-[#A97142]/80">
            Follow Saphira's path from practice to real connection
          </p>
        </div>

        <div className="mb-8">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#8B0000]/20 to-[#DC143C]/20 border border-[#8B0000]/30 p-6"
          >
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                <currentStage.icon className="h-7 w-7 text-white" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-[#8B0000] font-medium uppercase tracking-wider mb-1">
                  Continue Your Journey
                </p>
                <h2 className="text-xl font-display font-bold text-white mb-1">
                  {currentStage.title}
                </h2>
                <p className="text-sm text-[#A97142]/80">{currentStage.description}</p>
              </div>
            </div>
            <Link href={currentStage.href}>
              <Button 
                className="w-full mt-4 bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90"
                data-testid="button-continue-journey"
              >
                Continue <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </Link>
          </motion.div>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-medium text-[#A97142]/80 uppercase tracking-wider">
            All Stages
          </h3>
          {stages.map((stage, idx) => (
            <motion.div
              key={stage.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              {stage.status === "locked" ? (
                <div className="luxury-card p-4 opacity-50 cursor-not-allowed">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#1a0b0c] flex items-center justify-center">
                      <Lock className="h-5 w-5 text-[#A97142]/60" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-medium text-[#A97142]/80">{stage.title}</h3>
                      <p className="text-xs text-[#A97142]/60">{stage.requirement}</p>
                    </div>
                  </div>
                </div>
              ) : (
                <Link href={stage.href}>
                  <div 
                    className={`luxury-card p-4 cursor-pointer transition-all hover:border-[#8B0000]/50 ${
                      stage.status === "current" ? "border-[#8B0000]/30" : ""
                    }`}
                    data-testid={`card-stage-${stage.id}`}
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                        stage.status === "completed" 
                          ? "bg-green-500/20" 
                          : "bg-gradient-to-br from-[#8B0000] to-[#DC143C]"
                      }`}>
                        {stage.status === "completed" ? (
                          <Check className="h-5 w-5 text-green-400" />
                        ) : (
                          <stage.icon className="h-5 w-5 text-white" />
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-medium text-white">{stage.title}</h3>
                          {stage.status === "current" && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-[#8B0000]/20 text-[#8B0000]">
                              Current
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-[#A97142]/80">{stage.description}</p>
                      </div>
                      <ChevronRight className="h-5 w-5 text-[#A97142]/60" />
                    </div>
                  </div>
                </Link>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
