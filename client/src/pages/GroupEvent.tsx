import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "wouter";
import {
  PartyPopper,
  MapPin,
  Calendar,
  Users,
  Check,
  ChevronRight,
  Sparkles,
  Star,
  Trophy,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

interface EventReflection {
  attended: boolean;
  peopleMetCount: number;
  bestMoment: string;
  challenge: string;
  wouldDoAgain: boolean;
}

export default function GroupEvent() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showCheckin, setShowCheckin] = useState(false);
  const [reflection, setReflection] = useState<Partial<EventReflection>>({});
  const [submitted, setSubmitted] = useState(false);

  const completeStage = useMutation({
    mutationFn: async (xpAmount: number) => {
      return apiRequest("POST", "/api/journey/complete-stage", {
        stage: "group-event",
        xpReward: xpAmount,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/journey/stage"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });

  const sampleEvents = [
    {
      id: 1,
      title: "Coffee & Connection Meetup",
      date: "This Saturday, 2:00 PM",
      location: "Local Cafe",
      attendees: 8,
      type: "casual",
    },
    {
      id: 2,
      title: "Board Game Social",
      date: "Next Friday, 7:00 PM",
      location: "Community Center",
      attendees: 15,
      type: "activity",
    },
    {
      id: 3,
      title: "Hiking Group Adventure",
      date: "Sunday, 9:00 AM",
      location: "Trailhead Park",
      attendees: 12,
      type: "outdoor",
    },
  ];

  const handleCheckin = () => {
    setShowCheckin(true);
  };

  const handleSubmitReflection = () => {
    completeStage.mutate(150);
    setSubmitted(true);
  };

  if (submitted) {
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
              
              <h1 className="text-2xl font-bold mb-2">Amazing Work!</h1>
              <p className="text-muted-foreground mb-6">
                You've completed your first group event. This is a huge milestone
                in your confidence journey!
              </p>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-background/50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-[#F04D98]">+150</p>
                  <p className="text-sm text-muted-foreground">XP Earned</p>
                </div>
                <div className="bg-background/50 rounded-lg p-4">
                  <p className="text-2xl font-bold text-purple-400">
                    {reflection.peopleMetCount || 0}
                  </p>
                  <p className="text-sm text-muted-foreground">People Met</p>
                </div>
              </div>

              <div className="bg-background/30 rounded-lg p-4 mb-6 text-left">
                <h3 className="font-semibold mb-2 flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-400" />
                  Saphira's Reflection
                </h3>
                <p className="text-sm text-muted-foreground">
                  You showed real courage by attending a group event. Each person you 
                  met, each conversation you had—that's practice that builds into 
                  confidence. I'm proud of you for showing up.
                </p>
              </div>

              <Link href="/journey">
                <Button className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600">
                  Continue Your Journey
                  <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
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
            <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center">
              <Check className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold mb-2">Event Check-In</h1>
            <p className="text-muted-foreground">
              Tell Saphira how your group event went
            </p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Did you attend a group event?
                </label>
                <div className="flex gap-3">
                  <Button
                    variant={reflection.attended === true ? "default" : "outline"}
                    onClick={() => setReflection({ ...reflection, attended: true })}
                    className={reflection.attended === true ? "bg-green-500" : ""}
                    data-testid="attended-yes"
                  >
                    Yes, I went!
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
                      How many new people did you talk to?
                    </label>
                    <div className="flex gap-2">
                      {[1, 2, 3, 5, "5+"].map((num) => (
                        <Button
                          key={num}
                          variant={
                            reflection.peopleMetCount === (typeof num === "number" ? num : 6)
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() =>
                            setReflection({
                              ...reflection,
                              peopleMetCount: typeof num === "number" ? num : 6,
                            })
                          }
                          data-testid={`people-${num}`}
                        >
                          {num}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What was your best moment?
                    </label>
                    <textarea
                      className="w-full p-3 rounded-lg bg-muted/50 border border-border focus:border-[#F04D98] focus:outline-none resize-none"
                      rows={3}
                      placeholder="e.g., I introduced myself to someone new and we had a great conversation about..."
                      value={reflection.bestMoment || ""}
                      onChange={(e) =>
                        setReflection({ ...reflection, bestMoment: e.target.value })
                      }
                      data-testid="best-moment"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      What felt challenging?
                    </label>
                    <textarea
                      className="w-full p-3 rounded-lg bg-muted/50 border border-border focus:border-[#F04D98] focus:outline-none resize-none"
                      rows={3}
                      placeholder="e.g., I found it hard to approach new groups at first..."
                      value={reflection.challenge || ""}
                      onChange={(e) =>
                        setReflection({ ...reflection, challenge: e.target.value })
                      }
                      data-testid="challenge"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Would you go to another group event?
                    </label>
                    <div className="flex gap-3">
                      <Button
                        variant={reflection.wouldDoAgain === true ? "default" : "outline"}
                        onClick={() => setReflection({ ...reflection, wouldDoAgain: true })}
                        className={reflection.wouldDoAgain === true ? "bg-green-500" : ""}
                        data-testid="again-yes"
                      >
                        Definitely!
                      </Button>
                      <Button
                        variant={reflection.wouldDoAgain === false ? "default" : "outline"}
                        onClick={() => setReflection({ ...reflection, wouldDoAgain: false })}
                        data-testid="again-maybe"
                      >
                        Maybe later
                      </Button>
                    </div>
                  </div>

                  <Button
                    onClick={handleSubmitReflection}
                    className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600"
                    disabled={!reflection.peopleMetCount}
                    data-testid="submit-reflection"
                  >
                    Complete Check-In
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
                    No worries! When you're ready, find an event and come back to check in.
                  </p>
                  <Link href="/cosmic-events">
                    <Button variant="outline">
                      Browse Events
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
              ← Back to events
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center">
            <PartyPopper className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Group Event</h1>
          <p className="text-muted-foreground">
            Attend an in-person group gathering and track your progress
          </p>
        </div>

        <Card className="mb-6 bg-gradient-to-r from-violet-500/10 to-purple-500/10 border-violet-500/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Sparkles className="h-5 w-5 text-violet-400 mt-0.5" />
              <div>
                <p className="text-sm font-medium">Saphira's Guidance</p>
                <p className="text-sm text-muted-foreground mt-1">
                  This is about socializing in groups—not dating. Practice being 
                  present, making conversation, and enjoying the company of new people.
                  When you've attended an event, check in below to track your progress.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="space-y-4 mb-8">
          <h2 className="font-semibold text-lg">Suggested Events</h2>
          {sampleEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card className="hover:border-violet-500/50 transition-colors">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold">{event.title}</h3>
                      <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {event.date}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {event.location}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-2 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        {event.attendees} attending
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        <Card className="mb-6 border-dashed border-2 border-[#F04D98]/30">
          <CardContent className="p-6 text-center">
            <MessageCircle className="h-8 w-8 text-[#F04D98] mx-auto mb-3" />
            <h3 className="font-semibold mb-2">Attended an Event?</h3>
            <p className="text-sm text-muted-foreground mb-4">
              Check in with Saphira to track your progress and earn XP
            </p>
            <Button
              onClick={handleCheckin}
              className="bg-gradient-to-r from-[#F04D98] to-purple-600"
              data-testid="checkin-button"
            >
              Check In Now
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
