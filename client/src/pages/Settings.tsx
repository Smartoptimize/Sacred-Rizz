import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon, Volume2, VolumeX, Bell, BellOff, 
  Eye, EyeOff, Shield, Users, Swords, Trophy, Mail, Vibrate,
  Sparkles, Moon, Sun, ChevronRight, Check, X, Twitter, Instagram, Link2, Youtube
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";

import mirrorImage from "@assets/generated_images/mirror_reflection_self_discovery.png";

interface UserSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  vibrationEnabled: boolean;
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  challengeNotifications: boolean;
  profilePublic: boolean;
  scoresPublic: boolean;
  showOnLeaderboard: boolean;
  allowChallenges: boolean;
  allowFollowers: boolean;
  glowIntensity: string;
  theme: string;
}

const defaultSettings: UserSettings = {
  soundEnabled: true,
  musicEnabled: true,
  vibrationEnabled: true,
  notificationsEnabled: true,
  emailNotifications: true,
  challengeNotifications: true,
  profilePublic: true,
  scoresPublic: true,
  showOnLeaderboard: true,
  allowChallenges: true,
  allowFollowers: true,
  glowIntensity: "medium",
  theme: "dark",
};

function SettingRow({ 
  icon: Icon, 
  label, 
  description, 
  value, 
  onChange,
  testId
}: { 
  icon: any; 
  label: string; 
  description: string; 
  value: boolean; 
  onChange: (v: boolean) => void;
  testId: string;
}) {
  return (
    <div className="flex items-center justify-between py-4 border-b border-white/5 last:border-b-0">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
          <Icon className={`h-5 w-5 ${value ? "text-[#F04D98]" : "text-gray-500"}`} />
        </div>
        <div>
          <p className="text-white font-medium text-sm">{label}</p>
          <p className="text-gray-500 text-xs">{description}</p>
        </div>
      </div>
      <Switch 
        data-testid={testId}
        checked={value} 
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-[#F04D98]"
      />
    </div>
  );
}

function SettingSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="luxury-card p-4 sm:p-6 mb-4 sm:mb-6"
    >
      <h3 className="text-lg font-display font-semibold text-white mb-4 flex items-center gap-2">
        <div className="w-1 h-5 bg-[#F04D98] rounded-full" />
        {title}
      </h3>
      {children}
    </motion.div>
  );
}

export default function Settings() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [localSettings, setLocalSettings] = useState<UserSettings>(defaultSettings);
  const [hasChanges, setHasChanges] = useState(false);
  
  const [socialLinks, setSocialLinks] = useState({
    twitterHandle: "",
    instagramHandle: "",
    tiktokHandle: "",
    linkedinUrl: "",
    youtubeUrl: "",
  });
  const [socialHasChanges, setSocialHasChanges] = useState(false);
  
  useEffect(() => {
    if (user) {
      setSocialLinks({
        twitterHandle: (user as any).twitterHandle || "",
        instagramHandle: (user as any).instagramHandle || "",
        tiktokHandle: (user as any).tiktokHandle || "",
        linkedinUrl: (user as any).linkedinUrl || "",
        youtubeUrl: (user as any).youtubeUrl || "",
      });
    }
  }, [user]);
  
  const saveSocialMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("PATCH", "/api/profile", socialLinks);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setSocialHasChanges(false);
    },
  });
  
  const updateSocialLink = (key: keyof typeof socialLinks, value: string) => {
    setSocialLinks(prev => ({ ...prev, [key]: value }));
    setSocialHasChanges(true);
  };

  const { data: settings, isLoading } = useQuery<UserSettings>({
    queryKey: ["/api/settings"],
    queryFn: async () => {
      const res = await fetch("/api/settings", { credentials: "include" });
      if (!res.ok) return defaultSettings;
      return res.json();
    },
    enabled: isAuthenticated,
  });

  useEffect(() => {
    if (settings) {
      setLocalSettings(settings);
    }
  }, [settings]);

  const saveMutation = useMutation({
    mutationFn: async (newSettings: UserSettings) => {
      return apiRequest("PUT", "/api/settings", newSettings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      setHasChanges(false);
    },
  });

  const updateSetting = <K extends keyof UserSettings>(key: K, value: UserSettings[K]) => {
    setLocalSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    saveMutation.mutate(localSettings);
  };

  const handleReset = () => {
    if (settings) {
      setLocalSettings(settings);
      setHasChanges(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-2xl mx-auto p-6 text-center py-20">
        <SettingsIcon className="h-16 w-16 mx-auto mb-4 text-gray-500" />
        <p className="text-gray-400">Sign in to access your settings</p>
        <a href="/api/login">
          <Button className="mt-4 bg-[#F04D98]">Sign In</Button>
        </a>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex justify-center py-20">
        <motion.div 
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="flex items-center gap-2 text-rose-400"
        >
          <Sparkles className="h-6 w-6 animate-bounce" />
          <span className="italic">Loading your preferences...</span>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-6 sm:mb-8 h-32 sm:h-40 glow-pulse"
        style={{ borderRadius: '24px' }}
      >
        <img src={mirrorImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 via-[#0B0714]/70 to-[#0B0714]/40" />
        <motion.div
          className="absolute inset-0"
          style={{ background: 'radial-gradient(circle at 30% 50%, rgba(139, 92, 246, 0.3) 0%, transparent 50%)' }}
          animate={{ opacity: [0.4, 0.9, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        />
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ 
            background: 'linear-gradient(90deg, transparent, rgba(139, 92, 246, 0.15), transparent)',
            backgroundSize: '200% 100%'
          }}
          animate={{ backgroundPosition: ['0% 0%', '200% 0%'] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
        />
        <div className="relative z-10 h-full flex items-center p-4 sm:p-8">
          <div>
            <h1 className="text-2xl sm:text-4xl font-display font-bold text-white text-glow-strong mb-1 sm:mb-2">Your Preferences</h1>
            <p className="text-white/70 text-sm sm:text-base italic-whisper">Customize your sacred experience...</p>
          </div>
        </div>
      </motion.div>

      <SettingSection title="Sound & Feedback">
        <SettingRow
          icon={Volume2}
          label="Sound Effects"
          description="Play sounds during sessions"
          value={localSettings.soundEnabled}
          onChange={(v) => updateSetting("soundEnabled", v)}
          testId="switch-sound"
        />
        <SettingRow
          icon={localSettings.musicEnabled ? Volume2 : VolumeX}
          label="Background Music"
          description="Ambient music during rituals"
          value={localSettings.musicEnabled}
          onChange={(v) => updateSetting("musicEnabled", v)}
          testId="switch-music"
        />
        <SettingRow
          icon={Vibrate}
          label="Haptic Feedback"
          description="Vibration on mobile devices"
          value={localSettings.vibrationEnabled}
          onChange={(v) => updateSetting("vibrationEnabled", v)}
          testId="switch-vibration"
        />
      </SettingSection>

      <SettingSection title="Notifications">
        <SettingRow
          icon={Bell}
          label="Push Notifications"
          description="Get notified about activity"
          value={localSettings.notificationsEnabled}
          onChange={(v) => updateSetting("notificationsEnabled", v)}
          testId="switch-notifications"
        />
        <SettingRow
          icon={Mail}
          label="Email Notifications"
          description="Receive updates via email"
          value={localSettings.emailNotifications}
          onChange={(v) => updateSetting("emailNotifications", v)}
          testId="switch-email"
        />
        <SettingRow
          icon={Swords}
          label="Challenge Alerts"
          description="Get notified when challenged"
          value={localSettings.challengeNotifications}
          onChange={(v) => updateSetting("challengeNotifications", v)}
          testId="switch-challenge-alerts"
        />
      </SettingSection>

      <SettingSection title="Privacy">
        <SettingRow
          icon={Eye}
          label="Public Profile"
          description="Others can view your profile"
          value={localSettings.profilePublic}
          onChange={(v) => updateSetting("profilePublic", v)}
          testId="switch-profile-public"
        />
        <SettingRow
          icon={Trophy}
          label="Public Scores"
          description="Show scores on your profile"
          value={localSettings.scoresPublic}
          onChange={(v) => updateSetting("scoresPublic", v)}
          testId="switch-scores-public"
        />
        <SettingRow
          icon={Trophy}
          label="Show on Leaderboard"
          description="Appear in public rankings"
          value={localSettings.showOnLeaderboard}
          onChange={(v) => updateSetting("showOnLeaderboard", v)}
          testId="switch-leaderboard"
        />
      </SettingSection>

      <SettingSection title="Social">
        <SettingRow
          icon={Swords}
          label="Accept Challenges"
          description="Allow others to challenge you"
          value={localSettings.allowChallenges}
          onChange={(v) => updateSetting("allowChallenges", v)}
          testId="switch-allow-challenges"
        />
        <SettingRow
          icon={Users}
          label="Accept Followers"
          description="Allow others to follow you"
          value={localSettings.allowFollowers}
          onChange={(v) => updateSetting("allowFollowers", v)}
          testId="switch-allow-followers"
        />
      </SettingSection>

      <SettingSection title="Social Media Accounts">
        <p className="text-gray-400 text-sm mb-4">
          Connect your social media accounts to share your achievements and let others find you.
        </p>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1DA1F2]/20 flex items-center justify-center">
              <Twitter className="h-5 w-5 text-[#1DA1F2]" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-gray-300">Twitter / X</Label>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.twitterHandle}
                  onChange={(e) => updateSocialLink("twitterHandle", e.target.value)}
                  className="bg-white/5 border-white/10 flex-1"
                  data-testid="input-twitter"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F04D98] to-[#FF6B6B] flex items-center justify-center">
              <Instagram className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-gray-300">Instagram</Label>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.instagramHandle}
                  onChange={(e) => updateSocialLink("instagramHandle", e.target.value)}
                  className="bg-white/5 border-white/10 flex-1"
                  data-testid="input-instagram"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-black flex items-center justify-center border border-white/20">
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </div>
            <div className="flex-1">
              <Label className="text-sm text-gray-300">TikTok</Label>
              <div className="flex items-center gap-2">
                <span className="text-gray-500">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.tiktokHandle}
                  onChange={(e) => updateSocialLink("tiktokHandle", e.target.value)}
                  className="bg-white/5 border-white/10 flex-1"
                  data-testid="input-tiktok"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FF0000]/20 flex items-center justify-center">
              <Youtube className="h-5 w-5 text-[#FF0000]" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-gray-300">YouTube</Label>
              <Input
                placeholder="https://youtube.com/@channel"
                value={socialLinks.youtubeUrl}
                onChange={(e) => updateSocialLink("youtubeUrl", e.target.value)}
                className="bg-white/5 border-white/10"
                data-testid="input-youtube"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A66C2]/20 flex items-center justify-center">
              <Link2 className="h-5 w-5 text-[#0A66C2]" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-gray-300">LinkedIn</Label>
              <Input
                placeholder="https://linkedin.com/in/username"
                value={socialLinks.linkedinUrl}
                onChange={(e) => updateSocialLink("linkedinUrl", e.target.value)}
                className="bg-white/5 border-white/10"
                data-testid="input-linkedin"
              />
            </div>
          </div>
        </div>
        
        {socialHasChanges && (
          <div className="mt-4 flex justify-end">
            <Button
              onClick={() => saveSocialMutation.mutate()}
              disabled={saveSocialMutation.isPending}
              className="bg-[#F04D98] hover:bg-[#d4427f]"
              data-testid="button-save-social"
            >
              {saveSocialMutation.isPending ? "Saving..." : "Save Social Links"}
            </Button>
          </div>
        )}
      </SettingSection>

      {hasChanges && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-auto flex gap-3 justify-center z-50"
        >
          <Button
            data-testid="button-cancel-settings"
            variant="outline"
            onClick={handleReset}
            className="border-white/20 bg-[#151320]/90 backdrop-blur-sm"
            style={{ borderRadius: '16px' }}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            data-testid="button-save-settings"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-[#F04D98] hover:bg-[#d4427f]"
            style={{ borderRadius: '16px' }}
          >
            <Check className="h-4 w-4 mr-2" />
            {saveMutation.isPending ? "Saving..." : "Save Changes"}
          </Button>
        </motion.div>
      )}
    </div>
  );
}
