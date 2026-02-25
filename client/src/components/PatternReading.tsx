import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Sparkles, Moon, Zap, Heart, TrendingUp, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface PersonalReading {
  currentPattern: string;
  timingTheme: { theme: string; description: string; intensity: number };
  growthEdge: string;
  connectionAdvice: string;
  cosmicMood: string;
  dailyEnergy: { energy: string; advice: string; intensity: number };
}

export default function PatternReading() {
  const { data: reading, isLoading } = useQuery<PersonalReading>({
    queryKey: ["/api/pattern/reading"],
    queryFn: async () => {
      const res = await fetch("/api/pattern/reading", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch reading");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-[#2A0202]/30 to-[#2A0202]/30 border-[#8B0000]/30 animate-pulse">
        <CardContent className="p-6 h-48" />
      </Card>
    );
  }

  if (!reading) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="bg-gradient-to-br from-[#2A0202]/30 to-[#2A0202]/30 border-[#8B0000]/30 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-5 h-5 text-#DC143C" />
            <h3 className="text-lg font-semibold text-white">Your Pattern Today</h3>
            <span className="ml-auto text-sm text-[#CD7F32] bg-[#8B0000]/20 px-2 py-0.5 rounded-full">
              {reading.cosmicMood}
            </span>
          </div>

          <p className="text-[#A97142] mb-6 leading-relaxed">
            {reading.currentPattern}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[#120808]/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <TrendingUp className="w-4 h-4 text-#CD7F32" />
                <span className="text-sm font-medium text-white">{reading.timingTheme.theme}</span>
              </div>
              <p className="text-xs text-[#A97142]/80 mb-2">{reading.timingTheme.description}</p>
              <Progress value={reading.timingTheme.intensity * 100} className="h-1.5" />
            </div>

            <div className="bg-[#120808]/5 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-2">
                <Moon className="w-4 h-4 text-#CD7F32" />
                <span className="text-sm font-medium text-white">{reading.dailyEnergy.energy}</span>
              </div>
              <p className="text-xs text-[#A97142]/80 mb-2">{reading.dailyEnergy.advice}</p>
              <Progress value={reading.dailyEnergy.intensity * 100} className="h-1.5" />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-[#2A0202]/20 to-[#2A0202]/20 border-[#8B0000]/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Heart className="w-4 h-4 text-[#DC143C]" />
              <span className="text-sm font-medium text-white">Growth Edge</span>
            </div>
            <p className="text-sm text-[#A97142]">{reading.growthEdge}</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-teal-900/20 to-cyan-900/20 border-teal-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="w-4 h-4 text-teal-400" />
              <span className="text-sm font-medium text-white">Connection Tip</span>
            </div>
            <p className="text-sm text-[#A97142]">{reading.connectionAdvice}</p>
          </CardContent>
        </Card>
      </div>
    </motion.div>
  );
}
