import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { format, formatDistanceToNow } from "date-fns";
import {
  Users,
  Calendar,
  TrendingUp,
  Target,
  Award,
  Clock,
  Plus,
  UserPlus,
  Play,
  BarChart3,
  BookOpen,
  Settings,
  ChevronRight,
  Mail,
  Copy,
  Check,
  Sparkles,
  Heart,
  MessageSquare,
  ClipboardList,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";

interface Coach {
  id: number;
  userId: string;
  businessName: string | null;
  tagline: string | null;
  specialty: string | null;
  yearsExperience: number;
  tier: string;
  activeClients: number;
  totalSessions: number;
  avgClientProgress: number;
  successRate: number;
  rating: number;
  isVerified: boolean;
}

interface CoachClient {
  id: number;
  nickname: string | null;
  inviteEmail: string | null;
  status: string;
  stage: string;
  currentScore: number;
  startingScore: number;
  scoreImprovement: number;
  sessionsCompleted: number;
  assignmentsCompleted: number;
  nextSessionAt: string | null;
  clientUser: {
    username: string | null;
    profileImageUrl: string | null;
    level: number;
  } | null;
}

interface CoachSession {
  id: number;
  clientId: number;
  title: string | null;
  status: string;
  scheduledAt: string | null;
  overallScore: number;
}

interface DashboardData {
  coach: Coach;
  stats: {
    totalClients: number;
    activeClients: number;
    pendingInvites: number;
    upcomingSessions: number;
    completedSessions: number;
    avgImprovement: number;
    totalSessionsCompleted: number;
  };
  recentClients: CoachClient[];
  upcomingSessionsList: CoachSession[];
}

function CoachRegistrationForm({ onSuccess }: { onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    businessName: "",
    tagline: "",
    specialty: "",
    yearsExperience: 0,
    certifications: "",
    websiteUrl: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const registerMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/coach/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to register");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/coach/profile"] });
      queryClient.invalidateQueries({ queryKey: ["/api/coach/dashboard"] });
      toast({ title: "Welcome, Coach!", description: "Your coach portal is now active." });
      onSuccess();
    },
  });

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-lg"
      >
        <Card className="luxury-card border-[#8B0000]/30">
          <CardHeader className="text-center">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#FF6B6B] flex items-center justify-center">
              <Award className="w-10 h-10 text-white" />
            </div>
            <CardTitle className="text-2xl text-glow">Become a Dating Coach</CardTitle>
            <p className="text-[#A97142]/80 mt-2">
              Transform lives with the power of Sacred Rizz
            </p>
            <p className="text-[#CD7F32]/70 text-sm mt-3 text-left">
              This is for professional dating coaches who want to manage their practice through Sacred Rizz. Invite clients, assign practice sessions with Saphira, track their progress, and celebrate their growth.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label>Business Name</Label>
              <Input
                placeholder="Your coaching practice name"
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-business-name"
              />
            </div>
            <div>
              <Label>Tagline</Label>
              <Input
                placeholder="Your unique coaching philosophy"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-tagline"
              />
            </div>
            <div>
              <Label>Specialty</Label>
              <Input
                placeholder="e.g., Confidence Building, First Dates, Texting"
                value={formData.specialty}
                onChange={(e) => setFormData({ ...formData, specialty: e.target.value })}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-specialty"
              />
            </div>
            <div>
              <Label>Years of Experience</Label>
              <Input
                type="number"
                min={0}
                value={formData.yearsExperience}
                onChange={(e) => setFormData({ ...formData, yearsExperience: parseInt(e.target.value) || 0 })}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-years"
              />
            </div>
            <div>
              <Label>Certifications (optional)</Label>
              <Textarea
                placeholder="List any relevant certifications"
                value={formData.certifications}
                onChange={(e) => setFormData({ ...formData, certifications: e.target.value })}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-certifications"
              />
            </div>
            <Button
              onClick={() => registerMutation.mutate()}
              disabled={registerMutation.isPending || !formData.businessName}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#FF6B6B] hover:from-[#FF6B6B] hover:to-[#8B0000]"
              data-testid="button-register-coach"
            >
              {registerMutation.isPending ? "Creating Portal..." : "Launch My Coach Portal"}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}

function InviteClientModal({ coachId }: { coachId: number }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [nickname, setNickname] = useState("");
  const [goals, setGoals] = useState("");
  const [inviteLink, setInviteLink] = useState("");
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const inviteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/coach/clients/invite", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, nickname, goals }),
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to invite");
      return res.json();
    },
    onSuccess: (data) => {
      setInviteLink(data.inviteLink);
      queryClient.invalidateQueries({ queryKey: ["/api/coach/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/coach/dashboard"] });
      toast({ title: "Invite Created!", description: "Share the link with your client." });
    },
  });

  const copyLink = () => {
    navigator.clipboard.writeText(inviteLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-gradient-to-r from-[#8B0000] to-[#FF6B6B]" data-testid="button-invite-client">
          <UserPlus className="w-4 h-4 mr-2" />
          Invite Client
        </Button>
      </DialogTrigger>
      <DialogContent className="bg-[#1a1625] border-[#8B0000]/30">
        <DialogHeader>
          <DialogTitle className="text-glow">Invite New Client</DialogTitle>
        </DialogHeader>
        {inviteLink ? (
          <div className="space-y-4">
            <div className="p-4 bg-[#8B0000]/10 rounded-lg border border-[#8B0000]/30">
              <p className="text-sm text-[#A97142]/80 mb-2">Share this link with your client:</p>
              <div className="flex gap-2">
                <Input value={inviteLink} readOnly className="bg-[#120808]/5" data-testid="input-invite-link" />
                <Button onClick={copyLink} variant="outline" data-testid="button-copy-link">
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <Button onClick={() => { setOpen(false); setInviteLink(""); setEmail(""); setNickname(""); setGoals(""); }} className="w-full">
              Done
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <Label>Client Email</Label>
              <Input
                type="email"
                placeholder="client@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-client-email"
              />
            </div>
            <div>
              <Label>Nickname (how you'll identify them)</Label>
              <Input
                placeholder="e.g., Sarah M."
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-client-nickname"
              />
            </div>
            <div>
              <Label>Initial Goals</Label>
              <Textarea
                placeholder="What does this client want to achieve?"
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-client-goals"
              />
            </div>
            <Button
              onClick={() => inviteMutation.mutate()}
              disabled={inviteMutation.isPending || !nickname}
              className="w-full bg-gradient-to-r from-[#8B0000] to-[#FF6B6B]"
              data-testid="button-send-invite"
            >
              {inviteMutation.isPending ? "Creating..." : "Create Invite Link"}
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color = "#8B0000" }: { icon: any; label: string; value: string | number; subtext?: string; color?: string }) {
  return (
    <Card className="luxury-card border-white/10 hover:border-[#8B0000]/30 transition-colors">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-[#A97142]/80">{label}</p>
            <p className="text-2xl font-bold mt-1" style={{ color }} data-testid={`stat-${label.toLowerCase().replace(/\s/g, '-')}`}>
              {value}
            </p>
            {subtext && <p className="text-xs text-[#A97142]/60 mt-1">{subtext}</p>}
          </div>
          <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: `${color}20` }}>
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ClientCard({ client }: { client: CoachClient }) {
  const stageBadgeColors: Record<string, string> = {
    prospect: "bg-[#0A0505]0",
    onboarding: "bg-[#8B0000]",
    active: "bg-green-500",
    advanced: "bg-[#8B0000]",
    graduating: "bg-[#A97142]",
  };

  return (
    <Card className="luxury-card border-white/10 hover:border-[#8B0000]/30 transition-all cursor-pointer group">
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#8B0000] to-[#FF6B6B] flex items-center justify-center">
            {client.clientUser?.profileImageUrl ? (
              <img src={client.clientUser.profileImageUrl} alt="" className="w-12 h-12 rounded-full object-cover" />
            ) : (
              <span className="text-white font-bold">
                {(client.nickname || client.inviteEmail || "?").charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-white">
                {client.nickname || client.clientUser?.username || client.inviteEmail}
              </h3>
              <Badge className={`${stageBadgeColors[client.stage] || "bg-[#0A0505]0"} text-xs`}>
                {client.stage}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-[#A97142]/80 mt-1">
              <span className="flex items-center gap-1">
                <Target className="w-3 h-3" />
                Score: {client.currentScore}
              </span>
              {client.scoreImprovement > 0 && (
                <span className="flex items-center gap-1 text-green-400">
                  <TrendingUp className="w-3 h-3" />
                  +{client.scoreImprovement}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                {client.sessionsCompleted} sessions
              </span>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-[#A97142]/60 group-hover:text-[#8B0000] transition-colors" />
        </div>
      </CardContent>
    </Card>
  );
}

function SessionCard({ session, client }: { session: CoachSession; client?: CoachClient }) {
  return (
    <Card className="luxury-card border-white/10">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">{session.title || "Coaching Session"}</p>
            <p className="text-sm text-[#A97142]/80">
              {client?.nickname || `Client #${session.clientId}`}
            </p>
          </div>
          <div className="text-right">
            {session.scheduledAt && (
              <>
                <p className="text-sm text-[#8B0000]">
                  {format(new Date(session.scheduledAt), "MMM d, h:mm a")}
                </p>
                <p className="text-xs text-[#A97142]/60">
                  {formatDistanceToNow(new Date(session.scheduledAt), { addSuffix: true })}
                </p>
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function CoachPortal() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const { toast } = useToast();

  const { data: coachProfile, isLoading: profileLoading } = useQuery({
    queryKey: ["/api/coach/profile"],
    queryFn: async () => {
      const res = await fetch("/api/coach/profile", { credentials: "include" });
      if (!res.ok) return null;
      return res.json();
    },
  });

  const { data: dashboardData, isLoading: dashboardLoading } = useQuery<DashboardData>({
    queryKey: ["/api/coach/dashboard"],
    queryFn: async () => {
      const res = await fetch("/api/coach/dashboard", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch dashboard");
      return res.json();
    },
    enabled: !!coachProfile,
  });

  const { data: clients = [] } = useQuery<CoachClient[]>({
    queryKey: ["/api/coach/clients"],
    queryFn: async () => {
      const res = await fetch("/api/coach/clients", { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch clients");
      return res.json();
    },
    enabled: !!coachProfile,
  });

  if (profileLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#8B0000] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!coachProfile) {
    return <CoachRegistrationForm onSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0A0505] via-[#120808] to-[#0A0505] p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-glow" data-testid="text-coach-title">
                Coach Portal
              </h1>
              <p className="text-[#A97142]/80 mt-1">
                {dashboardData?.coach.businessName || "Your Coaching Practice"}
              </p>
              <p className="text-sm text-[#CD7F32]/70 mt-2 max-w-lg">
                Manage your dating coaching practice. Invite clients, track their progress with Saphira, schedule sessions, and celebrate their growth.
              </p>
            </div>
            <div className="flex gap-3">
              <InviteClientModal coachId={dashboardData?.coach.id || 0} />
              <Button variant="outline" className="border-white/20" data-testid="button-coach-settings">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>
        </motion.div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-[#120808]/5 border border-white/10 p-1">
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-[#8B0000]" data-testid="tab-dashboard">
              <BarChart3 className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="clients" className="data-[state=active]:bg-[#8B0000]" data-testid="tab-clients">
              <Users className="w-4 h-4 mr-2" />
              Clients
            </TabsTrigger>
            <TabsTrigger value="sessions" className="data-[state=active]:bg-[#8B0000]" data-testid="tab-sessions">
              <Calendar className="w-4 h-4 mr-2" />
              Sessions
            </TabsTrigger>
            <TabsTrigger value="playbooks" className="data-[state=active]:bg-[#8B0000]" data-testid="tab-playbooks">
              <BookOpen className="w-4 h-4 mr-2" />
              Playbooks
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <StatCard
                icon={Users}
                label="Active Clients"
                value={dashboardData?.stats.activeClients || 0}
                subtext={`${dashboardData?.stats.pendingInvites || 0} pending invites`}
              />
              <StatCard
                icon={Calendar}
                label="Upcoming Sessions"
                value={dashboardData?.stats.upcomingSessions || 0}
                color="#8B0000"
              />
              <StatCard
                icon={TrendingUp}
                label="Avg Improvement"
                value={`+${dashboardData?.stats.avgImprovement || 0}`}
                subtext="score points"
                color="#10B981"
              />
              <StatCard
                icon={Award}
                label="Total Sessions"
                value={dashboardData?.stats.totalSessionsCompleted || 0}
                color="#F59E0B"
              />
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <Card className="luxury-card border-white/10">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Recent Clients</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab("clients")}>
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dashboardData?.recentClients.slice(0, 3).map((client) => (
                    <ClientCard key={client.id} client={client} />
                  ))}
                  {(!dashboardData?.recentClients || dashboardData.recentClients.length === 0) && (
                    <div className="text-center py-8 text-[#A97142]/60">
                      <UserPlus className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No clients yet. Invite your first client!</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="luxury-card border-white/10">
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="text-lg">Upcoming Sessions</CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => setActiveTab("sessions")}>
                    View All
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3">
                  {dashboardData?.upcomingSessionsList.slice(0, 3).map((session) => {
                    const client = clients.find(c => c.id === session.clientId);
                    return <SessionCard key={session.id} session={session} client={client} />;
                  })}
                  {(!dashboardData?.upcomingSessionsList || dashboardData.upcomingSessionsList.length === 0) && (
                    <div className="text-center py-8 text-[#A97142]/60">
                      <Calendar className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No upcoming sessions scheduled</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <Card className="luxury-card border-[#8B0000]/30 bg-gradient-to-r from-[#8B0000]/10 to-transparent">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-[#8B0000]" />
                      Saphira AI Integration
                    </h3>
                    <p className="text-[#A97142]/80 mt-1">
                      Use Saphira to practice with clients in real-time voice sessions
                    </p>
                  </div>
                  <Button className="bg-gradient-to-r from-[#8B0000] to-[#FF6B6B]" data-testid="button-start-saphira">
                    <Play className="w-4 h-4 mr-2" />
                    Start Session
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="clients" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">All Clients</h2>
              <InviteClientModal coachId={dashboardData?.coach.id || 0} />
            </div>
            <div className="grid gap-3">
              {clients.map((client) => (
                <ClientCard key={client.id} client={client} />
              ))}
              {clients.length === 0 && (
                <Card className="luxury-card border-dashed border-white/20">
                  <CardContent className="p-12 text-center">
                    <UserPlus className="w-16 h-16 mx-auto mb-4 text-[#A97142]/60" />
                    <h3 className="text-lg font-semibold text-white mb-2">No Clients Yet</h3>
                    <p className="text-[#A97142]/80 mb-4">Invite your first client to get started</p>
                    <InviteClientModal coachId={dashboardData?.coach.id || 0} />
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">Sessions</h2>
              <Button className="bg-gradient-to-r from-[#8B0000] to-[#FF6B6B]" data-testid="button-schedule-session">
                <Plus className="w-4 h-4 mr-2" />
                Schedule Session
              </Button>
            </div>
            <Card className="luxury-card border-white/10">
              <CardContent className="p-12 text-center">
                <Calendar className="w-16 h-16 mx-auto mb-4 text-[#A97142]/60" />
                <h3 className="text-lg font-semibold text-white mb-2">Session Calendar Coming Soon</h3>
                <p className="text-[#A97142]/80">Schedule and manage client sessions with Saphira AI integration</p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="playbooks" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-white">AI Playbooks</h2>
              <Button className="bg-gradient-to-r from-[#8B0000] to-[#FF6B6B]" data-testid="button-create-playbook">
                <Plus className="w-4 h-4 mr-2" />
                Create Playbook
              </Button>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { name: "First Date Confidence", category: "Beginner", description: "Build confidence for first date scenarios" },
                { name: "Texting Mastery", category: "Intermediate", description: "Practice flirty and engaging text conversations" },
                { name: "Approaching Strangers", category: "Advanced", description: "Overcome approach anxiety with practice" },
              ].map((playbook, i) => (
                <Card key={i} className="luxury-card border-white/10 hover:border-[#8B0000]/30 cursor-pointer transition-all">
                  <CardContent className="p-4">
                    <Badge className="bg-[#8B0000]/20 text-[#8B0000] mb-2">{playbook.category}</Badge>
                    <h3 className="font-semibold text-white mb-1">{playbook.name}</h3>
                    <p className="text-sm text-[#A97142]/80">{playbook.description}</p>
                    <div className="flex items-center justify-between mt-4">
                      <span className="text-xs text-[#A97142]/60">0 uses</span>
                      <Button size="sm" variant="ghost" className="text-[#8B0000]">
                        <Play className="w-4 h-4 mr-1" />
                        Use
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
