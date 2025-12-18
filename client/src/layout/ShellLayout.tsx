import React from "react";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, Mic, Trophy, Users, Activity, Swords, Crown, LogOut, User, Zap, Award, Settings, GraduationCap, Star, Calendar, MessageCircle, Heart, Menu, Wand2, Eye, Compass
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
  { href: "/", label: "Home", icon: Sparkles, image: roseImage },
  { href: "/cosmic-identity", label: "Cosmic", icon: Star, image: phoenixImage },
  { href: "/score", label: "Practice", icon: Mic, image: lipsImage },
  { href: "/speed-dates", label: "Dates", icon: Heart, image: toastImage },
  { href: "/feed", label: "Feed", icon: Activity, image: roseImage },
  { href: "/leaderboard", label: "Ranks", icon: Trophy, image: crownImage },
];

const mobileNavItems = [
  { href: "/", label: "Home", icon: Sparkles },
  { href: "/cosmic-identity", label: "Cosmic", icon: Star },
  { href: "/score", label: "Practice", icon: Mic },
  { href: "/speed-dates", label: "Dates", icon: Heart },
  { href: "menu", label: "More", icon: Menu, isMenu: true },
];

const mobileMenuItems = [
  { href: "/leaderboard", label: "Leaderboard", icon: Trophy, color: "text-amber-400", category: "Social" },
  { href: "/feed", label: "Social Feed", icon: Activity, color: "text-[#F04D98]", category: "Social" },
  { href: "/clubs", label: "Inner Circles", icon: Users, color: "text-purple-400", category: "Social" },
  { href: "/discover", label: "Discover", icon: Users, color: "text-blue-400", category: "Social" },
  { href: "/weekly-challenges", label: "Challenges", icon: Calendar, color: "text-green-400", category: "Growth" },
  { href: "/arena", label: "Charm Duels", icon: Swords, color: "text-orange-400", category: "Growth" },
  { href: "/tarot", label: "Tarot Cards", icon: Wand2, color: "text-purple-400", category: "Guidance" },
  { href: "/divination", label: "Crystal Ball", icon: Eye, color: "text-cyan-400", category: "Guidance" },
  { href: "/spiritual", label: "Spiritual Habits", icon: Compass, color: "text-emerald-400", category: "Guidance" },
  { href: "/profile", label: "My Profile", icon: User, color: "text-gray-300", category: "Account" },
  { href: "/messages", label: "Messages", icon: MessageCircle, color: "text-gray-300", category: "Account" },
  { href: "/premium", label: "Premium", icon: Crown, color: "text-amber-400", category: "Account" },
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
          <Link href="/" data-testid="link-home">
            <motion.div 
              className="flex items-center gap-2 transition-opacity cursor-pointer" 
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 5, -5, 0],
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <Sparkles className="h-6 w-6 text-[#F04D98]" />
              </motion.div>
              <span className="text-xl font-display font-bold bg-gradient-to-r from-[#F04D98] via-rose-400 to-amber-400 bg-clip-text text-transparent">
                Sacred Rizz
              </span>
            </motion.div>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  data-testid={`nav-${item.label.toLowerCase()}`}
                >
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`relative overflow-hidden px-3 py-2 rounded-xl transition-all ${
                      isActive ? "ring-1 ring-[#F04D98]/50" : ""
                    }`}
                  >
                    <img 
                      src={item.image} 
                      alt="" 
                      className="absolute inset-0 w-full h-full object-cover opacity-40"
                    />
                    <div className={`absolute inset-0 ${
                      isActive 
                        ? "bg-gradient-to-r from-[#F04D98]/40 to-purple-600/40" 
                        : "bg-[#0B0714]/70"
                    }`} />
                    {isActive && (
                      <motion.div
                        className="absolute inset-0 bg-[#F04D98]/20"
                        animate={{ opacity: [0.2, 0.4, 0.2] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      />
                    )}
                    <div className="relative z-10 flex items-center gap-2">
                      <Icon className={`h-4 w-4 ${isActive ? "text-[#F04D98]" : "text-gray-300"}`} />
                      <span className={`text-sm font-medium ${isActive ? "text-white" : "text-gray-300"}`}>
                        {item.label}
                      </span>
                    </div>
                  </motion.div>
                </Link>
              );
            })}
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="relative overflow-hidden px-3 py-2 rounded-xl transition-all cursor-pointer bg-[#0B0714]/70 hover:bg-[#0B0714]/90"
                  data-testid="nav-explore-menu"
                >
                  <div className="relative z-10 flex items-center gap-2">
                    <Compass className="h-4 w-4 text-purple-400" />
                    <span className="text-sm font-medium text-gray-300">Explore</span>
                  </div>
                </motion.div>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56 bg-[#151320] border-white/10" align="end">
                <Link href="/tarot">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-tarot">
                    <Wand2 className="h-4 w-4 mr-2 text-purple-400" />
                    <span className="text-white">Tarot Reading</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/divination">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-divination">
                    <Eye className="h-4 w-4 mr-2 text-cyan-400" />
                    <span className="text-white">Crystal Ball</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/spiritual">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-spiritual">
                    <Compass className="h-4 w-4 mr-2 text-emerald-400" />
                    <span className="text-white">Spiritual Guide</span>
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator className="bg-white/10" />
                <Link href="/clubs">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-clubs">
                    <Users className="h-4 w-4 mr-2 text-purple-400" />
                    <span className="text-white">Inner Circles</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/moments">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-moments">
                    <Heart className="h-4 w-4 mr-2 text-pink-400" />
                    <span className="text-white">Moments</span>
                  </DropdownMenuItem>
                </Link>
                <Link href="/mentorship">
                  <DropdownMenuItem className="cursor-pointer hover:bg-white/10 focus:bg-white/10" data-testid="nav-mentorship">
                    <GraduationCap className="h-4 w-4 mr-2 text-amber-400" />
                    <span className="text-white">Mentorship</span>
                  </DropdownMenuItem>
                </Link>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <>
                <Link href="/coach" data-testid="nav-coach" className="flex items-center gap-1 text-purple-400 hover:text-purple-300 transition-colors">
                  <GraduationCap className="h-4 w-4" />
                  <span className="text-sm hidden sm:inline">Coach</span>
                </Link>
                
                <Link href="/cosmic-identity" data-testid="nav-cosmic" className="flex items-center gap-1 text-[#F04D98] hover:text-[#d4427f] transition-colors">
                  <Star className="h-4 w-4" />
                  <span className="text-sm hidden sm:inline">Cosmic</span>
                </Link>
                
                <Link href="/messages" data-testid="nav-messages" className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
                  <MessageCircle className="h-4 w-4" />
                </Link>

                <NotificationCenter />
                
                <Link href="/settings" data-testid="nav-settings" className="flex items-center gap-1 text-gray-400 hover:text-white transition-colors">
                  <Settings className="h-4 w-4" />
                </Link>
                
                <Link href="/premium" data-testid="nav-premium" className="flex items-center gap-1 text-amber-400 hover:text-amber-300 transition-colors">
                  <Crown className="h-4 w-4" />
                  <span className="text-sm hidden sm:inline">Premium</span>
                </Link>
                
                <Link href="/profile" data-testid="nav-profile" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                  <Avatar className="h-8 w-8 border border-[#F04D98]/50">
                    <AvatarImage src={user?.profileImageUrl || undefined} />
                    <AvatarFallback className="bg-[#F04D98] text-white text-sm">
                      {(user?.firstName?.[0] || user?.email?.[0] || "U").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-medium">{user?.username || user?.firstName || "Charmer"}</p>
                    <p className="text-xs text-gray-400">Level {user?.level || 1}</p>
                  </div>
                </Link>
                
                <a href="/api/logout">
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    data-testid="button-logout"
                    className="text-gray-400 hover:text-white"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </a>
              </>
            ) : (
              <a href="/api/login">
                <Button data-testid="button-login" className="bg-[#F04D98] hover:bg-[#d4427f]">
                  Sign In
                </Button>
              </a>
            )}
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto relative z-10 pb-24 md:pb-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {children}
        </motion.div>
      </main>

      {/* Premium Mobile Bottom Navigation */}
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
                      
                      {/* Social Section */}
                      <div className="mt-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Social</p>
                        <div className="grid grid-cols-4 gap-2">
                          {mobileMenuItems.filter(item => item.category === "Social").map((menuItem) => {
                            const MenuIcon = menuItem.icon;
                            return (
                              <SheetClose asChild key={menuItem.href}>
                                <Link href={menuItem.href}>
                                  <motion.div
                                    whileTap={{ scale: 0.95 }}
                                    className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#F04D98]/30 transition-all"
                                    data-testid={`menu-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
                                    <MenuIcon className={`h-5 w-5 ${menuItem.color} mb-1`} />
                                    <span className="text-[10px] text-center text-gray-300">{menuItem.label}</span>
                                  </motion.div>
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Growth Section */}
                      <div className="mt-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Growth</p>
                        <div className="grid grid-cols-4 gap-2">
                          {mobileMenuItems.filter(item => item.category === "Growth").map((menuItem) => {
                            const MenuIcon = menuItem.icon;
                            return (
                              <SheetClose asChild key={menuItem.href}>
                                <Link href={menuItem.href}>
                                  <motion.div
                                    whileTap={{ scale: 0.95 }}
                                    className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#F04D98]/30 transition-all"
                                    data-testid={`menu-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
                                    <MenuIcon className={`h-5 w-5 ${menuItem.color} mb-1`} />
                                    <span className="text-[10px] text-center text-gray-300">{menuItem.label}</span>
                                  </motion.div>
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Guidance Section */}
                      <div className="mt-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Guidance & Divination</p>
                        <div className="grid grid-cols-3 gap-2">
                          {mobileMenuItems.filter(item => item.category === "Guidance").map((menuItem) => {
                            const MenuIcon = menuItem.icon;
                            return (
                              <SheetClose asChild key={menuItem.href}>
                                <Link href={menuItem.href}>
                                  <motion.div
                                    whileTap={{ scale: 0.95 }}
                                    className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#F04D98]/30 transition-all"
                                    data-testid={`menu-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
                                    <MenuIcon className={`h-5 w-5 ${menuItem.color} mb-1`} />
                                    <span className="text-[10px] text-center text-gray-300">{menuItem.label}</span>
                                  </motion.div>
                                </Link>
                              </SheetClose>
                            );
                          })}
                        </div>
                      </div>
                      
                      {/* Account Section */}
                      <div className="mt-4">
                        <p className="text-xs text-gray-500 uppercase tracking-wider mb-2 px-1">Account</p>
                        <div className="grid grid-cols-3 gap-2">
                          {mobileMenuItems.filter(item => item.category === "Account").map((menuItem) => {
                            const MenuIcon = menuItem.icon;
                            return (
                              <SheetClose asChild key={menuItem.href}>
                                <Link href={menuItem.href}>
                                  <motion.div
                                    whileTap={{ scale: 0.95 }}
                                    className="flex flex-col items-center p-3 rounded-xl bg-white/5 border border-white/10 hover:border-[#F04D98]/30 transition-all"
                                    data-testid={`menu-${menuItem.label.toLowerCase().replace(/\s+/g, '-')}`}
                                  >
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
