import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart, Shield, Zap, MessageCircle, TrendingUp, Star,
  ChevronDown, ChevronUp, AlertTriangle, Info, Sparkles,
  ArrowLeft, Loader2, RefreshCw, Lock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const SUBSCORE_CONFIG: Record<string, { label: string; icon: any; color: string; description: string }> = {
  emotional_safety: {
    label: "Emotional Safety",
    icon: Shield,
    color: "#10B981",
    description: "How safe and secure you feel with each other",
  },
  attraction_desire: {
    label: "Attraction & Desire",
    icon: Heart,
    color: "#EF4444",
    description: "Natural magnetism and romantic chemistry",
  },
  communication_flow: {
    label: "Communication Flow",
    icon: MessageCircle,
    color: "#F04D98",
    description: "How naturally you understand each other",
  },
  long_term_stability: {
    label: "Long-Term Stability",
    icon: TrendingUp,
    color: "#F59E0B",
    description: "Potential for lasting connection over time",
  },
  growth_potential: {
    label: "Growth Potential",
    icon: Sparkles,
    color: "#F04D98",
    description: "How much you help each other evolve",
  },
};

function getScoreColor(score: number): string {
  if (score >= 80) return "#10B981";
  if (score >= 60) return "#F04D98";
  if (score >= 40) return "#F59E0B";
  return "#EF4444";
}

function getScoreLabel(score: number): string {
  if (score >= 85) return "Exceptional";
  if (score >= 70) return "Strong";
  if (score >= 55) return "Moderate";
  if (score >= 40) return "Developing";
  return "Challenging";
}

function OverallScoreRing({ score, confidence }: { score: number; confidence: { score: number; level: string } }) {
  const circumference = 2 * Math.PI * 80;
  const progress = (score / 100) * circumference;
  const color = getScoreColor(score);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative flex flex-col items-center"
    >
      <div className="relative w-48 h-48">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 180 180">
          <circle cx="90" cy="90" r="80" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
          <motion.circle
            cx="90" cy="90" r="80" fill="none"
            stroke={color} strokeWidth="8" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference - progress }}
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
            className="text-5xl font-bold text-white"
            data-testid="text-overall-score"
          >
            {score}
          </motion.span>
          <span className="text-sm text-[#C7B7D8] mt-1">out of 100</span>
        </div>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="mt-4 flex flex-col items-center gap-2"
      >
        <Badge
          className="text-sm px-4 py-1"
          style={{ backgroundColor: `${color}20`, color, borderColor: `${color}40` }}
          data-testid="badge-score-label"
        >
          {getScoreLabel(score)}
        </Badge>
        <div className="flex items-center gap-2 text-xs text-[#C7B7D8]">
          <div className={`w-2 h-2 rounded-full ${confidence.level === "high" ? "bg-green-500" : confidence.level === "medium" ? "bg-[#C6714E]" : "bg-[#F04D98]"}`} />
          <span data-testid="text-confidence">{confidence.score}% confidence ({confidence.level})</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function SubscoreBar({ category, score, delay }: { category: string; score: number; delay: number }) {
  const config = SUBSCORE_CONFIG[category];
  if (!config) return null;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.4 }}
      className="group"
      data-testid={`subscore-${category}`}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className="w-4 h-4" style={{ color: config.color }} />
          <span className="text-sm font-medium text-white">{config.label}</span>
        </div>
        <span className="text-sm font-bold" style={{ color: config.color }}>{score}%</span>
      </div>
      <div className="h-2 bg-[#1A0A12]/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: config.color }}
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ delay: delay + 0.2, duration: 0.8, ease: "easeOut" }}
        />
      </div>
      <p className="text-xs text-[#C7B7D8] mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {config.description}
      </p>
    </motion.div>
  );
}

function EngineCard({ engine, title, icon, data }: {
  engine: string;
  title: string;
  icon: string;
  data: any;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!data) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-xl border border-white/10 bg-[#1A0A12]/5 backdrop-blur-sm overflow-hidden"
      data-testid={`engine-card-${engine}`}
    >
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between p-4 hover:bg-[#1A0A12]/5 transition-colors"
        data-testid={`button-toggle-${engine}`}
      >
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <div className="text-left">
            <h4 className="text-sm font-semibold text-white">{title}</h4>
            <p className="text-xs text-[#C7B7D8]">
              Overall: {data.scores?.overall ?? "N/A"}% | Confidence: {data.confidence?.score ?? "N/A"}%
            </p>
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-[#C7B7D8]" /> : <ChevronDown className="w-4 h-4 text-[#C7B7D8]" />}
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="border-t border-white/10"
          >
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {data.scores && Object.entries(data.scores).filter(([k]) => k !== "overall").map(([key, val]) => (
                  <div key={key} className="text-center p-2 rounded-lg bg-[#1A0A12]/5">
                    <p className="text-xs text-[#C7B7D8] capitalize">{key.replace(/_/g, " ")}</p>
                    <p className="text-lg font-bold text-white">{val as number}%</p>
                  </div>
                ))}
              </div>

              {data.explainability?.top_factors?.length > 0 && (
                <div>
                  <h5 className="text-xs font-semibold text-[#C7B7D8] uppercase mb-2">Key Factors</h5>
                  <div className="space-y-2">
                    {data.explainability.top_factors.slice(0, 5).map((factor: any, i: number) => (
                      <div key={i} className="flex items-start gap-2 text-xs">
                        <span className={factor.impact > 0 ? "text-green-400" : "text-[#F04D98]"}>
                          {factor.impact > 0 ? "+" : ""}{factor.impact.toFixed(1)}
                        </span>
                        <span className="text-[#C7B7D8]">{factor.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

function FlagCard({ flag }: { flag: any }) {
  const severityColors: Record<string, string> = {
    warning: "text-#C6714E bg-[#C7B7D8]/10 border-[#C7B7D8]/30",
    caution: "text-orange-400 bg-orange-500/10 border-orange-500/30",
    info: "text-#C6714E bg-[#F04D98]/10 border-[#F04D98]/30",
  };
  const colorClass = severityColors[flag.severity] || severityColors.info;

  return (
    <div className={`flex items-start gap-3 p-3 rounded-lg border ${colorClass}`} data-testid={`flag-${flag.code}`}>
      {flag.severity === "warning" ? (
        <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
      ) : (
        <Info className="w-4 h-4 mt-0.5 flex-shrink-0" />
      )}
      <div>
        <p className="text-xs font-semibold">{flag.code.replace(/_/g, " ")}</p>
        <p className="text-xs opacity-80 mt-0.5">{flag.message}</p>
      </div>
    </div>
  );
}

export default function CompatibilityResults() {
  const { userId } = useParams<{ userId: string }>();
  const [, navigate] = useLocation();

  const { data: currentUser } = useQuery({
    queryKey: ["/api/user"],
  });

  const { data: targetUser } = useQuery({
    queryKey: [`/api/users/${userId}`],
    enabled: !!userId,
  });

  const { data: result, isLoading, error, refetch } = useQuery<any>({
    queryKey: [`/api/compatibility/synthesized/${userId}`],
    enabled: !!userId,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center"
        >
          <div className="relative w-24 h-24 mx-auto mb-6">
            <div className="absolute inset-0 rounded-full border-2 border-[#F04D98]/30 animate-ping" />
            <div className="absolute inset-2 rounded-full border-2 border-[#F04D98]/50 animate-pulse" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-[#F04D98] animate-spin" />
            </div>
          </div>
          <p className="text-white text-lg font-medium">Analyzing Cosmic Compatibility</p>
          <p className="text-[#C7B7D8] text-sm mt-2">Consulting the stars, numbers, and energy centers...</p>
        </motion.div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-[#0F172A] flex items-center justify-center p-4">
        <Card className="bg-[#1A0A12]/5 border-white/10 max-w-md w-full">
          <CardContent className="p-8 text-center">
            <Lock className="w-12 h-12 text-[#C7B7D8] mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-white mb-2">Compatibility Not Available</h2>
            <p className="text-[#C7B7D8] text-sm mb-6">
              Both profiles need astrology, enneagram, or human design data to calculate compatibility.
            </p>
            <Button onClick={() => navigate("/discover")} variant="outline" className="border-white/20 text-white" data-testid="button-back-discover">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Discover
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const scores = result.scores;
  const explainability = result.explainability;

  return (
    <div className="min-h-screen bg-[#0F172A] pb-24">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#F04D98]/10 rounded-full blur-[128px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-[#F04D98]/10 rounded-full blur-[96px]" />
      </div>

      <div className="relative max-w-2xl mx-auto px-4 pt-6">
        <div className="flex items-center justify-between mb-8">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(-1 as any)}
            className="text-[#C7B7D8] hover:text-white"
            data-testid="button-back"
          >
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => refetch()}
            className="text-[#C7B7D8] hover:text-white"
            data-testid="button-refresh"
          >
            <RefreshCw className="w-4 h-4 mr-1" /> Refresh
          </Button>
        </div>

        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="flex items-center justify-center gap-4 mb-3">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F04D98] to-[#F04D98] flex items-center justify-center text-white font-bold text-lg">
              {(currentUser as any)?.firstName?.[0] || "Y"}
            </div>
            <Zap className="w-5 h-5 text-[#F59E0B]" />
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#F59E0B] to-[#F04D98] flex items-center justify-center text-white font-bold text-lg">
              {(targetUser as any)?.firstName?.[0] || "?"}
            </div>
          </div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-[#1A0A12] via-[#93C5FD] to-[#F59E0B] bg-clip-text text-transparent">
            Cosmic Compatibility
          </h1>
          <p className="text-[#C7B7D8] text-sm mt-1">
            You & {(targetUser as any)?.firstName || "Partner"}
          </p>
        </motion.div>

        <div className="flex justify-center mb-10">
          <OverallScoreRing score={scores.overall} confidence={result.confidence} />
        </div>

        <div className="space-y-4 mb-10">
          <h3 className="text-sm font-semibold text-[#C7B7D8] uppercase tracking-wider">Compatibility Dimensions</h3>
          {Object.keys(SUBSCORE_CONFIG).map((key, i) => (
            <SubscoreBar key={key} category={key} score={scores[key]} delay={i * 0.1} />
          ))}
        </div>

        {result.weights && result.weights.length > 0 && (
          <div className="mb-8">
            <h3 className="text-sm font-semibold text-[#C7B7D8] uppercase tracking-wider mb-3">Engine Weights</h3>
            <div className="flex gap-2">
              {result.weights.map((w: any) => (
                <Badge
                  key={w.branch}
                  className="bg-[#1A0A12]/5 border-white/10 text-[#C7B7D8] text-xs"
                  data-testid={`badge-weight-${w.branch}`}
                >
                  {w.branch === "tropical" ? "Astrology" : w.branch === "enneagram" ? "Enneagram" : "Human Design"}: {Math.round(w.weight * 100)}%
                </Badge>
              ))}
            </div>
          </div>
        )}

        <Tabs defaultValue="insights" className="mb-10">
          <TabsList className="w-full bg-[#1A0A12]/5 border border-white/10">
            <TabsTrigger value="insights" className="flex-1 text-xs" data-testid="tab-insights">Insights</TabsTrigger>
            <TabsTrigger value="engines" className="flex-1 text-xs" data-testid="tab-engines">Engine Details</TabsTrigger>
            <TabsTrigger value="flags" className="flex-1 text-xs" data-testid="tab-flags">
              Flags {result.flags?.length > 0 && `(${result.flags.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="insights" className="mt-4 space-y-6">
            {explainability?.strengths?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-green-400 mb-3 flex items-center gap-2">
                  <Star className="w-4 h-4" /> Strengths
                </h4>
                <div className="space-y-2">
                  {explainability.strengths.map((s: any, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-lg bg-green-500/5 border border-green-500/20"
                      data-testid={`strength-${i}`}
                    >
                      <p className="text-sm text-white">{s.label}</p>
                      <p className="text-xs text-[#C7B7D8] mt-1 capitalize">{s.category?.replace(/_/g, " ")}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {explainability?.challenges?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-#C6714E mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4" /> Growth Areas
                </h4>
                <div className="space-y-2">
                  {explainability.challenges.map((c: any, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-lg bg-[#C7B7D8]/5 border border-[#C7B7D8]/20"
                      data-testid={`challenge-${i}`}
                    >
                      <p className="text-sm text-white">{c.label}</p>
                      <p className="text-xs text-[#C7B7D8] mt-1 capitalize">{c.category?.replace(/_/g, " ")}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {explainability?.suggestions?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-#C6714E mb-3 flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> Suggestions
                </h4>
                <div className="space-y-2">
                  {explainability.suggestions.map((s: any, i: number) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.1 }}
                      className="p-3 rounded-lg bg-[#F04D98]/5 border border-[#F04D98]/20"
                      data-testid={`suggestion-${i}`}
                    >
                      <p className="text-sm text-white">{s.label}</p>
                      <p className="text-xs text-[#C7B7D8] mt-1 capitalize">{s.category?.replace(/_/g, " ")}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {explainability?.top_factors?.length > 0 && (
              <div>
                <h4 className="text-sm font-semibold text-[#C7B7D8] mb-3">Top Factors</h4>
                <div className="space-y-1">
                  {explainability.top_factors.slice(0, 10).map((f: any, i: number) => (
                    <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg hover:bg-[#1A0A12]/5 transition-colors" data-testid={`factor-${i}`}>
                      <span className={`text-xs font-mono w-10 text-right ${f.impact > 0 ? "text-green-400" : "text-[#F04D98]"}`}>
                        {f.impact > 0 ? "+" : ""}{typeof f.impact === "number" ? f.impact.toFixed(1) : f.impact}
                      </span>
                      <span className="text-sm text-[#C7B7D8] flex-1">{f.label}</span>
                      <Badge className="text-[10px] bg-[#1A0A12]/5 border-white/10 text-[#C7B7D8]">
                        {f.category?.replace(/_/g, " ")}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="engines" className="mt-4 space-y-3">
            <EngineCard
              engine="tropical"
              title="Tropical Astrology"
              icon="♈"
              data={result.engine_results?.tropical}
            />
            <EngineCard
              engine="enneagram"
              title="Enneagram"
              icon="9️⃣"
              data={result.engine_results?.enneagram}
            />
            <EngineCard
              engine="human_design"
              title="Human Design"
              icon="🔷"
              data={result.engine_results?.human_design}
            />

            {result.confidence?.engines_missing?.length > 0 && (
              <div className="p-4 rounded-lg bg-[#1A0A12]/5 border border-white/10">
                <p className="text-sm text-[#C7B7D8]">
                  <Lock className="w-4 h-4 inline mr-1" />
                  Missing engines: {result.confidence.engines_missing.map((e: string) =>
                    e === "tropical" ? "Astrology" : e === "enneagram" ? "Enneagram" : "Human Design"
                  ).join(", ")}
                </p>
                <p className="text-xs text-[#C7B7D8] mt-1">
                  Complete your profile to unlock more accurate compatibility scores.
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="flags" className="mt-4 space-y-3">
            {result.flags?.length > 0 ? (
              result.flags.map((flag: any, i: number) => <FlagCard key={i} flag={flag} />)
            ) : (
              <div className="text-center py-8">
                <Shield className="w-8 h-8 text-green-500/50 mx-auto mb-2" />
                <p className="text-sm text-[#C7B7D8]">No compatibility flags detected</p>
              </div>
            )}
          </TabsContent>
        </Tabs>

        {result.metadata && (
          <div className="text-center text-xs text-[#C6714E] mb-8">
            Computed in {result.metadata.runtime_ms}ms | {new Date(result.metadata.generated_at).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
}
