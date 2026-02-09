import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { 
  GraduationCap, Star, Users, Heart, MessageCircle, Calendar, 
  Award, Crown, Target, Sparkles, Check, Clock, ArrowRight
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface MentorProfile {
  id: number;
  userId: string;
  specialty: string;
  bio: string;
  yearsExperience: number;
  rating: number;
  totalMentees: number;
  successRate: number;
  availability: string;
  isActive: boolean;
  user: {
    id: string;
    username?: string;
    profileImageUrl?: string;
    level: number;
    title?: string;
    highestScore?: number;
  };
}

interface Mentorship {
  id: number;
  mentorId: number;
  menteeId: string;
  status: string;
  goals?: string;
  progress: number;
  createdAt: string;
}

const specialtyColors: Record<string, string> = {
  confidence: "from-amber-500 to-orange-500",
  conversation: "from-indigo-500 to-indigo-500",
  authenticity: "from-purple-500 to-indigo-500",
  dating: "from-red-500 to-indigo-500",
  charisma: "from-cyan-500 to-blue-500",
  presence: "from-green-500 to-emerald-500",
};

function MentorCard({ 
  mentor, 
  onConnect,
  isConnecting 
}: { 
  mentor: MentorProfile; 
  onConnect: () => void;
  isConnecting: boolean;
}) {
  const gradient = specialtyColors[mentor.specialty?.toLowerCase()] || "from-purple-500 to-indigo-500";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      data-testid={`mentor-card-${mentor.id}`}
    >
      <Card className="bg-black/30 border-white/10 overflow-hidden hover:border-white/20 transition-colors">
        <div className={`h-2 bg-gradient-to-r ${gradient}`} />
        
        <CardContent className="p-5">
          <div className="flex items-start gap-4 mb-4">
            <div className="relative">
              <Avatar className="w-16 h-16 border-2 border-white/20">
                <AvatarImage src={mentor.user.profileImageUrl} />
                <AvatarFallback className={`bg-gradient-to-br ${gradient} text-white`}>
                  {mentor.user.username?.[0]?.toUpperCase() || "M"}
                </AvatarFallback>
              </Avatar>
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full p-1">
                <GraduationCap className="w-4 h-4 text-white" />
              </div>
            </div>
            
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-bold truncate">{mentor.user.username || "Mentor"}</h3>
                <Badge className={`bg-gradient-to-r ${gradient} text-white border-0 text-xs`}>
                  {mentor.specialty || "General"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                  {(mentor.rating || 5).toFixed(1)}
                </span>
                <span>•</span>
                <span>Level {mentor.user.level}</span>
              </div>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
            {mentor.bio || "Experienced mentor ready to help you level up your game."}
          </p>

          <div className="grid grid-cols-3 gap-2 mb-4 text-center">
            <div className="bg-white/5 rounded-lg p-2">
              <div className="font-bold text-lg">{mentor.totalMentees || 0}</div>
              <div className="text-xs text-muted-foreground">Mentees</div>
            </div>
            <div className="bg-white/5 rounded-lg p-2">
              <div className="font-bold text-lg">{mentor.yearsExperience || 1}+</div>
              <div className="text-xs text-muted-foreground">Years</div>
            </div>
            <div className="bg-white/5 rounded-lg p-2">
              <div className="font-bold text-lg">{mentor.successRate || 95}%</div>
              <div className="text-xs text-muted-foreground">Success</div>
            </div>
          </div>

          <Button
            onClick={onConnect}
            disabled={isConnecting}
            className={`w-full bg-gradient-to-r ${gradient} text-white border-0`}
            data-testid={`button-connect-mentor-${mentor.id}`}
          >
            <MessageCircle className="w-4 h-4 mr-2" />
            {isConnecting ? "Connecting..." : "Request Mentorship"}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function BecomeMentorCard({ onSuccess }: { onSuccess: () => void }) {
  const [isOpen, setIsOpen] = useState(false);
  const [specialty, setSpecialty] = useState("");
  const [bio, setBio] = useState("");

  const createMutation = useMutation({
    mutationFn: async (data: { specialty: string; bio: string }) => {
      return apiRequest("POST", "/api/mentors/profile", data);
    },
    onSuccess: () => {
      onSuccess();
      toast.success("You're now a mentor!");
      setIsOpen(false);
    },
    onError: () => {
      toast.error("Failed to create mentor profile");
    },
  });

  const specialties = [
    "Confidence", "Conversation", "Authenticity", "Dating", "Charisma", "Presence"
  ];

  if (!isOpen) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card 
          className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-dashed border-2 border-amber-500/30 cursor-pointer hover:border-amber-500/50 transition-colors"
          onClick={() => setIsOpen(true)}
        >
          <CardContent className="p-8 text-center">
            <GraduationCap className="w-12 h-12 mx-auto mb-3 text-amber-400" />
            <h3 className="font-semibold mb-1">Become a Mentor</h3>
            <p className="text-sm text-muted-foreground">
              Share your experience and help others grow their rizz
            </p>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
    >
      <Card className="bg-black/30 border-white/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-amber-400" />
            Create Mentor Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Specialty</label>
            <div className="flex flex-wrap gap-2">
              {specialties.map((s) => (
                <Badge
                  key={s}
                  variant={specialty === s ? "default" : "outline"}
                  className={`cursor-pointer ${specialty === s ? "bg-amber-500" : "border-white/20"}`}
                  onClick={() => setSpecialty(s)}
                >
                  {s}
                </Badge>
              ))}
            </div>
          </div>
          
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Bio</label>
            <Textarea
              placeholder="Tell potential mentees about your experience and approach..."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="bg-white/5 border-white/10"
              data-testid="input-mentor-bio"
            />
          </div>

          <div className="flex gap-2">
            <Button
              variant="ghost"
              className="flex-1"
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => createMutation.mutate({ specialty, bio })}
              disabled={createMutation.isPending || !specialty || !bio}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white"
              data-testid="button-submit-mentor-profile"
            >
              {createMutation.isPending ? "Creating..." : "Become a Mentor"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function MentorshipProgress({ mentorship }: { mentorship: Mentorship }) {
  return (
    <Card className="bg-black/30 border-white/10">
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-4">
          <Badge variant="outline" className="border-green-500/30 text-green-400">
            <Check className="w-3 h-3 mr-1" />
            {mentorship.status}
          </Badge>
          <span className="text-sm text-muted-foreground">
            Started {new Date(mentorship.createdAt).toLocaleDateString()}
          </span>
        </div>

        <div className="mb-4">
          <div className="flex items-center justify-between mb-2 text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span>{mentorship.progress}%</span>
          </div>
          <Progress value={mentorship.progress} className="h-2" />
        </div>

        {mentorship.goals && (
          <div className="text-sm">
            <span className="text-muted-foreground">Goals: </span>
            {mentorship.goals}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function Mentorship() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("find");

  const { data: mentors = [], isLoading: loadingMentors } = useQuery<MentorProfile[]>({
    queryKey: ["/api/mentors"],
  });

  const { data: myProfile } = useQuery({
    queryKey: ["/api/mentors/profile"],
    enabled: !!user,
  });

  const { data: myMentorships = [] } = useQuery<Mentorship[]>({
    queryKey: ["/api/user/mentorships"],
    enabled: !!user,
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/mentors"] });
    queryClient.invalidateQueries({ queryKey: ["/api/mentors/profile"] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-black/50 py-6 px-4 md:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-500 bg-clip-text text-transparent"
          >
            Mentorship
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground mt-2"
          >
            Learn from the best, become the best
          </motion.p>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-muted-foreground/70 text-sm mt-2 max-w-lg mx-auto"
          >
            Connect with experienced mentors who can guide your charisma journey. Get personalized advice, track your progress, or become a mentor and help others grow.
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mt-6"
          >
            <Link href="/coach">
              <Button
                className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-lg"
                data-testid="link-coach-portal"
              >
                <Crown className="w-4 h-4 mr-2" />
                Coach Portal
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <p className="text-xs text-muted-foreground mt-2">
              Professional coaches: manage your clients and sessions
            </p>
          </motion.div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 w-full max-w-md mx-auto bg-black/20 border border-white/10">
            <TabsTrigger value="find" data-testid="tab-find">
              <Users className="w-4 h-4 mr-2" />
              Find Mentor
            </TabsTrigger>
            <TabsTrigger value="my" data-testid="tab-my">
              <Heart className="w-4 h-4 mr-2" />
              My Journey
            </TabsTrigger>
            <TabsTrigger value="teach" data-testid="tab-teach">
              <GraduationCap className="w-4 h-4 mr-2" />
              Teach
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="find" className="mt-6">
              {loadingMentors ? (
                <div className="text-center py-12 text-muted-foreground">
                  Finding mentors...
                </div>
              ) : mentors.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {mentors.map((mentor) => (
                    <MentorCard
                      key={mentor.id}
                      mentor={mentor}
                      onConnect={() => toast.info("Coming soon: Direct mentor messaging")}
                      isConnecting={false}
                    />
                  ))}
                </div>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Users className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Mentors Available</h3>
                    <p className="text-muted-foreground mb-4">
                      Be the first to become a mentor!
                    </p>
                    <Button
                      onClick={() => setActiveTab("teach")}
                      className="bg-gradient-to-r from-amber-500 to-orange-500"
                    >
                      Become a Mentor
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="my" className="mt-6">
              {user ? (
                myMentorships.length > 0 ? (
                  <div className="space-y-4">
                    {myMentorships.map((m) => (
                      <MentorshipProgress key={m.id} mentorship={m} />
                    ))}
                  </div>
                ) : (
                  <Card className="bg-black/20 border-white/10">
                    <CardContent className="p-12 text-center">
                      <Target className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                      <h3 className="text-xl font-medium mb-2">No Active Mentorships</h3>
                      <p className="text-muted-foreground mb-4">
                        Connect with a mentor to start your journey
                      </p>
                      <Button
                        onClick={() => setActiveTab("find")}
                        className="bg-gradient-to-r from-purple-500 to-indigo-500"
                      >
                        Find a Mentor
                      </Button>
                    </CardContent>
                  </Card>
                )
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">Sign In Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Sign in to view your mentorship journey
                    </p>
                    <Button
                      onClick={() => window.location.href = "/api/login"}
                      className="bg-gradient-to-r from-indigo-500 to-purple-500"
                    >
                      Sign In
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="teach" className="mt-6">
              {user ? (
                myProfile ? (
                  <Card className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 border-amber-500/20">
                    <CardContent className="p-8 text-center">
                      <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center">
                        <GraduationCap className="w-10 h-10 text-white" />
                      </div>
                      <h3 className="text-xl font-bold mb-2">You're a Mentor!</h3>
                      <p className="text-muted-foreground mb-4">
                        Your profile is live and visible to mentees
                      </p>
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        <Check className="w-3 h-3 mr-1" />
                        Active Mentor
                      </Badge>
                    </CardContent>
                  </Card>
                ) : (
                  <BecomeMentorCard onSuccess={handleRefresh} />
                )
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <GraduationCap className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">Sign In Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Sign in to become a mentor
                    </p>
                    <Button
                      onClick={() => window.location.href = "/api/login"}
                      className="bg-gradient-to-r from-amber-500 to-orange-500"
                    >
                      Sign In
                    </Button>
                  </CardContent>
                </Card>
              )}
            </TabsContent>
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}
