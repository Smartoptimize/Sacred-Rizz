import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { motion, AnimatePresence } from "framer-motion";
import { Copy, Check, Gift, Sparkles, Users, Zap, Crown, Share2 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

interface InviteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface ReferralData {
  referralCode: string;
  referralCount: number;
  referralXpEarned: number;
  referralApEarned: number;
  referrals: Array<{
    id: number;
    status: string | null;
    xpReward: number | null;
    apReward: number | null;
    createdAt: Date | null;
  }>;
  rewardPerReferral: { xp: number; ap: number };
}

export function InviteModal({ open, onOpenChange }: InviteModalProps) {
  const [copied, setCopied] = useState(false);
  const [referralInput, setReferralInput] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: referralData, isLoading } = useQuery<ReferralData>({
    queryKey: ["/api/referral/code"],
    queryFn: async () => {
      const res = await fetch("/api/referral/code", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch referral data");
      return res.json();
    },
    enabled: open,
  });

  const applyReferralMutation = useMutation({
    mutationFn: async (code: string) => {
      const res = await fetch("/api/referral/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message);
      }
      return res.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Referral Applied!",
        description: data.message,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/referral/code"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/referral/stats"] });
      setReferralInput("");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = async () => {
    if (referralData?.referralCode) {
      await navigator.clipboard.writeText(referralData.referralCode);
      setCopied(true);
      toast({
        title: "Copied!",
        description: "Your referral code is ready to share",
      });
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareReferral = async () => {
    if (referralData?.referralCode && navigator.share) {
      try {
        await navigator.share({
          title: "Join Sacred Rizz",
          text: `Use my referral code ${referralData.referralCode} to get bonus XP and AP when you sign up!`,
          url: window.location.origin,
        });
      } catch (err) {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  const handleApplyReferral = () => {
    if (referralInput.trim()) {
      applyReferralMutation.mutate(referralInput.trim().toUpperCase());
    }
  };

  const rewards = [
    { icon: Zap, label: "You earn", value: `${referralData?.rewardPerReferral?.xp || 250} XP` },
    { icon: Sparkles, label: "You earn", value: `${referralData?.rewardPerReferral?.ap || 50} AP` },
    { icon: Gift, label: "Friend gets", value: "100 XP + 25 AP" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-[#0A0505] via-[#2A0202]/20 to-[#0A0505] border-[#8B0000]/30">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-2xl text-glow">
            <Crown className="w-6 h-6 text-#CD7F32" />
            Invite Friends
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <motion.div 
            className="luxury-card p-4 text-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Users className="w-5 h-5 text-#DC143C" />
              <span className="text-sm text-[#CD7F32]">Total Referrals</span>
            </div>
            <div className="text-4xl font-bold text-glow">
              {referralData?.referralCount || 0}
            </div>
            <div className="text-xs text-[#A97142]/80 mt-1">
              Earned: {referralData?.referralXpEarned || 0} XP | {referralData?.referralApEarned || 0} AP
            </div>
          </motion.div>

          <div className="grid grid-cols-3 gap-2">
            {rewards.map((reward, i) => (
              <motion.div
                key={i}
                className="luxury-card p-3 text-center"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
              >
                <reward.icon className="w-5 h-5 mx-auto text-#CD7F32 mb-1" />
                <div className="text-xs text-[#A97142]/80">{reward.label}</div>
                <div className="text-sm font-bold text-white">{reward.value}</div>
              </motion.div>
            ))}
          </div>

          <div className="space-y-2">
            <Label className="text-[#CD7F32]">Your Referral Code</Label>
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Input
                  value={referralData?.referralCode || "Loading..."}
                  readOnly
                  className="bg-[#120808]/50 border-[#8B0000]/30 text-center text-lg font-mono tracking-widest"
                  data-testid="referral-code-display"
                />
              </div>
              <Button
                onClick={copyToClipboard}
                variant="outline"
                className="border-[#8B0000]/30 hover:bg-[#8B0000]/20"
                data-testid="button-copy-referral"
              >
                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              </Button>
            </div>
          </div>

          <Button
            onClick={shareReferral}
            className="w-full glow-pulse bg-gradient-to-r from-[#6B0000] to-[#6B0000] hover:from-[#8B0000] hover:to-[#8B0000]"
            data-testid="button-share-referral"
          >
            <Share2 className="w-4 h-4 mr-2" />
            Share & Invite Friends
          </Button>

          <div className="border-t border-[#8B0000]/20 pt-4 space-y-2">
            <Label className="text-[#CD7F32]">Have a referral code?</Label>
            <div className="flex gap-2">
              <Input
                value={referralInput}
                onChange={(e) => setReferralInput(e.target.value.toUpperCase())}
                placeholder="Enter code"
                className="bg-[#120808]/50 border-[#8B0000]/30 font-mono tracking-widest"
                data-testid="input-referral-code"
              />
              <Button
                onClick={handleApplyReferral}
                disabled={!referralInput.trim() || applyReferralMutation.isPending}
                className="bg-[#8C5E32] hover:bg-[#A97142]"
                data-testid="button-apply-referral"
              >
                <Gift className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <AnimatePresence>
            {referralData?.referrals && referralData.referrals.length > 0 && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-2"
              >
                <Label className="text-[#CD7F32]">Recent Referrals</Label>
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {referralData.referrals.slice(0, 5).map((ref: any) => (
                    <div
                      key={ref.id}
                      className="flex justify-between items-center p-2 rounded bg-[#120808]/30"
                    >
                      <span className="text-sm text-[#A97142]">Friend #{ref.id}</span>
                      <span className="text-xs text-green-400">+{ref.xpReward} XP</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </DialogContent>
    </Dialog>
  );
}
