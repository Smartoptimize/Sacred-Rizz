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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetClose,
} from "@/components/ui/sheet";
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

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import giftImage from "@assets/generated_images/satin_ribbon_gift_unwrapping.png";
import phoenixImage from "@assets/generated_images/golden_phoenix_rising_flames.png";
import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";
import swordsImage from "@assets/generated_images/crossed_swords_dramatic_lighting.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";

const navItems = [
  { href: "/feed", label: "Feed", icon: Activity },
  { href: "/leaderboard", label: "Ranks", icon: Trophy },
  { href: "/clubs", label: "Circles", icon: Users },
  { href: "/discover", label: "Discover", icon: Compass },
];

const desktopBottomNavItems = [
  { href: "/cosmic-identity", label: "Cosmic ID", icon: Star },
  { href: "/divination", label: "Guidance", icon: Wand2 },
  { href: "/score", label: "Practice", icon: Mic },
  { href: "/speed-dates", label: "Dates", icon: Heart },
  { href: "/mentorship", label: "Mentors", icon: GraduationCap },
];

const desktopMoreMenuItems = [
  { href: "/cosmic-events", label: "Events", icon: Calendar, color: "text-[#F04D98]" },
  { href: "/messages", label: "Messages", icon: MessageCircle, color: "text-blue-400" },
  { href: "/course", label: "Rizz Course", icon: Award, color: "text-amber-400", isPro: true },
  { href: "/spiritual", label: "Daily Habits", icon: Sun, color: "text-amber-400", isPro: true },
  { href: "/text-muse", label: "Text Muse", icon: MessageCircle, color: "text-purple-400", isPro: true },
  { href: "/date-evaluator", label: "Date Evaluator", icon: Star, color: "text-amber-400", isPro: true },
];

const mobileNavItems = [
  { href: "/cosmic-identity", label: "Cosmic ID", icon: Star },
  { href: "/divination", label: "Guidance", icon: Wand2 },
  { href: "/score", label: "Practice", icon: Mic },
  { href: "/speed-dates", label: "Dates", icon: Heart },
  { href: "/mentorship", label: "Mentors", icon: GraduationCap },
  { href: "menu", label: "More", icon: Menu, isMenu: true },
];

const mobileMenuItems = [
  { href: "/profile", label: "My Profile", icon: User, color: "text-gray-300", category: "Account" },
  { href: "/messages", label: "Messages", icon: MessageCircle, color: "text-gray-300", category: "Account" },
  { href: "/course", label: "Rizz Course", icon: Award, color: "text-amber-400", category: "Pro", isPro: true },
  { href: "/spiritual", label: "Daily Habits", icon: Sun, color: "text-amber-400", category: "Pro", isPro: true },
  { href: "/text-muse", label: "Text Muse", icon: MessageCircle, color: "text-purple-400", category: "Pro", isPro: true },
  { href: "/date-evaluator", label: "Date Evaluator", icon: Star, color: "text-amber-400", category: "Pro", isPro: true },
];

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  
  // Initialize WebSocket connection for real-time updates across all pages
  useWebSocket();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] text-white relative overflow-hidden">
      <AuroraBackground className="opacity-60" />
      <EmberGlow />
      <ParticleField count={25} />
      <CursorGlow />
      
      <nav className="sticky top-0 z-50 px-6 py-3 bg-[#110B1A]/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Link href="/" data-testid="link-home">
              <Button
                variant="ghost"
                className={`px-3 py-2 rounded-xl font-semibold transition-all shadow-lg ${
                  location === "/" 
                    ? "bg-gradient-to-r from-[#F04D98] to-purple-600 text-white border-2 border-[#F04D98]/60 shadow-[#F04D98]/30" 
                    : "bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:shadow-xl"
                }`}
              >
                <Sparkles className={`h-4 w-4 mr-1 ${location === "/" ? "text-white" : "text-white/80"}`} />
                <span className="hidden sm:inline">Home</span>
              </Button>
            </Link>
            <span className="text-xl font-display font-bold bg-gradient-to-r from-[#F04D98] via-rose-400 to-amber-400 bg-clip-text text-transparent hidden md:inline">
              Sacred Rizz
            </span>
          </div>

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
                
                <Link href="/premium" data-testid="nav-premium" className="flex">
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="relative overflow-hidden px-2 md:px-3 py-1.5 md:py-2 rounded-xl bg-gradient-to-r from-amber-500/20 to-yellow-600/20 border border-amber-500/30"
                  >
                    <div className="flex items-center gap-1 md:gap-2">
                      <Crown className="h-4 w-4 text-amber-400" />
                      <span className="text-xs md:text-sm font-medium text-white hidden sm:inline">Premium</span>
                    </div>
                  </motion.div>
                </Link>
                
                <Link href="/profile" data-testid="nav-profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <Avatar className="h-8 w-8 border-2 border-[#F04D98]/50 ring-2 ring-[#F04D98]/20">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-gradient-to-br from-[#F04D98] to-purple-600 text-white text-sm font-bold">
                      {(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden md:block text-left">
                    <p className="text-sm font-medium bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">{user?.username || user?.firstName || "Charmer"}</p>
                    <p className="text-xs text-gray-400">Level {user?.level || 1}</p>
                  </div>
                </Link>
                
                <a href="/api/logout" className="hidden md:block">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    data-testid="button-logout"
                    className="text-gray-400 hover:text-[#F04D98] transition-colors"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </a>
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

      {/* Desktop Bottom Navigation */}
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
            
            {/* More Menu */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="px-4 py-2.5 rounded-xl font-semibold bg-white/10 text-white border-2 border-white/20 hover:bg-white/20 hover:border-white/40 hover:shadow-xl shadow-lg transition-all"
                  data-testid="desktop-bottom-nav-more"
                >
                  <Menu className="h-4 w-4 mr-2 text-white/80" />
                  More
                  <ChevronDown className="h-3 w-3 ml-1 opacity-70" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-[#151320] border-white/10" align="center" side="top">
                {desktopMoreMenuItems.map((menuItem) => {
                  const MenuIcon = menuItem.icon;
                  const isPro = (menuItem as any).isPro;
                  const targetHref = isPro && !user?.isPremium ? "/premium" : menuItem.href;
                  return (
                    <Link key={menuItem.href} href={targetHref}>
                      <DropdownMenuItem 
                        className="cursor-pointer hover:bg-white/10 focus:bg-white/10" 
                        data-testid={`desktop-more-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                      >
                        <MenuIcon className={`h-4 w-4 mr-2 ${menuItem.color}`} />
                        <span className="text-white">{menuItem.label}</span>
                        {isPro && <Crown className="h-3 w-3 ml-auto text-amber-400" />}
                      </DropdownMenuItem>
                    </Link>
                  );
                })}
                <DropdownMenuSeparator className="bg-white/10" />
                <Link href="/profile">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="desktop-more-profile">
                    <User className="h-4 w-4 mr-2 text-gray-400" />
                    <span className="text-white">My Profile</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 md:hidden mobile-safe-area">
        <div className="glass-premium border-t border-[#F04D98]/20 px-2 pt-2 pb-1">
          <div className="flex justify-around items-center">
            {mobileNavItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              
              if ((item as any).isMenu) {
                return (
                  <Sheet key={item.href}>
                    <SheetTrigger asChild>
                      <div
                        data-testid="mobile-nav-more"
                        className="flex-1 cursor-pointer"
                      >
                        <motion.div 
                          className="flex flex-col items-center py-2 px-1 rounded-2xl transition-all mobile-touch-target"
                          whileTap={{ scale: 0.9 }}
                        >
                          <motion.div className="relative p-2 rounded-xl">
                            <Icon className="h-5 w-5 text-gray-400" />
                          </motion.div>
                          <span className="text-xs mt-1 font-medium text-gray-500">
                            {item.label}
                          </span>
                        </motion.div>
                      </div>
                    </SheetTrigger>
                    <SheetContent side="bottom" className="bg-[#0B0714] border-t border-[#F04D98]/30 rounded-t-3xl pb-8 max-h-[80vh] overflow-y-auto">
                      <SheetHeader>
                        <SheetTitle className="text-white text-center font-display">
                          <span className="bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">
                            Explore
                          </span>
                        </SheetTitle>
                      </SheetHeader>
                      
                      {/* Account Section */}
                      <div className="mt-4">
                        <div className="grid grid-cols-3 gap-2">
                          {mobileMenuItems.map((menuItem) => {
                            const MenuIcon = menuItem.icon;
                            const isPro = (menuItem as any).isPro;
                            const targetHref = isPro && !user?.isPremium ? "/premium" : menuItem.href;
                            return (
                              <SheetClose asChild key={menuItem.href}>
                                <Link href={targetHref}>
                                  <motion.div
                                    whileTap={{ scale: 0.95 }}
                                    className={`flex flex-col items-center p-3 rounded-xl border transition-all relative ${
                                      isPro 
                                        ? "bg-gradient-to-br from-purple-900/30 to-amber-900/20 border-amber-500/30" 
                                        : "bg-white/5 border-white/10 hover:border-[#F04D98]/30"
                                    }`}
                                    data-testid={`menu-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
                                    {isPro && (
                                      <Crown className="absolute top-1 right-1 h-3 w-3 text-amber-400" />
                                    )}
                                    <MenuIcon className={`h-5 w-5 ${menuItem.color} mb-1`} />
                                    <span className="text-[10px] text-center text-gray-300">{menuItem.label}</span>
                                  </motion.div>
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </div>
                      {isAuthenticated && (
                        <div className="mt-6 pt-4 border-t border-white/10">
                          <a href="/api/logout" className="block">
                            <Button 
                              variant="ghost" 
                              className="w-full text-gray-400 hover:text-white hover:bg-white/5"
                              data-testid="mobile-logout"
                            >
                              <LogOut className="h-4 w-4 mr-2" />
                              Sign Out
                            </Button>
                          </a>
                        </div>
                      )}
                    </SheetContent>
                  </Sheet>
                );
              }
              
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`mobile-nav-${item.label.toLowerCase()}`}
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
    </div>
  );
}
