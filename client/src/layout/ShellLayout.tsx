import React from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, Mic, Trophy, Users, Activity, Crown, LogOut, User, Zap, Award, Settings, GraduationCap, Star, Calendar, MessageCircle, Heart, Menu, Wand2, Eye, Compass, Video, Bot, ChevronDown, Sun
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ParticleField, EmberGlow } from "@/components/ParticleField";
import { CursorGlow, AuroraBackground } from "@/components/LuxuryAnimations";
import NotificationCenter from "@/components/NotificationCenter";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useCall } from "@/context/CallContext";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import giftImage from "@assets/generated_images/satin_ribbon_gift_unwrapping.png";
import phoenixImage from "@assets/generated_images/golden_phoenix_rising_flames.png";
import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";
import swordsImage from "@assets/generated_images/crossed_swords_dramatic_lighting.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";

const navItems = [
  { href: "/journey", label: "Journey", icon: Compass },
  { href: "/feed", label: "Feed", icon: Activity },
  { href: "/leaderboard", label: "Ranks", icon: Trophy },
  { href: "/clubs", label: "Circles", icon: Users },
  { href: "/cosmic-events", label: "Events", icon: Calendar },
];

const desktopBottomNavItems = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/divination", label: "Guidance", icon: Wand2 },
  { href: "/score", label: "Practice", icon: Mic },
  { href: "/speed-dates", label: "Dates", icon: Heart },
  { href: "/mentorship", label: "Mentors", icon: GraduationCap },
];

const desktopMoreMenuItems = [
  { href: "/course", label: "Rizz Course", icon: Award, color: "text-amber-400", isPro: true },
  { href: "/spiritual", label: "Daily Habits", icon: Sun, color: "text-amber-400", isPro: true },
  { href: "/premium/saphira-coach", label: "Saphira Coach", icon: Bot, color: "text-purple-400", isPro: true },
  { href: "/date-evaluator", label: "Date Evaluator", icon: Star, color: "text-amber-400", isPro: true },
];

const mobileNavItems = [
  { href: "/profile", label: "Profile", icon: User },
  { href: "/messages", label: "Messages", icon: MessageCircle },
  { href: "/divination", label: "Guidance", icon: Wand2 },
  { href: "/score", label: "Practice", icon: Mic },
  { href: "/speed-dates", label: "Dates", icon: Heart },
  { href: "/mentorship", label: "Mentors", icon: GraduationCap },
];

const mobileMenuItems = [
  { href: "/profile", label: "My Profile", icon: User, color: "text-gray-300", category: "Account" },
  { href: "/journey", label: "My Journey", icon: Compass, color: "text-[#F04D98]", category: "Journey" },
  { href: "/course", label: "Rizz Course", icon: Award, color: "text-amber-400", category: "Pro", isPro: true },
  { href: "/spiritual", label: "Daily Habits", icon: Sun, color: "text-amber-400", category: "Pro", isPro: true },
  { href: "/premium/saphira-coach", label: "Saphira Coach", icon: Bot, color: "text-purple-400", category: "Pro", isPro: true },
  { href: "/date-evaluator", label: "Date Evaluator", icon: Star, color: "text-amber-400", category: "Pro", isPro: true },
];

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const { isCallActive } = useCall();
  
  // Initialize WebSocket connection for real-time updates across all pages
  useWebSocket();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] text-white relative overflow-hidden">
      <AuroraBackground className="opacity-60" />
      <EmberGlow />
      <ParticleField count={25} />
      <CursorGlow />
      
      <nav className="sticky top-0 z-50 px-3 md:px-6 py-2 md:py-3 bg-[#110B1A]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Link href="/" data-testid="link-home">
              <Button
                variant="ghost"
                size="sm"
                className={`px-2 md:px-3 py-1.5 md:py-2 rounded-xl font-semibold transition-all shadow-lg ${
                  location === "/" 
                    ? "bg-gradient-to-r from-[#F04D98] to-purple-600 text-white border-2 border-[#F04D98]/60 shadow-[#F04D98]/30" 
                    : "bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:shadow-xl"
                }`}
              >
                <Sparkles className={`h-4 w-4 ${location === "/" ? "text-white" : "text-white/80"}`} />
                <span className="hidden sm:inline ml-1">Home</span>
              </Button>
            </Link>
            <span className="text-xl font-display font-bold bg-gradient-to-r from-[#F04D98] via-rose-400 to-amber-400 bg-clip-text text-transparent hidden md:inline">
              Sacred Rizz
            </span>
          </div>

          {/* Mobile Top Nav Icons */}
          <div className="flex md:hidden items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`mobile-top-${item.label.toLowerCase()}`}
                >
                  <Button
                    variant="ghost"
                    size="sm"
                    className={`p-2 rounded-lg transition-all ${
                      isActive 
                        ? "bg-[#F04D98]/20 text-[#F04D98]" 
                        : "text-gray-400 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Desktop Top Nav */}
          <div className="hidden md:flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <Button
                    variant="ghost"
                    className={`px-4 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${
                      isActive 
                        ? "bg-gradient-to-r from-[#F04D98] to-purple-600 text-white border-2 border-[#F04D98]/60 shadow-[#F04D98]/30" 
                        : "bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:shadow-xl"
                    }`}
                  >
                    <Icon className={`h-4 w-4 mr-2 ${isActive ? "text-white" : "text-white/80"}`} />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                <NotificationCenter />
                
                {/* Mobile Pro Dropdown with Profile + Pro Features */}
                <div className="md:hidden">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        className="relative overflow-hidden px-2 py-1.5 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-600/20 border border-amber-500/30 flex items-center gap-1"
                        data-testid="mobile-pro-dropdown"
                      >
                        <Crown className="h-4 w-4 text-amber-400" />
                        <ChevronDown className="h-3 w-3 text-amber-400" />
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-[#151320] border-white/10" align="end">
                      <Link href="/profile">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="mobile-pro-profile">
                          <Avatar className="h-6 w-6 mr-2 border border-[#F04D98]/50">
                            <AvatarImage src={user?.profileImageUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-[#F04D98] to-purple-600 text-white text-xs font-bold">
                              {(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="text-white font-medium">{user?.username || user?.firstName || "Charmer"}</span>
                            <p className="text-xs text-gray-400">Level {user?.level || 1}</p>
                          </div>
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <Link href="/premium">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="mobile-pro-premium">
                          <Crown className="h-4 w-4 mr-2 text-amber-400" />
                          <span className="text-white">Upgrade to Pro</span>
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator className="bg-white/10" />
                      {mobileMenuItems.filter(item => (item as any).isPro).map((menuItem) => {
                        const MenuIcon = menuItem.icon;
                        const isPremiumUser = user?.tier && user.tier !== 'free';
                        const targetHref = !isPremiumUser ? "/premium" : menuItem.href;
                        return (
                          <Link key={menuItem.href} href={targetHref}>
                            <DropdownMenuItem 
                              className="cursor-pointer hover:bg-white/10 focus:bg-white/10" 
                              data-testid={`mobile-pro-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              <MenuIcon className={`h-4 w-4 mr-2 ${menuItem.color}`} />
                              <span className="text-white">{menuItem.label}</span>
                              <Crown className="h-3 w-3 ml-auto text-amber-400" />
                            </DropdownMenuItem>
                          </Link>
                        );
                      })}
                      <DropdownMenuSeparator className="bg-white/10" />
                      <a href="/api/logout">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="mobile-pro-logout">
                          <LogOut className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-white">Sign Out</span>
                        </DropdownMenuItem>
                      </a>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                
                {/* Desktop Pro Dropdown (same as mobile) */}
                <div className="hidden md:block">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <motion.button
                        whileTap={{ scale: 0.95 }}
                        className="relative overflow-hidden px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-600/20 border border-amber-500/30 flex items-center gap-2"
                        data-testid="desktop-pro-dropdown"
                      >
                        <Crown className="h-4 w-4 text-amber-400" />
                        <span className="text-sm font-medium text-white">Pro</span>
                        <ChevronDown className="h-3 w-3 text-amber-400" />
                      </motion.button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-56 bg-[#151320] border-white/10" align="end">
                      <Link href="/profile">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="desktop-pro-profile">
                          <Avatar className="h-6 w-6 mr-2 border border-[#F04D98]/50">
                            <AvatarImage src={user?.profileImageUrl || undefined} />
                            <AvatarFallback className="bg-gradient-to-br from-[#F04D98] to-purple-600 text-white text-xs font-bold">
                              {(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <span className="text-white font-medium">{user?.username || user?.firstName || "Charmer"}</span>
                            <p className="text-xs text-gray-400">Level {user?.level || 1}</p>
                          </div>
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator className="bg-white/10" />
                      <Link href="/premium">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="desktop-pro-premium">
                          <Crown className="h-4 w-4 mr-2 text-amber-400" />
                          <span className="text-white">Upgrade to Pro</span>
                        </DropdownMenuItem>
                      </Link>
                      <DropdownMenuSeparator className="bg-white/10" />
                      {mobileMenuItems.filter(item => (item as any).isPro).map((menuItem) => {
                        const MenuIcon = menuItem.icon;
                        const isPremiumUser = user?.tier && user.tier !== 'free';
                        const targetHref = !isPremiumUser ? "/premium" : menuItem.href;
                        return (
                          <Link key={menuItem.href} href={targetHref}>
                            <DropdownMenuItem 
                              className="cursor-pointer hover:bg-white/10 focus:bg-white/10" 
                              data-testid={`desktop-pro-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                            >
                              <MenuIcon className={`h-4 w-4 mr-2 ${menuItem.color}`} />
                              <span className="text-white">{menuItem.label}</span>
                              <Crown className="h-3 w-3 ml-auto text-amber-400" />
                            </DropdownMenuItem>
                          </Link>
                        );
                      })}
                      <DropdownMenuSeparator className="bg-white/10" />
                      <a href="/api/logout">
                        <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="desktop-pro-logout">
                          <LogOut className="h-4 w-4 mr-2 text-gray-400" />
                          <span className="text-white">Sign Out</span>
                        </DropdownMenuItem>
                      </a>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </>
            ) : (
              <a href="/api/login">
                <Button data-testid="button-login" className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-500 text-white font-medium">
                  Sign In
                </Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto relative z-10 pb-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Desktop Bottom Navigation - Hidden during calls */}
      {!isCallActive && (
      <nav className="fixed bottom-0 left-0 right-0 z-50 hidden md:block">
        <div className="bg-[#110B1A]/95 backdrop-blur-xl border-t border-white/10 px-6 py-3">
          <div className="max-w-7xl mx-auto flex justify-center items-center gap-2">
            {desktopBottomNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`desktop-bottom-nav-${item.label.toLowerCase()}`}
                >
                  <Button
                    variant="ghost"
                    className={`px-4 py-2.5 rounded-xl font-semibold transition-all shadow-lg ${
                      isActive 
                        ? "bg-gradient-to-r from-[#F04D98] to-purple-600 text-white border-2 border-[#F04D98]/60 shadow-[#F04D98]/30" 
                        : "bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:shadow-xl"
                    }`}
                  >
                    <Icon className={`h-4 w-4 mr-2 ${isActive ? "text-white" : "text-white/80"}`} />
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      )}

      {/* Mobile Bottom Navigation - Hidden during calls */}
      {!isCallActive && (
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden mobile-safe-area">
        <div className="glass-premium border-t border-[#F04D98]/20 px-2 pt-2 pb-1">
          <div className="flex justify-around items-center">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`mobile-nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                  className="flex-1"
                >
                  <motion.div 
                    className={`flex flex-col items-center py-2 px-1 rounded-2xl transition-all mobile-touch-target ${
                      isActive ? "bg-[#F04D98]/20" : ""
                    }`}
                    whileTap={{ scale: 0.9 }}
                  >
                    <motion.div
                      className={`relative p-2 rounded-xl ${isActive ? "glow-pulse" : ""}`}
                      animate={isActive ? { scale: [1, 1.05, 1] } : {}}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      <Icon className={`h-5 w-5 ${isActive ? "text-[#F04D98]" : "text-gray-400"}`} />
                      {isActive && (
                        <motion.div
                          className="absolute inset-0 rounded-xl bg-[#F04D98]/30 blur-md"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: [0.3, 0.6, 0.3] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        />
                      )}
                    </motion.div>
                    <span className={`text-xs mt-1 font-medium ${isActive ? "text-[#F04D98]" : "text-gray-500"}`}>
                      {item.label}
                    </span>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      </nav>
      )}
    </div>
  );
}
