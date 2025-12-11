import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Users, Plus, Crown, Sparkles, Shield } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import type { Club } from "@shared/schema";

import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";

export default function Clubs() {
  const { isAuthenticated, user } = useAuth();
  const queryClient = useQueryClient();
  const [newClubName, setNewClubName] = useState("");
  const [newClubDescription, setNewClubDescription] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);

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
    },
  });

  const isMember = (clubId: number) => myClubs.some(c => c.id === clubId);

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-6">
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
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(236, 72, 153, 0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Inner Circles</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper">Find your tribe... rise together in desire</p>
          </div>
        </div>
      </motion.div>
      
      <div className="flex justify-end mb-6">

        {isAuthenticated && (
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-club" className="bg-[#F04D98] hover:bg-[#d4427f]">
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
                  className="w-full bg-[#F04D98] hover:bg-[#d4427f]"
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
            className="flex items-center gap-2 text-rose-400"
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
              className="bg-white/5 border border-white/10 rounded-2xl p-6 hover:bg-white/10 transition-colors"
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
                      data-testid={`button-leave-club-${club.id}`}
                      variant="outline"
                      size="sm"
                      onClick={() => leaveMutation.mutate(club.id)}
                      disabled={leaveMutation.isPending || user?.id === club.ownerId}
                      className="border-white/20 text-white hover:bg-white/10"
                    >
                      {user?.id === club.ownerId ? (
                        <>
                          <Shield className="h-4 w-4 mr-1" />
                          Owner
                        </>
                      ) : (
                        "Leave"
                      )}
                    </Button>
                  ) : (
                    <Button
                      data-testid={`button-join-club-${club.id}`}
                      size="sm"
                      onClick={() => joinMutation.mutate(club.id)}
                      disabled={joinMutation.isPending}
                      className="bg-[#F04D98] hover:bg-[#d4427f]"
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
