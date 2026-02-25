import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { 
  Sparkles, Star, Heart, Compass, Moon, Sun, Share2, 
  ChevronRight, Copy, Check 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import type { User } from "@shared/schema";

const mbtiDescriptions: Record<string, { title: string; desc: string }> = {
  "ENFP": { title: "The Champion", desc: "You light up every room with infectious enthusiasm and see possibilities everywhere." },
  "ENFJ": { title: "The Teacher", desc: "Your natural empathy helps others grow and reach their potential." },
  "ENTP": { title: "The Innovator", desc: "Quick-witted and curious, you love intellectual sparring and new ideas." },
  "ENTJ": { title: "The Commander", desc: "Your confidence and strategic mind make you a natural leader." },
  "INFP": { title: "The Healer", desc: "Deep and authentic, you seek meaningful connections that touch the soul." },
  "INFJ": { title: "The Counselor", desc: "Your intuition runs deep, and you understand others in ways they don't understand themselves." },
  "INTP": { title: "The Architect", desc: "Your brilliant mind sees patterns and possibilities others miss." },
  "INTJ": { title: "The Mastermind", desc: "Strategic and independent, you see life as a complex puzzle to solve." },
  "ESFP": { title: "The Performer", desc: "Life is your stage, and your spontaneous energy is magnetic." },
  "ESFJ": { title: "The Provider", desc: "Your warmth and care create spaces where everyone feels welcome." },
  "ESTP": { title: "The Dynamo", desc: "Action-oriented and charming, you thrive in the moment." },
  "ESTJ": { title: "The Supervisor", desc: "Reliable and organized, your presence brings order to chaos." },
  "ISFP": { title: "The Composer", desc: "Artistic and sensitive, you experience life with poetic depth." },
  "ISFJ": { title: "The Protector", desc: "Loyal and nurturing, you remember the details that matter most." },
  "ISTP": { title: "The Craftsman", desc: "Cool and analytical, you solve problems with elegant precision." },
  "ISTJ": { title: "The Inspector", desc: "Dependable and thorough, your word is your bond." },
};

const enneagramDescriptions: Record<string, { title: string; desc: string }> = {
  "1": { title: "The Perfectionist", desc: "You strive for integrity and hold yourself to high standards." },
  "2": { title: "The Helper", desc: "Love flows through your acts of care and generosity." },
  "3": { title: "The Achiever", desc: "Success and authenticity drive your ambitious spirit." },
  "4": { title: "The Individualist", desc: "Your depth of feeling creates art from life's experiences." },
  "5": { title: "The Investigator", desc: "Your curious mind seeks understanding of life's mysteries." },
  "6": { title: "The Loyalist", desc: "Your commitment to those you trust runs deeper than words." },
  "7": { title: "The Enthusiast", desc: "Joy and adventure are your natural companions." },
  "8": { title: "The Challenger", desc: "Your strength protects those who need championing." },
  "9": { title: "The Peacemaker", desc: "Your presence brings harmony to chaotic spaces." },
};

const loveLanguageDescriptions: Record<string, { title: string; icon: React.ElementType }> = {
  "words": { title: "Words of Affirmation", icon: Sparkles },
  "time": { title: "Quality Time", icon: Sun },
  "gifts": { title: "Receiving Gifts", icon: Star },
  "acts": { title: "Acts of Service", icon: Heart },
  "touch": { title: "Physical Touch", icon: Moon },
};

export default function ProfileReveal() {
  const { user: authUser } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [revealStage, setRevealStage] = useState(0);
  const [copied, setCopied] = useState(false);

  const { data: freshUser } = useQuery<User>({
    queryKey: ["/api/auth/user"],
  });

  const user = freshUser || authUser;
  const mbti = user?.mbtiType || "";
  const enneagram = user?.enneagramType || "";
  const loveReceive = user?.loveLanguageReceive || "";
  const loveGive = user?.loveLanguageGive || "";

  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
  }, []);

  const hasMbti = mbti && mbtiDescriptions[mbti];
  const hasEnneagram = enneagram && enneagramDescriptions[enneagram];
  const hasLove = loveReceive && loveLanguageDescriptions[loveReceive];

  const mbtiInfo = hasMbti ? mbtiDescriptions[mbti] : { title: "Your Mind Style", desc: "Complete personality assessments to discover" };
  const enneagramInfo = hasEnneagram ? enneagramDescriptions[enneagram] : { title: "Your Core Drive", desc: "Complete assessments to reveal" };
  const loveReceiveInfo = hasLove ? loveLanguageDescriptions[loveReceive] : { title: "Your Love Language", icon: Heart };
  const loveGiveInfo = loveLanguageDescriptions[loveGive] || loveLanguageDescriptions["words"];

  useEffect(() => {
    const timers = [
      setTimeout(() => setRevealStage(1), 500),
      setTimeout(() => setRevealStage(2), 2000),
      setTimeout(() => setRevealStage(3), 3500),
      setTimeout(() => setRevealStage(4), 5000),
    ];
    return () => timers.forEach(clearTimeout);
  }, []);

  const shareProfile = async () => {
    const shareText = `I'm ${mbtiInfo.title} (${mbti}) with Enneagram ${enneagram} - ${enneagramInfo.title}. Discover your cosmic profile on Sacred Rizz!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: "My Cosmic Profile",
          text: shareText,
          url: window.location.origin,
        });
      } catch (e) {
        copyToClipboard(shareText);
      }
    } else {
      copyToClipboard(shareText);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-[#0A0A0F] via-[#1A1A2F] to-[#0A0A0F] overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1 h-1 bg-[#120808] rounded-full"
            initial={{ 
              x: Math.random() * window.innerWidth, 
              y: Math.random() * window.innerHeight,
              opacity: 0,
            }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
            }}
            transition={{
              duration: 2 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 3,
            }}
          />
        ))}
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6 relative z-10">
        <AnimatePresence mode="wait">
          {revealStage === 0 && (
            <motion.div
              key="intro"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.2 }}
              className="text-center"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                <Sparkles className="h-10 w-10 text-white animate-pulse" />
              </div>
              <p className="text-xl text-[#A97142] font-light italic">
                "The stars have aligned..."
              </p>
            </motion.div>
          )}

          {revealStage >= 1 && revealStage < 4 && (
            <motion.div
              key="saphira"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center">
                <Sparkles className="h-8 w-8 text-white" />
              </div>
              <motion.p
                className="text-lg text-[#A97142] mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.3 }}
              >
                "{user?.firstName}, I see who you truly are..."
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: revealStage >= 2 ? 1 : 0, y: revealStage >= 2 ? 0 : 30 }}
                className="mb-6"
              >
                <div className="luxury-card p-6 text-center">
                  <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-[#8B0000]/20 flex items-center justify-center">
                    <Compass className="h-7 w-7 text-[#8B0000]" />
                  </div>
                  <p className="text-sm text-[#8B0000] font-medium mb-1">{mbti}</p>
                  <h3 className="text-2xl font-display font-bold text-white mb-2">
                    {mbtiInfo.title}
                  </h3>
                  <p className="text-[#A97142]/80 text-sm">{mbtiInfo.desc}</p>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: revealStage >= 3 ? 1 : 0, y: revealStage >= 3 ? 0 : 30 }}
                className="grid grid-cols-2 gap-4"
              >
                <div className="luxury-card p-4">
                  <Star className="h-5 w-5 text-[#DC143C] mx-auto mb-2" />
                  <p className="text-xs text-[#A97142]/60 mb-1">Core Drive</p>
                  <p className="text-sm font-medium text-white">{enneagramInfo.title}</p>
                </div>
                <div className="luxury-card p-4">
                  <Heart className="h-5 w-5 text-[#DC143C] mx-auto mb-2" />
                  <p className="text-xs text-[#A97142]/60 mb-1">Love Language</p>
                  <p className="text-sm font-medium text-white">{loveReceiveInfo.title}</p>
                </div>
              </motion.div>
            </motion.div>
          )}

          {revealStage >= 4 && (
            <motion.div
              key="complete"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center max-w-md w-full"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center"
              >
                <Star className="h-10 w-10 text-white" />
              </motion.div>
              
              <h1 className="text-3xl font-display font-bold text-white mb-2">
                Your Cosmic Profile
              </h1>
              <p className="text-[#A97142]/80 mb-8">
                {user?.firstName}'s unique constellation of traits
              </p>

              <div className="space-y-4 mb-8">
                <div className="luxury-card p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B0000]/20 flex items-center justify-center">
                      <Compass className="h-6 w-6 text-[#8B0000]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-xs text-[#A97142]/60">Mind Style</p>
                      <p className="font-medium text-white">{mbti} - {mbtiInfo.title}</p>
                    </div>
                  </div>
                </div>

                <div className="luxury-card p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B0000]/20 flex items-center justify-center">
                      <Star className="h-6 w-6 text-[#DC143C]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-xs text-[#A97142]/60">Core Drive</p>
                      <p className="font-medium text-white">Type {enneagram} - {enneagramInfo.title}</p>
                    </div>
                  </div>
                </div>

                <div className="luxury-card p-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-[#8B0000]/20 flex items-center justify-center">
                      <Heart className="h-6 w-6 text-[#DC143C]" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-xs text-[#A97142]/60">Love Language</p>
                      <p className="font-medium text-white">{loveReceiveInfo.title}</p>
                    </div>
                  </div>
                </div>
              </div>

              <Button
                onClick={shareProfile}
                variant="outline"
                className="w-full mb-3 border-[#CD7F32]/15 hover:bg-[#120808]"
                data-testid="button-share"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2 text-green-400" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Your Profile
                  </>
                )}
              </Button>

              <Button
                onClick={() => setLocation("/journey/practice")}
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:opacity-90 py-6"
                data-testid="button-continue"
              >
                Continue to Practice
                <ChevronRight className="h-5 w-5 ml-2" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
