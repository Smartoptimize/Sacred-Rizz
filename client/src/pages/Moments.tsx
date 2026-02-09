import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Sparkles, Share2, Eye, Heart, Camera, Trophy, Flame, Star, 
  Zap, Crown, Award, ExternalLink, Copy, Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";

interface RizzMoment {
  id: number;
  userId: string;
  scoreId?: number;
  title?: string;
  caption?: string;
  momentType: string;
  score?: number;
  shareCount: number;
  viewCount: number;
  isPublic: boolean;
  createdAt: string;
  user: {
    id: string;
    username?: string;
    profileImageUrl?: string;
    level: number;
    title?: string;
    equippedAura?: string;
  };
}

const momentTypeIcons: Record<string, { icon: React.ReactNode; gradient: string }> = {
  high_score: { icon: <Trophy className="w-6 h-6" />, gradient: "from-amber-500 via-orange-500 to-red-500" },
  streak_milestone: { icon: <Flame className="w-6 h-6" />, gradient: "from-indigo-500 via-indigo-500 to-red-500" },
  level_up: { icon: <Zap className="w-6 h-6" />, gradient: "from-purple-500 via-violet-500 to-indigo-500" },
  achievement: { icon: <Award className="w-6 h-6" />, gradient: "from-cyan-500 via-blue-500 to-indigo-500" },
  perfect_session: { icon: <Star className="w-6 h-6" />, gradient: "from-yellow-400 via-amber-500 to-orange-500" },
};

function MomentCard({ 
  moment, 
  onShare,
  onView,
  isSharing 
}: { 
  moment: RizzMoment; 
  onShare: () => void;
  onView: () => void;
  isSharing: boolean;
}) {
  const [copied, setCopied] = useState(false);
  const typeConfig = momentTypeIcons[moment.momentType] || momentTypeIcons.high_score;

  const copyLink = () => {
    navigator.clipboard.writeText(`${window.location.origin}/moment/${moment.id}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied to clipboard!");
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5 }}
      className="relative group"
      data-testid={`moment-card-${moment.id}`}
      onClick={onView}
    >
      <Card className="bg-black/30 border-white/10 overflow-hidden cursor-pointer hover:border-white/20 transition-colors">
        <div className={`absolute inset-0 bg-gradient-to-br ${typeConfig.gradient} opacity-10 group-hover:opacity-20 transition-opacity`} />
        
        <CardContent className="relative p-5">
          <div className="flex items-center gap-3 mb-4">
            <div className="relative">
              <Avatar className="w-12 h-12 border-2 border-white/20">
                <AvatarImage src={moment.user.profileImageUrl} />
                <AvatarFallback className={`bg-gradient-to-br ${typeConfig.gradient}`}>
                  {moment.user.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
              {moment.user.equippedAura && (
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center">
                  <Sparkles className="w-3 h-3 text-white" />
                </div>
              )}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-semibold truncate">{moment.user.username || "Anonymous"}</span>
                <Badge variant="outline" className="text-xs">
                  Lvl {moment.user.level}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {formatDistanceToNow(new Date(moment.createdAt), { addSuffix: true })}
              </p>
            </div>
            <div className={`p-2 rounded-lg bg-gradient-to-br ${typeConfig.gradient} text-white`}>
              {typeConfig.icon}
            </div>
          </div>

          <div className={`rounded-xl p-6 mb-4 bg-gradient-to-br ${typeConfig.gradient} relative overflow-hidden`}>
            <motion.div
              className="absolute inset-0 opacity-30"
              style={{ backgroundImage: "url('/sparkles.svg')" }}
              animate={{ rotate: 360 }}
              transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            />
            
            <div className="relative text-center text-white">
              {moment.score && (
                <div className="text-5xl font-bold mb-2">{moment.score}</div>
              )}
              <h3 className="text-xl font-semibold mb-1">{moment.title}</h3>
              <p className="text-sm opacity-90 italic">{moment.caption}</p>
            </div>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {moment.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <Share2 className="w-4 h-4" />
                {moment.shareCount}
              </span>
            </div>
            
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); copyLink(); }}
                className="text-muted-foreground hover:text-white"
                data-testid={`button-copy-moment-${moment.id}`}
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={(e) => { e.stopPropagation(); onShare(); }}
                disabled={isSharing}
                className="text-muted-foreground hover:text-white"
                data-testid={`button-share-moment-${moment.id}`}
              >
                <ExternalLink className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

function CreateMomentCard({ onSuccess }: { onSuccess: () => void }) {
  const [isCreating, setIsCreating] = useState(false);

  const createMutation = useMutation({
    mutationFn: async (data: { momentType: string; title: string }) => {
      return apiRequest("POST", "/api/moments/create", data);
    },
    onSuccess: () => {
      onSuccess();
      toast.success("Moment created!");
      setIsCreating(false);
    },
    onError: () => {
      toast.error("Failed to create moment");
    },
  });

  const momentTypes = [
    { type: "high_score", label: "High Score", icon: <Trophy className="w-5 h-5" /> },
    { type: "streak_milestone", label: "Streak", icon: <Flame className="w-5 h-5" /> },
    { type: "level_up", label: "Level Up", icon: <Zap className="w-5 h-5" /> },
    { type: "achievement", label: "Achievement", icon: <Award className="w-5 h-5" /> },
    { type: "perfect_session", label: "Perfect", icon: <Star className="w-5 h-5" /> },
  ];

  if (!isCreating) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <Card 
          className="bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border-dashed border-2 border-purple-500/30 cursor-pointer hover:border-purple-500/50 transition-colors"
          onClick={() => setIsCreating(true)}
        >
          <CardContent className="p-8 text-center">
            <Camera className="w-12 h-12 mx-auto mb-3 text-purple-400" />
            <h3 className="font-semibold mb-1">Create a Moment</h3>
            <p className="text-sm text-muted-foreground">
              Capture and share your best rizz moments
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
        <CardContent className="p-6">
          <h3 className="font-semibold mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" />
            Create Your Moment
          </h3>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {momentTypes.map((mt) => (
              <Button
                key={mt.type}
                variant="outline"
                className="h-auto py-4 flex flex-col gap-2 border-white/10 hover:border-purple-500/50 hover:bg-purple-500/10"
                onClick={() => createMutation.mutate({ momentType: mt.type, title: mt.label })}
                disabled={createMutation.isPending}
                data-testid={`button-create-moment-${mt.type}`}
              >
                {mt.icon}
                <span className="text-xs">{mt.label}</span>
              </Button>
            ))}
          </div>
          
          <Button
            variant="ghost"
            className="w-full mt-4"
            onClick={() => setIsCreating(false)}
          >
            Cancel
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Moments() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("community");

  const { data: communityMoments = [], isLoading: loadingCommunity } = useQuery<RizzMoment[]>({
    queryKey: ["/api/moments"],
  });

  const { data: myMoments = [], isLoading: loadingMy } = useQuery<RizzMoment[]>({
    queryKey: ["/api/user/moments"],
    enabled: !!user,
  });

  const shareMutation = useMutation({
    mutationFn: async (momentId: number) => {
      return apiRequest("POST", `/api/moments/${momentId}/share`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/moments"] });
    },
  });

  const viewMutation = useMutation({
    mutationFn: async (momentId: number) => {
      return apiRequest("POST", `/api/moments/${momentId}/view`);
    },
  });

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["/api/moments"] });
    queryClient.invalidateQueries({ queryKey: ["/api/user/moments"] });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-black/50 py-6 px-4 md:px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="text-center mb-8">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-500 bg-clip-text text-transparent"
          >
            Rizz Moments
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="text-muted-foreground/70 text-sm mt-2 max-w-lg mx-auto"
          >
            Capture and share your best achievements! Create shareable moment cards for high scores, streaks, level ups, and more. Show off your progress to friends.
          </motion.p>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-muted-foreground mt-2"
          >
            Capture, share, and celebrate your best moments
          </motion.p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-2 w-full max-w-md mx-auto bg-black/20 border border-white/10">
            <TabsTrigger value="community" data-testid="tab-community">
              <Crown className="w-4 h-4 mr-2" />
              Community
            </TabsTrigger>
            <TabsTrigger value="my-moments" data-testid="tab-my-moments">
              <Camera className="w-4 h-4 mr-2" />
              My Moments
            </TabsTrigger>
          </TabsList>

          <AnimatePresence mode="wait">
            <TabsContent value="community" className="mt-6">
              {loadingCommunity ? (
                <div className="text-center py-12 text-muted-foreground">
                  Loading moments...
                </div>
              ) : communityMoments.length > 0 ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {communityMoments.map((moment) => (
                    <MomentCard
                      key={moment.id}
                      moment={moment}
                      onShare={() => shareMutation.mutate(moment.id)}
                      onView={() => viewMutation.mutate(moment.id)}
                      isSharing={shareMutation.isPending}
                    />
                  ))}
                </div>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">No Moments Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Be the first to share a moment with the community!
                    </p>
                    {user && (
                      <Button
                        onClick={() => setActiveTab("my-moments")}
                        className="bg-gradient-to-r from-indigo-500 to-purple-500"
                      >
                        Create Your First Moment
                      </Button>
                    )}
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="my-moments" className="mt-6">
              {user ? (
                <>
                  <div className="mb-6">
                    <CreateMomentCard onSuccess={handleRefresh} />
                  </div>
                  
                  {loadingMy ? (
                    <div className="text-center py-12 text-muted-foreground">
                      Loading your moments...
                    </div>
                  ) : myMoments.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                      {myMoments.map((moment) => (
                        <MomentCard
                          key={moment.id}
                          moment={{ ...moment, user: { ...moment.user, ...user } as any }}
                          onShare={() => shareMutation.mutate(moment.id)}
                          onView={() => {}}
                          isSharing={shareMutation.isPending}
                        />
                      ))}
                    </div>
                  ) : (
                    <Card className="bg-black/20 border-white/10">
                      <CardContent className="p-12 text-center">
                        <Camera className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                        <h3 className="text-xl font-medium mb-2">No Moments Yet</h3>
                        <p className="text-muted-foreground">
                          Create your first moment above to get started!
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </>
              ) : (
                <Card className="bg-black/20 border-white/10">
                  <CardContent className="p-12 text-center">
                    <Sparkles className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="text-xl font-medium mb-2">Sign In Required</h3>
                    <p className="text-muted-foreground mb-4">
                      Sign in to create and share your moments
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
          </AnimatePresence>
        </Tabs>
      </div>
    </div>
  );
}
