import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Settings as SettingsIcon, Volume2, VolumeX, Bell, BellOff, 
  Eye, EyeOff, Shield, Users, Swords, Trophy, Mail, Vibrate,
  Sparkles, Moon, Sun, ChevronRight, Check, X, Twitter, Instagram, Link2, Youtube,
  Lock, Coins, Camera
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { getRarityColor, getRarityGlow, type Avatar } from "@shared/avatars";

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
        <div className="w-10 h-10 rounded-xl bg-[#120808]/5 flex items-center justify-center">
          <Icon className={`h-5 w-5 ${value ? "text-[#8B0000]" : "text-[#A97142]/60"}`} />
        </div>
        <div>
          <p className="text-white font-medium text-sm">{label}</p>
          <p className="text-[#A97142]/60 text-xs">{description}</p>
        </div>
      </div>
      <Switch 
        data-testid={testId}
        checked={value} 
        onCheckedChange={onChange}
        className="data-[state=checked]:bg-[#8B0000]"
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
        <div className="w-1 h-5 bg-[#8B0000] rounded-full" />
        {title}
      </h3>
      {children}
    </motion.div>
  );
}

interface AvatarWithStatus extends Avatar {
  unlocked: boolean;
  equipped: boolean;
}

interface AvatarsResponse {
  avatars: AvatarWithStatus[];
  equippedAvatarId: string | null;
  userAp: number;
}

export default function Settings() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [localSettings, setLocalSettings] = useState<UserSettings>(defaultSettings);
  const [hasChanges, setHasChanges] = useState(false);
  const [showAvatarPicker, setShowAvatarPicker] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState<AvatarWithStatus | null>(null);
  
  const { data: avatarsData } = useQuery<AvatarsResponse>({
    queryKey: ["/api/avatars"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/avatars");
      return res.json();
    },
    enabled: isAuthenticated,
  });

  const equipMutation = useMutation({
    mutationFn: async (avatarId: string) => {
      const res = await apiRequest("POST", "/api/avatars/equip", { avatarId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/avatars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setSelectedAvatar(null);
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (avatarId: string) => {
      const res = await apiRequest("POST", "/api/avatars/purchase", { avatarId });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/avatars"] });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
    },
  });
  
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
        <SettingsIcon className="h-16 w-16 mx-auto mb-4 text-[#A97142]/60" />
        <p className="text-[#A97142]/80">Sign in to access your settings</p>
        <a href="/api/login">
          <Button className="mt-4 bg-[#8B0000]">Sign In</Button>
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
          className="flex items-center gap-2 text-[#DC143C]"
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
            background: 'linear-gradient(90deg, transparent, rgba(139, 0, 0, 0.15), transparent)',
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

      <SettingSection title="Profile Picture">
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center gap-4">
            <div className="relative">
              <motion.div 
                whileHover={{ scale: 1.05 }}
                className={`w-20 h-20 rounded-full overflow-hidden border-2 ${avatarsData?.equippedAvatarId ? 'border-[#8B0000]' : 'border-white/20'}`}
              >
                <img 
                  src={avatarsData?.avatars.find(a => a.equipped)?.imageUrl || user?.profileImageUrl || 'https://api.dicebear.com/7.x/shapes/svg?seed=default&backgroundColor=6366f1'}
                  alt="Profile" 
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div 
                whileHover={{ scale: 1.1 }}
                className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#8B0000] flex items-center justify-center cursor-pointer"
                onClick={() => setShowAvatarPicker(true)}
              >
                <Camera className="h-4 w-4 text-white" />
              </motion.div>
            </div>
            <div>
              <p className="text-white font-medium">Your Avatar</p>
              <p className="text-[#A97142]/60 text-sm">
                {avatarsData?.avatars.find(a => a.equipped)?.name || 'Default'}
              </p>
              <div className="flex items-center gap-1 mt-1 text-#CD7F32 text-xs">
                <Coins className="h-3 w-3" />
                <span>{avatarsData?.userAp || 0} AP</span>
              </div>
            </div>
          </div>
          <Button 
            data-testid="button-change-avatar"
            variant="outline" 
            onClick={() => setShowAvatarPicker(true)}
            className="border-[#8B0000]/50 text-[#8B0000] hover:bg-[#8B0000]/10"
          >
            Change Avatar
          </Button>
        </div>
      </SettingSection>

      <Dialog open={showAvatarPicker} onOpenChange={setShowAvatarPicker}>
        <DialogContent className="bg-[#1a1625] border-white/10 max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Camera className="h-5 w-5 text-[#8B0000]" />
              Choose Your Avatar
            </DialogTitle>
            <DialogDescription>
              Select a free avatar or unlock premium ones with your AP
            </DialogDescription>
          </DialogHeader>

          <div className="flex items-center justify-between mb-4">
            <Badge className="bg-[#A97142]/20 text-#CD7F32 border-[#A97142]/30">
              <Coins className="h-3 w-3 mr-1" />
              {avatarsData?.userAp || 0} AP Available
            </Badge>
          </div>

          <Tabs defaultValue="free" className="w-full">
            <TabsList className="bg-[#120808]/5 border border-white/10 mb-4">
              <TabsTrigger value="free" data-testid="tab-free-avatars">
                Free ({avatarsData?.avatars.filter(a => a.category === 'free').length || 0})
              </TabsTrigger>
              <TabsTrigger value="premium" data-testid="tab-premium-avatars">
                Premium ({avatarsData?.avatars.filter(a => a.category === 'premium').length || 0})
              </TabsTrigger>
              <TabsTrigger value="unlocked" data-testid="tab-unlocked-avatars">
                Unlocked ({avatarsData?.avatars.filter(a => a.unlocked).length || 0})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="free" className="mt-0">
              <div className="grid grid-cols-4 gap-3">
                {avatarsData?.avatars.filter(a => a.category === 'free').map(avatar => (
                  <motion.div
                    key={avatar.id}
                    data-testid={`avatar-${avatar.id}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative cursor-pointer p-2 rounded-xl border transition-all ${
                      avatar.equipped 
                        ? 'border-[#8B0000] bg-[#8B0000]/10' 
                        : selectedAvatar?.id === avatar.id
                          ? 'border-white/50 bg-[#120808]/5'
                          : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={avatar.imageUrl} alt={avatar.name} className="w-full aspect-square rounded-lg" />
                    <p className="text-xs text-center mt-2 text-white/80 truncate">{avatar.name}</p>
                    {avatar.equipped && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#8B0000] flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="premium" className="mt-0">
              <div className="grid grid-cols-4 gap-3">
                {avatarsData?.avatars.filter(a => a.category === 'premium').map(avatar => (
                  <motion.div
                    key={avatar.id}
                    data-testid={`avatar-${avatar.id}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative cursor-pointer p-2 rounded-xl border transition-all ${getRarityGlow(avatar.rarity)} ${
                      avatar.equipped 
                        ? 'border-[#8B0000] bg-[#8B0000]/10' 
                        : selectedAvatar?.id === avatar.id
                          ? 'border-white/50 bg-[#120808]/5'
                          : `border-white/10 hover:border-white/30 ${!avatar.unlocked ? 'opacity-70' : ''}`
                    }`}
                  >
                    <img src={avatar.imageUrl} alt={avatar.name} className="w-full aspect-square rounded-lg" />
                    <p className="text-xs text-center mt-1 text-white/80 truncate">{avatar.name}</p>
                    <Badge className={`text-[10px] mt-1 ${getRarityColor(avatar.rarity)} bg-transparent`}>
                      {avatar.rarity}
                    </Badge>
                    {!avatar.unlocked && (
                      <div className="absolute inset-0 bg-black/50 rounded-xl flex flex-col items-center justify-center">
                        <Lock className="h-5 w-5 text-#CD7F32 mb-1" />
                        <span className="text-xs text-#CD7F32 font-medium">{avatar.apCost} AP</span>
                      </div>
                    )}
                    {avatar.equipped && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#8B0000] flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="unlocked" className="mt-0">
              <div className="grid grid-cols-4 gap-3">
                {avatarsData?.avatars.filter(a => a.unlocked).map(avatar => (
                  <motion.div
                    key={avatar.id}
                    data-testid={`avatar-unlocked-${avatar.id}`}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedAvatar(avatar)}
                    className={`relative cursor-pointer p-2 rounded-xl border transition-all ${getRarityGlow(avatar.rarity)} ${
                      avatar.equipped 
                        ? 'border-[#8B0000] bg-[#8B0000]/10' 
                        : selectedAvatar?.id === avatar.id
                          ? 'border-white/50 bg-[#120808]/5'
                          : 'border-white/10 hover:border-white/30'
                    }`}
                  >
                    <img src={avatar.imageUrl} alt={avatar.name} className="w-full aspect-square rounded-lg" />
                    <p className="text-xs text-center mt-2 text-white/80 truncate">{avatar.name}</p>
                    {avatar.equipped && (
                      <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-[#8B0000] flex items-center justify-center">
                        <Check className="h-3 w-3 text-white" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </TabsContent>
          </Tabs>

          {selectedAvatar && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 p-4 bg-[#120808]/5 rounded-xl border border-white/10"
            >
              <div className="flex items-center gap-4">
                <img src={selectedAvatar.imageUrl} alt={selectedAvatar.name} className="w-16 h-16 rounded-xl" />
                <div className="flex-1">
                  <h4 className="font-medium text-white">{selectedAvatar.name}</h4>
                  <Badge className={`${getRarityColor(selectedAvatar.rarity)} bg-transparent text-xs`}>
                    {selectedAvatar.rarity}
                  </Badge>
                  {selectedAvatar.unlockRequirement && !selectedAvatar.unlocked && (
                    <p className="text-xs text-[#A97142]/80 mt-1">"{selectedAvatar.unlockRequirement}"</p>
                  )}
                </div>
                <div className="flex gap-2">
                  {selectedAvatar.unlocked ? (
                    <Button
                      data-testid="button-equip-avatar"
                      onClick={() => equipMutation.mutate(selectedAvatar.id)}
                      disabled={selectedAvatar.equipped || equipMutation.isPending}
                      className="bg-[#8B0000] hover:bg-[#4A0404]"
                    >
                      {selectedAvatar.equipped ? 'Equipped' : equipMutation.isPending ? 'Equipping...' : 'Equip'}
                    </Button>
                  ) : (
                    <Button
                      data-testid="button-purchase-avatar"
                      onClick={() => purchaseMutation.mutate(selectedAvatar.id)}
                      disabled={(avatarsData?.userAp || 0) < selectedAvatar.apCost || purchaseMutation.isPending}
                      className="bg-[#A97142] hover:bg-[#8C5E32] text-black"
                    >
                      <Coins className="h-4 w-4 mr-1" />
                      {purchaseMutation.isPending ? 'Unlocking...' : `Unlock (${selectedAvatar.apCost} AP)`}
                    </Button>
                  )}
                </div>
              </div>
              {!selectedAvatar.unlocked && (avatarsData?.userAp || 0) < selectedAvatar.apCost && (
                <p className="text-xs text-[#DC143C] mt-2">
                  You need {selectedAvatar.apCost - (avatarsData?.userAp || 0)} more AP to unlock this avatar
                </p>
              )}
            </motion.div>
          )}
        </DialogContent>
      </Dialog>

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
        <p className="text-[#A97142]/80 text-sm mb-4">
          Connect your social media accounts to share your achievements and let others find you.
        </p>
        
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#1DA1F2]/20 flex items-center justify-center">
              <Twitter className="h-5 w-5 text-[#1DA1F2]" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-[#A97142]">Twitter / X</Label>
              <div className="flex items-center gap-2">
                <span className="text-[#A97142]/60">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.twitterHandle}
                  onChange={(e) => updateSocialLink("twitterHandle", e.target.value)}
                  className="bg-[#120808]/5 border-white/10 flex-1"
                  data-testid="input-twitter"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B0000] to-[#FF6B6B] flex items-center justify-center">
              <Instagram className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-[#A97142]">Instagram</Label>
              <div className="flex items-center gap-2">
                <span className="text-[#A97142]/60">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.instagramHandle}
                  onChange={(e) => updateSocialLink("instagramHandle", e.target.value)}
                  className="bg-[#120808]/5 border-white/10 flex-1"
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
              <Label className="text-sm text-[#A97142]">TikTok</Label>
              <div className="flex items-center gap-2">
                <span className="text-[#A97142]/60">@</span>
                <Input
                  placeholder="username"
                  value={socialLinks.tiktokHandle}
                  onChange={(e) => updateSocialLink("tiktokHandle", e.target.value)}
                  className="bg-[#120808]/5 border-white/10 flex-1"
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
              <Label className="text-sm text-[#A97142]">YouTube</Label>
              <Input
                placeholder="https://youtube.com/@channel"
                value={socialLinks.youtubeUrl}
                onChange={(e) => updateSocialLink("youtubeUrl", e.target.value)}
                className="bg-[#120808]/5 border-white/10"
                data-testid="input-youtube"
              />
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0A66C2]/20 flex items-center justify-center">
              <Link2 className="h-5 w-5 text-[#0A66C2]" />
            </div>
            <div className="flex-1">
              <Label className="text-sm text-[#A97142]">LinkedIn</Label>
              <Input
                placeholder="https://linkedin.com/in/username"
                value={socialLinks.linkedinUrl}
                onChange={(e) => updateSocialLink("linkedinUrl", e.target.value)}
                className="bg-[#120808]/5 border-white/10"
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
              className="bg-[#8B0000] hover:bg-[#4A0404]"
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
            className="border-white/20 bg-[#120808]/90 backdrop-blur-sm"
            style={{ borderRadius: '16px' }}
          >
            <X className="h-4 w-4 mr-2" />
            Cancel
          </Button>
          <Button
            data-testid="button-save-settings"
            onClick={handleSave}
            disabled={saveMutation.isPending}
            className="bg-[#8B0000] hover:bg-[#4A0404]"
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
