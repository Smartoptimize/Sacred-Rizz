import { motion } from "framer-motion";
import { Heart, Sparkles, TrendingUp, MessageCircle, Zap, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";

interface BondReportData {
  overallCompatibility: number;
  bondTheme: string;
  dynamics: string[];
  strengthAreas: string[];
  growthAreas: string[];
  timingInsight: string;
  communicationStyle: string;
}

interface BondReportProps {
  report: BondReportData;
  partnerName?: string;
}

export default function BondReport({ report, partnerName = "Your Match" }: BondReportProps) {
  const compatibilityColor = report.overallCompatibility >= 75 
    ? "text-green-400" 
    : report.overallCompatibility >= 50 
    ? "text-#CD7F32" 
    : "text-[#DC143C]";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4"
    >
      <Card className="bg-gradient-to-br from-[#2A0202]/30 to-[#2A0202]/30 border-[#8B0000]/30 overflow-hidden">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#DC143C]" />
              <h3 className="text-lg font-semibold text-white">Your Bond with {partnerName}</h3>
            </div>
            <Badge className="bg-[#8B0000]/20 text-[#CD7F32] border-[#8B0000]/30">
              {report.bondTheme}
            </Badge>
          </div>

          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1">
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#A97142]/80">Compatibility</span>
                <span className={`font-semibold ${compatibilityColor}`}>
                  {report.overallCompatibility}%
                </span>
              </div>
              <Progress value={report.overallCompatibility} className="h-2" />
            </div>
          </div>

          <div className="space-y-3">
            {report.dynamics.map((dynamic, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-start gap-3 bg-[#120808]/5 rounded-lg p-3"
              >
                <Sparkles className="w-4 h-4 text-#DC143C mt-0.5 flex-shrink-0" />
                <p className="text-sm text-[#A97142]">{dynamic}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="bg-gradient-to-br from-green-900/20 to-emerald-900/20 border-green-500/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-sm font-medium text-white">Your Strengths</span>
            </div>
            <ul className="space-y-2">
              {report.strengthAreas.map((strength, index) => (
                <li key={index} className="text-xs text-[#A97142]/80 flex items-start gap-2">
                  <span className="text-green-400 mt-1">•</span>
                  {strength}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-[#2A0202]/20 to-[#2A0202]/20 border-[#A97142]/20">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <AlertCircle className="w-4 h-4 text-#CD7F32" />
              <span className="text-sm font-medium text-white">Growth Areas</span>
            </div>
            <ul className="space-y-2">
              {report.growthAreas.map((area, index) => (
                <li key={index} className="text-xs text-[#A97142]/80 flex items-start gap-2">
                  <span className="text-#CD7F32 mt-1">•</span>
                  {area}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-br from-blue-900/20 to-[#2A0202]/20 border-[#8B0000]/20">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Zap className="w-4 h-4 text-#CD7F32" />
                <span className="text-sm font-medium text-white">Timing Insight</span>
              </div>
              <p className="text-xs text-[#A97142]/80">{report.timingInsight}</p>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-2">
                <MessageCircle className="w-4 h-4 text-[#DC143C]" />
                <span className="text-sm font-medium text-white">Communication</span>
              </div>
              <p className="text-xs text-[#A97142]/80">{report.communicationStyle}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
