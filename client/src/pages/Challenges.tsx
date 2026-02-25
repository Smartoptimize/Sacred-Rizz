import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Swords, Search, Clock, CheckCircle, XCircle, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { formatDistanceToNow } from "date-fns";
import type { Challenge, User } from "@shared/schema";

import swordsImage from "@assets/generated_images/crossed_swords_dramatic_lighting.png";

export default function Challenges() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [selectedOpponent, setSelectedOpponent] = useState<User | null>(null);
  const [stakes, setStakes] = useState(50);

  const { data: challenges = [], isLoading } = useQuery<Challenge[]>({
    queryKey: ["/api/challenges"],
    enabled: isAuthenticated,
  });

  const searchMutation = useMutation({
    mutationFn: async (q: string) => {
      const res = await fetch(`/api/search/users?q=${encodeURIComponent(q)}`);
      return res.json();
    },
    onSuccess: (data) => setSearchResults(data),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/challenges", {
        challengedId: selectedOpponent!.id,
        stakes,
        mode: "classic",
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
      setSelectedOpponent(null);
      setSearchQuery("");
      setSearchResults([]);
    },
  });

  const acceptMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PATCH", `/api/challenges/${id}`, { status: "accepted" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
    },
  });

  const declineMutation = useMutation({
    mutationFn: async (id: number) => {
      return apiRequest("PATCH", `/api/challenges/${id}`, { status: "declined" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/challenges"] });
    },
  });

  const pendingReceived = challenges.filter(c => c.challengedId === user?.id && c.status === "pending");
  const pendingSent = challenges.filter(c => c.challengerId === user?.id && c.status === "pending");
  const completed = challenges.filter(c => c.status === "completed");

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <Swords className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
        <p className="text-[#A97142]/80">Sign in to challenge other charmers</p>
        <a href="/api/login">
          <Button className="mt-4 bg-[#8B0000]">Sign In</Button>
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={swordsImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0A0505]/95 via-[#0A0505]/70 to-[#0A0505]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(139, 0, 0, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(139, 0, 0, 0.2), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Intimate Duels</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper">Cross swords with worthy rivals... winner takes all</p>
          </div>
        </div>
      </motion.div>

      <div className="luxury-card p-4 sm:p-6 mb-6 sm:mb-8">
        <h2 className="text-xl font-semibold text-white mb-4">Find Your Rival</h2>
        
        <div className="flex gap-3 mb-4">
          <Input
            data-testid="input-search-opponent"
            placeholder="Search by username..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="bg-[#120808]/5 border-white/10 text-white"
          />
          <Button
            data-testid="button-search-opponent"
            onClick={() => searchMutation.mutate(searchQuery)}
            disabled={!searchQuery || searchMutation.isPending}
            className="bg-[#8B0000] hover:bg-[#6B0000]"
          >
            <Search className="h-4 w-4" />
          </Button>
        </div>

        {searchResults.length > 0 && !selectedOpponent && (
          <div className="space-y-2 mb-4">
            {searchResults.filter(u => u.id !== user?.id).map(u => (
              <div
                key={u.id}
                data-testid={`search-result-${u.id}`}
                onClick={() => setSelectedOpponent(u)}
                className="flex items-center gap-3 p-3 bg-[#120808]/5 rounded-lg cursor-pointer hover:bg-[#120808]/10 transition-colors"
              >
                <Avatar className="h-10 w-10">
                  <AvatarImage src={u.profileImageUrl || undefined} />
                  <AvatarFallback className="bg-[#8B0000]">{(u.firstName?.[0] || "?").toUpperCase()}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-white font-semibold">{u.username || u.firstName}</p>
                  <p className="text-sm text-[#A97142]/80">Level {u.level}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {selectedOpponent && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-[#8B0000]/20 rounded-lg">
              <Avatar className="h-12 w-12">
                <AvatarImage src={selectedOpponent.profileImageUrl || undefined} />
                <AvatarFallback className="bg-[#8B0000]">{(selectedOpponent.firstName?.[0] || "?").toUpperCase()}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <p className="text-white font-semibold">{selectedOpponent.username || selectedOpponent.firstName}</p>
                <p className="text-sm text-[#A97142]/80">Level {selectedOpponent.level} • {selectedOpponent.highestScore} Best Score</p>
              </div>
              <Button variant="ghost" size="sm" onClick={() => setSelectedOpponent(null)}>
                <XCircle className="h-5 w-5" />
              </Button>
            </div>

            <div className="flex items-center gap-4">
              <label className="text-[#A97142]/80">Stakes (AP):</label>
              <Input
                data-testid="input-stakes"
                type="number"
                value={stakes}
                onChange={(e) => setStakes(parseInt(e.target.value) || 0)}
                className="w-24 bg-[#120808]/5 border-white/10 text-white"
              />
              <Zap className="h-5 w-5 text-yellow-400" />
            </div>

            <Button
              data-testid="button-send-challenge"
              onClick={() => createMutation.mutate()}
              disabled={createMutation.isPending}
              className="w-full bg-[#8B0000] hover:bg-[#6B0000]"
            >
              <Swords className="h-4 w-4 mr-2" />
              {createMutation.isPending ? "Sending..." : "Send Challenge"}
            </Button>
          </div>
        )}
      </div>

      {pendingReceived.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-yellow-400" />
            Challenges Received
          </h2>
          <div className="space-y-3">
            {pendingReceived.map((challenge) => (
              <motion.div
                key={challenge.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                data-testid={`challenge-received-${challenge.id}`}
                className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-center justify-between"
              >
                <div>
                  <p className="text-white font-semibold">Challenge from User #{challenge.challengerId}</p>
                  <p className="text-sm text-[#A97142]/80">Stakes: {challenge.stakes} AP</p>
                </div>
                <div className="flex gap-2">
                  <Button
                    data-testid={`button-accept-${challenge.id}`}
                    size="sm"
                    onClick={() => acceptMutation.mutate(challenge.id)}
                    className="bg-green-500 hover:bg-green-600"
                  >
                    <CheckCircle className="h-4 w-4 mr-1" />
                    Accept
                  </Button>
                  <Button
                    data-testid={`button-decline-${challenge.id}`}
                    size="sm"
                    variant="outline"
                    onClick={() => declineMutation.mutate(challenge.id)}
                    className="border-[#8B0000] text-[#8B0000] hover:bg-[#8B0000]/20"
                  >
                    <XCircle className="h-4 w-4 mr-1" />
                    Decline
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {pendingSent.length > 0 && (
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Clock className="h-5 w-5 text-[#DC143C]" />
            Challenges Sent
          </h2>
          <div className="space-y-3">
            {pendingSent.map((challenge) => (
              <div
                key={challenge.id}
                data-testid={`challenge-sent-${challenge.id}`}
                className="bg-[#8B0000]/10 border border-[#8B0000]/30 rounded-xl p-4"
              >
                <p className="text-white">Awaiting response from User #{challenge.challengedId}</p>
                <p className="text-sm text-[#A97142]/80">Stakes: {challenge.stakes} AP</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {completed.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-[#DC143C]" />
            Completed Duels
          </h2>
          <div className="space-y-3">
            {completed.slice(0, 10).map((challenge) => (
              <div
                key={challenge.id}
                data-testid={`challenge-completed-${challenge.id}`}
                className="bg-[#120808]/5 border border-white/10 rounded-xl p-4"
              >
                <p className="text-white">
                  {challenge.winnerId === user?.id ? "You won!" : "You lost"} against User #{challenge.winnerId === user?.id ? challenge.challengedId : challenge.challengerId}
                </p>
                <p className="text-sm text-[#A97142]/80">Stakes: {challenge.stakes} AP</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
