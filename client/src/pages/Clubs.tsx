import { useState, useRef, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Users, Plus, Crown, Sparkles, Shield, Send, MessageCircle, 
  Calendar, Trophy, ArrowLeft, X, Clock, Zap, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow, format } from "date-fns";
import type { Club, User, ClubMessage, ClubEvent } from "@shared/schema";

import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";

type ClubWithDetails = Club & {
  members?: (User & { role?: string })[];
  messages?: (ClubMessage & { user: User })[];
  events?: ClubEvent[];
};

function ClubChat({ 
  clubId, 
  messages, 
  onSend,
  isLoading
}: { 
  clubId: number;
  messages: (ClubMessage & { user: User })[];
  onSend: (content: string) => void;
  isLoading: boolean;
}) {
  const [newMessage, setNewMessage] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = () => {
    if (newMessage.trim()) {
      onSend(newMessage);
      setNewMessage("");
    }
  };

  return (
    <div className="flex flex-col h-[400px]">
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center">
            <MessageCircle className="h-12 w-12 text-white/20 mb-3" />
            <p className="text-white/40 text-sm">No messages yet</p>
            <p className="text-white/30 text-xs">Be the first to say something!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => {
              const isOwn = msg.userId === user?.id;
              return (
                <motion.div
                  key={msg.id || idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
                >
                  <Avatar className="h-8 w-8 border border-white/20 flex-shrink-0">
                    <AvatarImage src={msg.user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-indigo-500 text-white text-xs">
                      {(msg.user?.firstName?.[0] || "?").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className={`max-w-[70%] ${isOwn ? 'text-right' : ''}`}>
                    <p className="text-xs text-white/50 mb-1">
                      {msg.user?.username || msg.user?.firstName || "Anonymous"}
                    </p>
                    <div className={`rounded-2xl px-4 py-2 ${
                      isOwn 
                        ? 'bg-gradient-to-r from-indigo-500 to-blue-600 text-white' 
                        : 'bg-white/10 text-white'
                    }`}>
                      <p className="text-sm">{msg.content}</p>
                    </div>
                    <p className="text-xs text-white/30 mt-1">
                      {msg.createdAt ? formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true }) : "now"}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </ScrollArea>

      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            className="bg-white/5 border-white/10 text-white rounded-xl"
            data-testid="input-club-chat"
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <Button 
            onClick={handleSend}
            disabled={!newMessage.trim() || isLoading}
            className="bg-indigo-500 hover:bg-indigo-600 rounded-xl"
            data-testid="button-send-club-message"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}

function ClubDetailView({ 
  club, 
  onBack,
  onLeave
}: { 
  club: ClubWithDetails;
  onBack: () => void;
  onLeave: () => void;
}) {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const { data: clubDetails } = useQuery<ClubWithDetails>({
    queryKey: ["/api/clubs", club.id, "details"],
    queryFn: async () => {
      const [membersRes, messagesRes, eventsRes] = await Promise.all([
        fetch(`/api/clubs/${club.id}/members`),
        fetch(`/api/clubs/${club.id}/messages`),
        fetch(`/api/clubs/${club.id}/events`),
      ]);
      const [members, messages, events] = await Promise.all([
        membersRes.ok ? membersRes.json() : [],
        messagesRes.ok ? messagesRes.json() : [],
        eventsRes.ok ? eventsRes.json() : [],
      ]);
      return { ...club, members, messages, events };
    },
    refetchInterval: 5000,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest("POST", `/api/clubs/${club.id}/messages`, { content });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clubs", club.id, "details"] });
    },
  });

  const members = clubDetails?.members || [];
  const messages = clubDetails?.messages || [];
  const events = clubDetails?.events || [];

  return (
    <motion.div
      initial={{ opacity: 0, x: 100 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 100 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4 mb-6">
        <Button
          variant="ghost"
          size="icon"
          onClick={onBack}
          className="text-white/70 hover:text-white"
          data-testid="button-back-clubs"
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-3 flex-1">
          <div 
            className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl"
            style={{ backgroundColor: `${club.color}30` }}
          >
            {club.icon}
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{club.name}</h2>
            <p className="text-white/60 text-sm">{club.memberCount} members</p>
          </div>
        </div>

        {isAuthenticated && user?.id !== club.ownerId && (
          <Button
            variant="outline"
            onClick={onLeave}
            className="border-white/20 text-white hover:bg-white/10"
            data-testid="button-leave-club-detail"
          >
            Leave Club
          </Button>
        )}
      </div>

      <div className="bg-white/5 border border-white/10 rounded-2xl overflow-hidden">
        <Tabs defaultValue="chat" className="w-full">
          <TabsList className="w-full bg-white/5 border-b border-white/10 rounded-none p-0 h-auto">
            <TabsTrigger 
              value="chat" 
              className="flex-1 py-3 rounded-none data-[state=active]:bg-white/10 data-[state=active]:text-indigo-400"
              data-testid="tab-club-chat"
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Chat
            </TabsTrigger>
            <TabsTrigger 
              value="members" 
              className="flex-1 py-3 rounded-none data-[state=active]:bg-white/10 data-[state=active]:text-indigo-400"
              data-testid="tab-club-members"
            >
              <Users className="h-4 w-4 mr-2" />
              Members ({members.length})
            </TabsTrigger>
            <TabsTrigger 
              value="events" 
              className="flex-1 py-3 rounded-none data-[state=active]:bg-white/10 data-[state=active]:text-indigo-400"
              data-testid="tab-club-events"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Events
            </TabsTrigger>
            <TabsTrigger 
              value="leaderboard" 
              className="flex-1 py-3 rounded-none data-[state=active]:bg-white/10 data-[state=active]:text-indigo-400"
              data-testid="tab-club-leaderboard"
            >
              <Trophy className="h-4 w-4 mr-2" />
              Leaders
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="m-0">
            <ClubChat 
              clubId={club.id}
              messages={messages}
              onSend={(content) => sendMessageMutation.mutate(content)}
              isLoading={sendMessageMutation.isPending}
            />
          </TabsContent>

          <TabsContent value="members" className="m-0 p-4">
            <div className="space-y-3">
              {members.map((member, idx) => (
                <div 
                  key={member.id || idx}
                  className="flex items-center gap-3 p-3 bg-white/5 rounded-xl"
                >
                  <Avatar className="h-10 w-10 border border-white/20">
                    <AvatarImage src={member.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-indigo-500 text-white">
                      {(member.firstName?.[0] || "?").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-white font-medium">
                      {member.username || member.firstName || "Anonymous"}
                    </p>
                    <p className="text-white/50 text-sm">{member.title || "Member"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {member.id === club.ownerId && (
                      <Crown className="h-4 w-4 text-yellow-400" />
                    )}
                    <span className="text-xs text-indigo-400 bg-indigo-500/20 px-2 py-1 rounded-full">
                      Lvl {member.level || 1}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="events" className="m-0 p-4">
            {events.length === 0 ? (
              <div className="text-center py-12">
                <Calendar className="h-12 w-12 mx-auto mb-3 text-white/20" />
                <p className="text-white/40">No upcoming events</p>
              </div>
            ) : (
              <div className="space-y-3">
                {events.map((event, idx) => (
                  <div 
                    key={event.id || idx}
                    className="p-4 bg-white/5 rounded-xl border border-white/10"
                  >
                    <h4 className="text-white font-semibold">{event.title}</h4>
                    <p className="text-white/60 text-sm mt-1">{event.description}</p>
                    <div className="flex items-center gap-4 mt-3 text-xs text-white/50">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {event.startTime ? format(new Date(event.startTime), "PPp") : "TBD"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {event.participantCount || 0} attending
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="leaderboard" className="m-0 p-4">
            <div className="space-y-3">
              {members
                .sort((a, b) => (b.totalXp || 0) - (a.totalXp || 0))
                .slice(0, 10)
                .map((member, idx) => (
                  <div 
                    key={member.id || idx}
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-xl"
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold ${
                      idx === 0 ? 'bg-yellow-500 text-black' :
                      idx === 1 ? 'bg-gray-300 text-black' :
                      idx === 2 ? 'bg-amber-600 text-white' :
                      'bg-white/10 text-white/60'
                    }`}>
                      {idx + 1}
                    </div>
                    <Avatar className="h-8 w-8 border border-white/20">
                      <AvatarImage src={member.profileImageUrl || undefined} />
                      <AvatarFallback className="bg-indigo-500 text-white text-xs">
                        {(member.firstName?.[0] || "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">
                        {member.username || member.firstName}
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-amber-400">
                      <Zap className="h-4 w-4" />
                      <span className="font-bold">{(member.totalXp || 0).toLocaleString()}</span>
                    </div>
                  </div>
                ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </motion.div>
  );
}

export default function Clubs() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [newClubName, setNewClubName] = useState("");
  const [newClubDescription, setNewClubDescription] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedClub, setSelectedClub] = useState<Club | null>(null);

  const { data: clubs = [], isLoading } = useQuery<Club[]>({
    queryKey: ["/api/clubs"],
  });

  const { data: myClubs = [] } = useQuery<Club[]>({
    queryKey: ["/api/my-clubs"],
    enabled: isAuthenticated,
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/clubs", { name: newClubName, description: newClubDescription });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clubs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-clubs"] });
      setNewClubName("");
      setNewClubDescription("");
      setDialogOpen(false);
    },
  });

  const joinMutation = useMutation({
    mutationFn: async (clubId: number) => {
      return apiRequest("POST", `/api/clubs/${clubId}/join`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clubs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-clubs"] });
    },
  });

  const leaveMutation = useMutation({
    mutationFn: async (clubId: number) => {
      return apiRequest("POST", `/api/clubs/${clubId}/leave`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clubs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-clubs"] });
      setSelectedClub(null);
    },
  });

  const isMember = (clubId: number) => myClubs.some(c => c.id === clubId);

  if (selectedClub && isMember(selectedClub.id)) {
    return (
      <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
        <ClubDetailView 
          club={selectedClub}
          onBack={() => setSelectedClub(null)}
          onLeave={() => leaveMutation.mutate(selectedClub.id)}
        />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={toastImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(236, 72, 153, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Inner Circles</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper mb-1">Find your tribe... rise together in desire</p>
            <p className="text-white/50 text-xs sm:text-sm max-w-md">Join or create private communities. Chat with like-minded people, share wins, compete on club leaderboards, and attend exclusive events together.</p>
          </div>
        </div>
      </motion.div>
      
      <div className="flex justify-end mb-6">
        {isAuthenticated && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-club" className="bg-[#6366F1] hover:bg-[#4338CA]">
                <Plus className="h-4 w-4 mr-2" />
                Create Club
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-[#151320] border-white/10">
              <DialogHeader>
                <DialogTitle className="text-white">Create a New Club</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 pt-4">
                <Input
                  data-testid="input-club-name"
                  placeholder="Club name..."
                  value={newClubName}
                  onChange={(e) => setNewClubName(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
                <Input
                  data-testid="input-club-description"
                  placeholder="Description..."
                  value={newClubDescription}
                  onChange={(e) => setNewClubDescription(e.target.value)}
                  className="bg-white/5 border-white/10 text-white"
                />
                <Button
                  data-testid="button-submit-club"
                  onClick={() => createMutation.mutate()}
                  disabled={!newClubName || createMutation.isPending}
                  className="w-full bg-[#6366F1] hover:bg-[#4338CA]"
                >
                  {createMutation.isPending ? "Creating..." : "Create Club"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <motion.div 
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="flex items-center gap-2 text-indigo-400"
          >
            <Users className="h-6 w-6 animate-bounce" />
            <span className="italic">Finding your people...</span>
          </motion.div>
        </div>
      ) : clubs.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Users className="h-16 w-16 mx-auto mb-4 opacity-20" />
          <p className="italic">Start something exclusive... create the first circle</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {clubs.map((club, index) => (
            <motion.div
              key={club.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              data-testid={`card-club-${club.id}`}
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors cursor-pointer"
              onClick={() => isMember(club.id) && setSelectedClub(club)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                    style={{ backgroundColor: `${club.color}30` }}
                  >
                    {club.icon}
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">{club.name}</h3>
                    <p className="text-sm text-gray-400">{club.memberCount} members</p>
                  </div>
                </div>
                {user?.id === club.ownerId && (
                  <Crown className="h-5 w-5 text-yellow-400" />
                )}
              </div>

              <p className="text-gray-400 mb-4 line-clamp-2">{club.description || "A sacred gathering of rizz masters."}</p>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Sparkles className="h-4 w-4" />
                  <span>{club.totalXp?.toLocaleString() || 0} Total XP</span>
                </div>

                {isAuthenticated && (
                  isMember(club.id) ? (
                    <Button
                      data-testid={`button-enter-club-${club.id}`}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedClub(club);
                      }}
                      className="bg-indigo-500 hover:bg-indigo-600"
                    >
                      Enter
                    </Button>
                  ) : (
                    <Button
                      data-testid={`button-join-club-${club.id}`}
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        joinMutation.mutate(club.id);
                      }}
                      disabled={joinMutation.isPending}
                      className="bg-[#6366F1] hover:bg-[#4338CA]"
                    >
                      Join
                    </Button>
                  )
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
