import { useState, useRef, useEffect, useCallback } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useSEO } from "@/hooks/useSEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Play, Users, Copy, Check, 
  ThumbsUp, ThumbsDown, Laugh, Flame, Sparkles,
  BarChart3
} from "lucide-react";

interface WatchRoom {
  id: number;
  roomCode: string;
  videoUrl: string;
  videoTitle?: string;
  status: string;
  syncScore?: number;
  xpAwarded?: number;
  hostId: string;
  participants?: Array<{
    id: number;
    userId: string;
    role: string;
    reactionCount: number;
    user: {
      id: string;
      username: string;
      profileImage?: string;
    };
  }>;
  host?: {
    username: string;
    profileImage?: string;
  };
}

interface Reaction {
  id: number;
  userId: string;
  emoji: string;
  videoTimestamp?: number;
  user?: {
    id: string;
    username: string;
    profileImage?: string;
  };
}

interface Poll {
  id: number;
  question: string;
  pollType: string;
  options?: string[];
  status: string;
}

const REACTION_EMOJIS = [
  { emoji: "👍", label: "Like", icon: ThumbsUp },
  { emoji: "👎", label: "Dislike", icon: ThumbsDown },
  { emoji: "😂", label: "Laugh", icon: Laugh },
  { emoji: "😬", label: "Cringe", icon: Sparkles },
  { emoji: "🔥", label: "Fire", icon: Flame },
];

export default function WatchTogether() {
  useSEO('/watch');

  const { user } = useAuth();
  const { toast } = useToast();
  
  const [tab, setTab] = useState<"create" | "join">("create");
  const [videoUrl, setVideoUrl] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [room, setRoom] = useState<WatchRoom | null>(null);
  const [reactions, setReactions] = useState<Reaction[]>([]);
  const [polls, setPolls] = useState<Poll[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showReaction, setShowReaction] = useState<string | null>(null);
  const [pollQuestion, setPollQuestion] = useState("");
  const [showPollCreator, setShowPollCreator] = useState(false);
  const [videoTimestamp, setVideoTimestamp] = useState(0);
  
  const playerRef = useRef<HTMLIFrameElement>(null);
  const roomRef = useRef(room);
  
  // Keep ref in sync for polling callback
  useEffect(() => {
    roomRef.current = room;
  }, [room]);

  // Polling for real-time updates (simpler than managing WebSocket conflicts)
  useEffect(() => {
    if (!room?.id || room.status === "completed") return;
    
    const pollInterval = setInterval(async () => {
      const currentRoom = roomRef.current;
      if (!currentRoom) return;
      
      try {
        // Refresh room data including participants
        const roomRes = await fetch(`/api/watch/rooms/${currentRoom.roomCode}`, { credentials: "include" });
        if (roomRes.ok) {
          const data = await roomRes.json();
          setRoom(prev => {
            if (!prev) return null;
            // Always update room data for participant and status changes
            return data;
          });
          
          // Check if room was completed
          if (data.status === "completed") {
            toast({
              title: "Watch Party Complete!",
              description: `Sync Score: ${data.syncScore}% | XP Earned: +${data.xpAwarded}`,
            });
          }
        }
        
        // Refresh polls
        const pollsRes = await fetch(`/api/watch/rooms/${currentRoom.id}/polls`, { credentials: "include" });
        if (pollsRes.ok) {
          const pollsData = await pollsRes.json();
          setPolls(pollsData);
        }
        
        // Refresh reactions (shows partner's emoji reactions)
        const reactionsRes = await fetch(`/api/watch/rooms/${currentRoom.id}/reactions?limit=30`, { credentials: "include" });
        if (reactionsRes.ok) {
          const reactionsData = await reactionsRes.json();
          setReactions(reactionsData);
        }
      } catch (error) {
        console.error("Polling error:", error);
      }
    }, 3000); // Poll every 3 seconds
    
    return () => clearInterval(pollInterval);
  }, [room?.id, room?.status]);
  
  // Initial polls fetch
  useEffect(() => {
    if (room?.id) {
      fetch(`/api/watch/rooms/${room.id}/polls`, { credentials: "include" })
        .then(res => res.json())
        .then(data => setPolls(data))
        .catch(console.error);
    }
  }, [room?.id]);

  const extractVideoId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\s]+)/,
      /youtube\.com\/shorts\/([^&\s]+)/,
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    return null;
  };

  const handleCreateRoom = async () => {
    if (!videoUrl) {
      toast({ title: "Please enter a YouTube URL", variant: "destructive" });
      return;
    }

    const videoId = extractVideoId(videoUrl);
    if (!videoId) {
      toast({ title: "Invalid YouTube URL", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/watch/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ videoUrl, videoTitle: "Watch Together Session" }),
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message);
      }

      const newRoom = await res.json();
      setRoom(newRoom);
      toast({ title: "Room created! Share the code with your date" });
    } catch (error: any) {
      toast({ title: error.message || "Failed to create room", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinRoom = async () => {
    if (!joinCode) {
      toast({ title: "Please enter a room code", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch(`/api/watch/rooms/${joinCode}/join`, {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message);
      }

      const joinedRoom = await res.json();
      setRoom(joinedRoom);
      toast({ title: "Joined the watch party!" });
    } catch (error: any) {
      toast({ title: error.message || "Failed to join room", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendReaction = async (emoji: string) => {
    if (!room) return;

    try {
      const res = await fetch(`/api/watch/rooms/${room.id}/reactions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ emoji, videoTimestamp }),
      });

      if (res.ok) {
        setShowReaction(emoji);
        setTimeout(() => setShowReaction(null), 1000);
      }
    } catch (error) {
      console.error("Failed to send reaction:", error);
    }
  };

  const handleCreatePoll = async () => {
    if (!room || !pollQuestion) return;

    try {
      const res = await fetch(`/api/watch/rooms/${room.id}/polls`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          question: pollQuestion,
          pollType: "yes_no",
        }),
      });

      if (res.ok) {
        const poll = await res.json();
        // Dedupe by poll id before adding (prevents duplicates from polling)
        setPolls(prev => {
          if (prev.some(p => p.id === poll.id)) return prev;
          return [poll, ...prev];
        });
        setPollQuestion("");
        setShowPollCreator(false);
        toast({ title: "Poll created!" });
      }
    } catch (error) {
      console.error("Failed to create poll:", error);
    }
  };

  const handleVote = async (pollId: number, vote: string) => {
    try {
      await fetch(`/api/watch/polls/${pollId}/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ vote }),
      });
    } catch (error) {
      console.error("Failed to vote:", error);
    }
  };

  const handleEndSession = async () => {
    if (!room) return;

    try {
      const res = await fetch(`/api/watch/rooms/${room.id}/complete`, {
        method: "POST",
        credentials: "include",
      });

      if (res.ok) {
        const result = await res.json();
        toast({
          title: "Watch Party Complete!",
          description: `Sync Score: ${result.syncScore}% | XP Earned: +${result.xpAwarded}`,
        });
        setRoom({ ...room, ...result, status: "completed" });
      }
    } catch (error) {
      console.error("Failed to end session:", error);
    }
  };

  const copyRoomCode = () => {
    if (room) {
      navigator.clipboard.writeText(room.roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const videoId = room ? extractVideoId(room.videoUrl) : null;
  const isHost = room?.hostId === user?.id;

  if (room?.status === "completed") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0A0505] via-[#120808] to-[#0A0505] p-4">
        <div className="max-w-lg mx-auto pt-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center"
          >
            <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#6B0000] flex items-center justify-center">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-2">Watch Party Complete!</h1>
            <div className="space-y-4 mt-8">
              <Card className="bg-[#120808]/5 border-white/10">
                <CardContent className="p-6">
                  <div className="text-4xl font-bold text-[#DC143C] mb-2">{room.syncScore}%</div>
                  <div className="text-white/60">Sync Score</div>
                  <p className="text-sm text-white/40 mt-2">
                    How in sync were your reactions
                  </p>
                </CardContent>
              </Card>
              <Card className="bg-[#120808]/5 border-white/10">
                <CardContent className="p-6">
                  <div className="text-4xl font-bold text-green-400 mb-2">+{room.xpAwarded}</div>
                  <div className="text-white/60">XP Earned</div>
                </CardContent>
              </Card>
              <Button
                onClick={() => setRoom(null)}
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000] mt-6"
                data-testid="button-new-session"
              >
                Start New Watch Party
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    );
  }

  if (room) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0A0505] via-[#120808] to-[#0A0505]">
        <div className="p-4 flex items-center justify-between bg-black/30">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-[#DC143C]" />
            <span className="text-white font-medium">
              {room.participants?.length || 1} watching
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-white/60 text-sm">Room: {room.roomCode}</span>
            <Button
              variant="ghost"
              size="icon"
              onClick={copyRoomCode}
              className="text-white/60 hover:text-white"
              data-testid="button-copy-code"
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            </Button>
          </div>
          {isHost && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleEndSession}
              className="border-[#8B0000]/50 text-[#DC143C] hover:bg-[#8B0000]/10"
              data-testid="button-end-session"
            >
              End Session
            </Button>
          )}
        </div>

        <div className="relative aspect-video bg-black">
          {videoId ? (
            <iframe
              ref={playerRef}
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`}
              className="w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white/40">
              Invalid video URL
            </div>
          )}

          <AnimatePresence>
            {showReaction && (
              <motion.div
                initial={{ scale: 0, opacity: 0, y: 50 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0, opacity: 0, y: -50 }}
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
              >
                <span className="text-8xl">{showReaction}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="p-4 space-y-4">
          <div className="flex justify-center gap-2">
            {REACTION_EMOJIS.map(({ emoji, label }) => (
              <Button
                key={emoji}
                variant="ghost"
                size="lg"
                onClick={() => handleSendReaction(emoji)}
                className="text-3xl hover:scale-125 transition-transform"
                data-testid={`button-reaction-${label.toLowerCase()}`}
              >
                {emoji}
              </Button>
            ))}
          </div>

          {isHost && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => setShowPollCreator(true)}
                className="flex-1 border-[#8B0000]/50 text-#DC143C"
                data-testid="button-create-poll"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Create Poll
              </Button>
            </div>
          )}

          {polls.length > 0 && (
            <div className="space-y-3">
              {polls.map((poll) => (
                <Card key={poll.id} className="bg-[#120808]/5 border-white/10">
                  <CardContent className="p-4">
                    <p className="text-white mb-3">{poll.question}</p>
                    {poll.pollType === "yes_no" && (
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => handleVote(poll.id, "yes")}
                          className="flex-1 border-green-500/50 text-green-400"
                          data-testid={`button-vote-yes-${poll.id}`}
                        >
                          Yes
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => handleVote(poll.id, "no")}
                          className="flex-1 border-[#8B0000]/50 text-[#DC143C]"
                          data-testid={`button-vote-no-${poll.id}`}
                        >
                          No
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
          
          {/* Reactions feed showing partner's emoji reactions */}
          {reactions.length > 0 && (
            <div className="space-y-2">
              <p className="text-white/60 text-sm font-medium">Recent Reactions</p>
              <div className="flex flex-wrap gap-2">
                {reactions.slice(0, 15).map((reaction) => {
                  const isOwnReaction = reaction.userId === user?.id;
                  return (
                    <div 
                      key={reaction.id} 
                      className={`flex items-center gap-1 px-2 py-1 rounded-full text-sm ${
                        isOwnReaction 
                          ? 'bg-[#8B0000]/30 border border-[#8B0000]/50' 
                          : 'bg-[#8B0000]/30 border border-[#8B0000]/50'
                      }`}
                      data-testid={`reaction-${reaction.id}`}
                    >
                      <span className="text-lg">{reaction.emoji}</span>
                      <span className="text-white/80 text-xs">
                        {isOwnReaction ? 'You' : reaction.user?.username || 'Partner'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <Dialog open={showPollCreator} onOpenChange={setShowPollCreator}>
          <DialogContent className="bg-[#1a1625] border-white/10 text-white">
            <DialogHeader>
              <DialogTitle>Create a Poll</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                placeholder="Ask a question..."
                value={pollQuestion}
                onChange={(e) => setPollQuestion(e.target.value)}
                className="bg-[#120808]/10 border-white/20 text-white"
                data-testid="input-poll-question"
              />
              <Button
                onClick={handleCreatePoll}
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000]"
                data-testid="button-submit-poll"
              >
                Create Poll
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0505] via-[#120808] to-[#0A0505] p-4">
      <div className="max-w-lg mx-auto pt-8">
        <div className="text-center mb-8">
          <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#6B0000] flex items-center justify-center">
            <Play className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-2">Watch Together</h1>
          <p className="text-white/60">
            Watch videos with your date and react in real-time
          </p>
        </div>

        <Tabs value={tab} onValueChange={(v) => setTab(v as "create" | "join")}>
          <TabsList className="w-full bg-[#120808]/5 mb-6">
            <TabsTrigger value="create" className="flex-1" data-testid="tab-create">
              Create Room
            </TabsTrigger>
            <TabsTrigger value="join" className="flex-1" data-testid="tab-join">
              Join Room
            </TabsTrigger>
          </TabsList>

          <TabsContent value="create">
            <Card className="bg-[#120808]/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Start a Watch Party</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-white/60 text-sm mb-2 block">
                    YouTube Video URL
                  </label>
                  <Input
                    placeholder="https://youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="bg-[#120808]/10 border-white/20 text-white"
                    data-testid="input-video-url"
                  />
                </div>
                <Button
                  onClick={handleCreateRoom}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000]"
                  data-testid="button-create-room"
                >
                  {isLoading ? "Creating..." : "Create Watch Room"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="join">
            <Card className="bg-[#120808]/5 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Join a Watch Party</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-white/60 text-sm mb-2 block">
                    Room Code
                  </label>
                  <Input
                    placeholder="Enter 6-character code"
                    value={joinCode}
                    onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                    maxLength={6}
                    className="bg-[#120808]/10 border-white/20 text-white text-center text-2xl tracking-widest"
                    data-testid="input-join-code"
                  />
                </div>
                <Button
                  onClick={handleJoinRoom}
                  disabled={isLoading || joinCode.length !== 6}
                  className="w-full bg-gradient-to-r from-[#8B0000] to-[#6B0000]"
                  data-testid="button-join-room"
                >
                  {isLoading ? "Joining..." : "Join Watch Party"}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="mt-8 p-6 rounded-xl bg-[#120808]/5 border border-white/10">
          <h3 className="text-white font-semibold mb-4">How it works</h3>
          <div className="space-y-3 text-white/60 text-sm">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#8B0000]/20 flex items-center justify-center text-[#DC143C] text-xs">1</div>
              <p>Create a room with a YouTube video or join with a code</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#8B0000]/20 flex items-center justify-center text-[#DC143C] text-xs">2</div>
              <p>Share the room code with your date</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#8B0000]/20 flex items-center justify-center text-[#DC143C] text-xs">3</div>
              <p>React together with emojis and create polls</p>
            </div>
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-[#8B0000]/20 flex items-center justify-center text-[#DC143C] text-xs">4</div>
              <p>See your "sync score" - how in-tune your reactions were!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
