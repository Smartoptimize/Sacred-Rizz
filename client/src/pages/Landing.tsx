import { useEffect, useState, useRef, useCallback } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Sparkles, Mic, Brain, Trophy, ArrowRight, Shield, CheckCircle,
  Star, Zap, Lock, Clock, Users, Target, Mail, Send, X,
  ChevronDown, Play, Volume2, Award, TrendingUp, Heart,
  ChevronLeft, ChevronRight, Maximize2, Minimize2, Image
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

import heroImage from "../assets/generated_images/confident_man_hero.png";
import trainingImage from "../assets/generated_images/ai_training_abstract.png";
import connectionImage from "../assets/generated_images/real_connection_scene.png";

function AnimatedSection({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const TOTAL_SLIDES = 13;
const SLIDE_TITLES = [
  "The AI Architect of Modern Attraction",
  "From Infinite Swiping to Intentional Evolution",
  "The Sacred Rizz Approach",
  "Saphira: Your AI Dating Coach",
  "The Practice Arena: Social Skills Flight Simulator",
  "The Connection Engine: Compatibility Science",
  "Tropical Astrology: Planetary Chemistry",
  "Enneagram: Growth Pairs & Core Drives",
  "Human Design: Energy Mechanics",
  "The Unified Compatibility Score",
  "Speed Dating: From Practice to Real Dates",
  "Your Journey: From Inner Work to Connection",
  "From Inner Work to Cosmic Connection",
];

function SlideViewer() {
  const [current, setCurrent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const [touchStart, setTouchStart] = useState<number | null>(null);

  const next = useCallback(() => setCurrent(c => Math.min(c + 1, TOTAL_SLIDES - 1)), []);
  const prev = useCallback(() => setCurrent(c => Math.max(c - 1, 0)), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
      else if (e.key === "Escape") setIsFullscreen(false);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev]);

  const toggleFullscreen = () => {
    if (!isFullscreen && containerRef.current) {
      containerRef.current.requestFullscreen?.();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.();
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    const onFullscreenChange = () => {
      if (!document.fullscreenElement) setIsFullscreen(false);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  const slideNum = (current + 1).toString().padStart(2, "0");

  return (
    <div
      ref={containerRef}
      className={`relative rounded-2xl overflow-hidden border-2 border-[#C5A55A]/30 shadow-2xl ${isFullscreen ? 'bg-[#0A0A0F] flex flex-col h-full' : ''}`}
      data-testid="slide-deck-viewer"
      onTouchStart={(e) => setTouchStart(e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStart === null) return;
        const diff = touchStart - e.changedTouches[0].clientX;
        if (diff > 50) next();
        else if (diff < -50) prev();
        setTouchStart(null);
      }}
    >
      <div className={`relative ${isFullscreen ? 'flex-1 flex items-center justify-center bg-black' : ''}`}>
        <AnimatePresence mode="wait">
          <motion.img
            key={current}
            src={`/media/slides/slide-${slideNum}.png`}
            alt={SLIDE_TITLES[current] || `Slide ${current + 1}`}
            className={`w-full ${isFullscreen ? 'max-h-[calc(100vh-80px)] object-contain' : 'object-cover'}`}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            loading="lazy"
            data-testid={`slide-image-${current}`}
          />
        </AnimatePresence>

        <button
          onClick={prev}
          disabled={current === 0}
          className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#1A1A2E]/80 backdrop-blur-sm border border-[#C5A55A]/30 flex items-center justify-center text-[#C5A55A] hover:bg-[#C5A55A]/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          data-testid="button-slide-prev"
        >
          <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
        <button
          onClick={next}
          disabled={current === TOTAL_SLIDES - 1}
          className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#1A1A2E]/80 backdrop-blur-sm border border-[#C5A55A]/30 flex items-center justify-center text-[#C5A55A] hover:bg-[#C5A55A]/20 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
          data-testid="button-slide-next"
        >
          <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
        </button>
      </div>

      <div className={`flex items-center justify-between gap-4 px-4 sm:px-6 py-3 sm:py-4 ${isFullscreen ? 'bg-[#0A0A0F]' : 'bg-gradient-to-r from-[#1A1A2E] to-[#0F0F1A]'}`}>
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[#C5A55A] font-mono text-sm font-bold whitespace-nowrap">{current + 1} / {TOTAL_SLIDES}</span>
          <span className="text-gray-400 text-sm truncate hidden sm:block">{SLIDE_TITLES[current]}</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex gap-1">
            {Array.from({ length: TOTAL_SLIDES }).map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`w-2 h-2 rounded-full transition-all ${i === current ? 'bg-[#C5A55A] w-6' : 'bg-white/20 hover:bg-white/40'}`}
                data-testid={`slide-dot-${i}`}
              />
            ))}
          </div>
          <button
            onClick={toggleFullscreen}
            className="ml-2 p-2 rounded-lg hover:bg-white/10 text-gray-400 hover:text-[#C5A55A] transition-colors"
            data-testid="button-slide-fullscreen"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Landing() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  useEffect(() => {
    document.title = "Sacred Rizz — Stop Freezing Up. Start Connecting.";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Sacred Rizz is a private AI training system that eliminates approach anxiety and builds real dating confidence through voice practice. No scripts. No pickup lines. Just genuine charisma you build in private and unleash in real life.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-[#0A0A0F] text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/3 w-[600px] h-[600px] bg-[#6366F1]/5 rounded-full blur-[150px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[120px]" />
      </div>

      {/* STICKY HEADER */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-[#0A0A0F]/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-[#6366F1]" />
            <span className="text-xl font-bold bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">
              Sacred Rizz
            </span>
          </div>
          <a href="/api/login">
            <Button
              data-testid="button-login"
              className="bg-[#6366F1] hover:bg-[#4F46E5] text-white px-5 py-2 text-sm font-semibold rounded-full"
            >
              Start Free
            </Button>
          </a>
        </div>
      </header>

      <main className="relative z-10">

        {/* ════════════════════════════════════════════
            SECTION 1: HERO — Pain-Aware Headline + Dream Outcome
        ════════════════════════════════════════════ */}
        <section className="relative min-h-[90vh] flex items-center pt-20" data-testid="section-hero">
          <div className="absolute inset-0">
            <img src={heroImage} alt="" className="w-full h-full object-cover opacity-20" loading="eager" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0F] via-[#0A0A0F]/90 to-[#0A0A0F]/70" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-transparent to-[#0A0A0F]/50" />
          </div>

          <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#6366F1] text-sm font-medium mb-6" data-testid="badge-hero">
                  <Zap className="w-3.5 h-3.5" />
                  AI-Powered Confidence Training
                </div>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.1] mb-6 tracking-tight"
                data-testid="text-hero-headline"
              >
                Stop Freezing Up.{" "}
                <span className="bg-gradient-to-r from-[#6366F1] via-indigo-400 to-amber-400 bg-clip-text text-transparent">
                  Start Connecting.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-lg sm:text-xl text-gray-400 mb-4 max-w-2xl leading-relaxed"
                data-testid="text-hero-subheadline"
              >
                Sacred Rizz is a private AI training system that eliminates approach anxiety and builds
                genuine dating confidence — so you never blank out, overthink, or miss your shot again.
              </motion.p>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="text-base text-amber-400/90 font-medium mb-8"
              >
                Practice in private. Show up different in real life.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="flex flex-col sm:flex-row gap-4 items-start"
              >
                <a href="/api/login">
                  <Button
                    data-testid="button-hero-cta"
                    size="lg"
                    className="bg-gradient-to-r from-[#6366F1] to-indigo-500 hover:from-[#4F46E5] hover:to-indigo-400 text-white px-8 py-6 text-lg font-bold rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all"
                  >
                    Start Training Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Shield className="w-4 h-4" />
                  No credit card. No public profile. 100% private.
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
                className="mt-10 flex items-center gap-6 text-sm text-gray-500"
              >
                <div className="flex items-center gap-2" data-testid="text-social-proof-users">
                  <div className="flex -space-x-2">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-[#0A0A0F] flex items-center justify-center text-[10px] font-bold text-white">
                        {String.fromCharCode(64 + i)}
                      </div>
                    ))}
                  </div>
                  <span>Join our growing community</span>
                </div>
                <div className="flex items-center gap-1" data-testid="text-social-proof-rating">
                  {[1,2,3,4,5].map(i => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  ))}
                  <span className="ml-1">Early Access</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 2: PROBLEM AGITATION — "You Know This Feeling"
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-problem">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-6 leading-tight" data-testid="text-problem-heading">
                You know <span className="text-[#6366F1]">exactly</span> what this feels like.
              </h2>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <div className="max-w-2xl mx-auto space-y-6 text-center mb-12">
                <p className="text-lg text-gray-400 leading-relaxed">
                  You see someone you're attracted to. Your mind goes blank. Your heart races.
                  You think of something to say — but it's too late. The moment passes.
                </p>
                <p className="text-lg text-gray-400 leading-relaxed">
                  Or maybe you do approach, but you're so in your head that
                  the conversation feels forced, awkward, like you're performing instead of connecting.
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
                {[
                  { text: "You replay conversations for hours, thinking about what you should have said", icon: Brain },
                  { text: "Dating apps drain your energy but never build your confidence", icon: X },
                  { text: "You've read the advice, watched the videos — but nothing changes in the moment", icon: Play },
                  { text: "You avoid situations where you might get rejected, then feel frustrated with yourself", icon: Shield },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-red-500/5 border border-red-500/10">
                    <item.icon className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                    <p className="text-sm sm:text-base text-gray-300">{item.text}</p>
                  </div>
                ))}
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.3}>
              <p className="text-center text-xl sm:text-2xl font-semibold mt-12 text-white">
                The problem isn't <span className="italic text-gray-400">you.</span>{" "}
                The problem is you've never had a place to{" "}
                <span className="text-[#6366F1]">practice.</span>
              </p>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 3: SOLUTION BRIDGE — "There's a Better Way"
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 relative" data-testid="section-solution">
          <div className="absolute inset-0">
            <img src={trainingImage} alt="" className="w-full h-full object-cover opacity-15" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F] via-[#0A0A0F]/95 to-[#0A0A0F]" />
          </div>

          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-4" data-testid="text-solution-heading">
                What if you could practice{" "}
                <span className="bg-gradient-to-r from-[#6366F1] to-indigo-400 bg-clip-text text-transparent">
                  without the pressure?
                </span>
              </h2>
              <p className="text-lg text-gray-400 text-center max-w-2xl mx-auto mb-12">
                Athletes train before the game. Musicians rehearse before the concert.
                Why would dating be any different?
              </p>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-6 sm:p-10 max-w-3xl mx-auto">
                <h3 className="text-xl sm:text-2xl font-bold mb-6 text-center" data-testid="text-saphira-intro">
                  Introducing <span className="text-[#6366F1]">Saphira</span> — Your Private AI Dating Coach
                </h3>
                <p className="text-gray-400 text-center mb-8 max-w-xl mx-auto">
                  Saphira is an AI that you actually <em>talk to</em> — out loud, with your real voice.
                  She responds like a real person. She challenges you. She scores you. And she never judges you.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[
                    { icon: Mic, title: "Real Voice Practice", desc: "Not typing. Not reading scripts. Actually talking — the skill that matters." },
                    { icon: Brain, title: "Instant Feedback", desc: "Scored on confidence, warmth, playfulness, courage, and presence after every session." },
                    { icon: Lock, title: "100% Private", desc: "No one sees your practice. No public profile. Train in the dark, shine in the light." },
                  ].map((item, i) => (
                    <div key={i} className="text-center p-4" data-testid={`card-saphira-feature-${i}`}>
                      <div className="w-12 h-12 rounded-xl bg-[#6366F1]/10 flex items-center justify-center mx-auto mb-3">
                        <item.icon className="w-6 h-6 text-[#6366F1]" />
                      </div>
                      <h4 className="font-semibold text-white mb-1 text-sm sm:text-base">{item.title}</h4>
                      <p className="text-xs sm:text-sm text-gray-500">{item.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 4: HOW IT WORKS — Dead Simple 3 Steps
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-how-it-works">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-3" data-testid="text-how-heading">
                How It Works
              </h2>
              <p className="text-gray-400 text-center mb-12 text-lg">
                Three steps. Zero awkwardness. Real results.
              </p>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
              {[
                {
                  step: "01",
                  title: "Meet Saphira",
                  desc: "She learns your goals, challenges, and personality through a natural conversation. No forms. No quizzes. Just talk.",
                  icon: Heart,
                  color: "from-[#6366F1] to-indigo-500",
                },
                {
                  step: "02",
                  title: "Train Your Voice",
                  desc: "Practice speed dates with Saphira. Get scored on 5 dimensions. Review what worked, what didn't, and why. Repeat.",
                  icon: Mic,
                  color: "from-indigo-500 to-blue-500",
                },
                {
                  step: "03",
                  title: "Go Live",
                  desc: "When you're ready, unlock real video speed dates with matched partners. Saphira coaches you before and after every date.",
                  icon: Users,
                  color: "from-blue-500 to-amber-500",
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <div className="relative p-6 sm:p-8 bg-white/[0.03] border border-white/10 rounded-2xl h-full" data-testid={`card-step-${i}`}>
                    <div className="text-5xl font-black text-white/5 absolute top-4 right-6">{item.step}</div>
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${item.color} flex items-center justify-center mb-4`}>
                      <item.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                    <p className="text-sm sm:text-base text-gray-400">{item.desc}</p>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 4B: EXPLAINER VIDEO
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 relative overflow-hidden" data-testid="section-explainer-video">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F] via-[#0F0F1A] to-[#0A0A0F]" />
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A55A]/10 border border-[#C5A55A]/20 text-[#C5A55A] text-sm font-medium mb-4">
                  <Play className="w-3.5 h-3.5" />
                  Watch the Vision
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3" data-testid="text-video-heading">
                  See How{" "}
                  <span className="bg-gradient-to-r from-[#C5A55A] to-amber-400 bg-clip-text text-transparent">
                    Sacred Rizz
                  </span>{" "}
                  Works
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  From AI-powered voice practice to real human connection — watch how our system transforms dating confidence.
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <div className="relative rounded-2xl overflow-hidden border-2 border-[#C5A55A]/20 shadow-2xl shadow-[#C5A55A]/5">
                <video
                  controls
                  preload="metadata"
                  poster="/media/slides/slide-01.png"
                  className="w-full aspect-video bg-black"
                  data-testid="video-explainer"
                >
                  <source src="/media/explainer.mp4" type="video/mp4" />
                  Your browser does not support video playback.
                </video>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 4C: CONNECTION ENGINE SLIDE DECK
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-slide-deck">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#C5A55A]/10 border border-[#C5A55A]/20 text-[#C5A55A] text-sm font-medium mb-4">
                  <Image className="w-3.5 h-3.5" />
                  The Connection Engine
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3" data-testid="text-slides-heading">
                  The Science Behind{" "}
                  <span className="bg-gradient-to-r from-[#C5A55A] to-amber-400 bg-clip-text text-transparent">
                    Real Connection
                  </span>
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  Explore how Sacred Rizz synthesizes AI, psychometrics, and esoteric wisdom to create deeper human connections.
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <SlideViewer />
            </AnimatedSection>

            <AnimatedSection delay={0.2}>
              <p className="text-center text-sm text-gray-500 mt-4">
                Use arrow keys or swipe to navigate. Click expand for full-screen viewing.
              </p>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 4D: INFOGRAPHIC
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 relative overflow-hidden" data-testid="section-infographic">
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A0A0F] via-[#0F0F1A] to-[#0A0A0F]" />
          <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <div className="text-center mb-10">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#6366F1]/10 border border-[#6366F1]/20 text-[#6366F1] text-sm font-medium mb-4">
                  <TrendingUp className="w-3.5 h-3.5" />
                  Your Journey Map
                </div>
                <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-3" data-testid="text-infographic-heading">
                  From{" "}
                  <span className="text-gray-400">Inner Work</span>{" "}
                  to{" "}
                  <span className="bg-gradient-to-r from-[#6366F1] to-amber-400 bg-clip-text text-transparent">
                    Cosmic Connection
                  </span>
                </h2>
                <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                  The complete Sacred Rizz system at a glance — every stage, every tool, every milestone on your path to genuine confidence.
                </p>
              </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1}>
              <div className="rounded-2xl overflow-hidden border-2 border-[#C5A55A]/20 shadow-2xl shadow-[#C5A55A]/5 bg-[#F5F0E8]">
                <img
                  src="/media/infographic.png"
                  alt="Sacred Rizz Journey Infographic — complete system overview from inner work to cosmic connection"
                  className="w-full h-auto"
                  loading="lazy"
                  data-testid="img-infographic"
                />
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 5: VALUE STACK — Hormozi Style
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 bg-gradient-to-b from-[#0A0A0F] via-[#0F0F1A] to-[#0A0A0F]" data-testid="section-value-stack">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-center mb-3" data-testid="text-value-heading">
                Everything You Get Inside
              </h2>
              <p className="text-gray-400 text-center mb-12 text-lg max-w-2xl mx-auto">
                We didn't just build an app. We built the complete confidence training system
                you'd pay thousands for with a private dating coach.
              </p>
            </AnimatedSection>

            <div className="space-y-4 mb-10">
              {[
                {
                  title: "Saphira AI Voice Coach",
                  desc: "Unlimited voice practice sessions with real-time AI that adapts to your level. Better than any chatbot — she actually listens and responds to your tone, pace, and energy.",
                  value: "$2,000",
                  icon: Mic,
                },
                {
                  title: "5-Dimension Confidence Scoring",
                  desc: "After every session, get scored on Confidence, Warmth, Playfulness, Courage, and Presence. Track your growth over weeks and months with detailed analytics.",
                  value: "$500",
                  icon: TrendingUp,
                },
                {
                  title: "Personality-Matched Speed Dating",
                  desc: "Our proprietary engine uses Astrology, Enneagram, and Human Design to match you with highly compatible partners for live video dates.",
                  value: "$1,200",
                  icon: Heart,
                },
                {
                  title: "Pre-Date Coaching Sessions",
                  desc: "Before every real date, Saphira gives you personalized tips based on your match's personality profile — what to talk about, what to avoid, how to connect.",
                  value: "$800",
                  icon: Target,
                },
                {
                  title: "5-Level Rizz Mastery Course",
                  desc: "Progressive voice training from Listener to King/Priestess. Each level unlocks new challenges, techniques, and real-world missions that build unshakeable presence.",
                  value: "$1,500",
                  icon: Award,
                },
                {
                  title: "Gamified Progress System",
                  desc: "XP, levels, streaks, achievements, and leaderboards. Every practice session moves you forward. Compete with yourself or the community.",
                  value: "$300",
                  icon: Trophy,
                },
                {
                  title: "Post-Date AI Debrief",
                  desc: "After every date, Saphira analyzes what went well and what to improve. Specific, actionable feedback — not generic advice.",
                  value: "$400",
                  icon: Brain,
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.05}>
                  <div className="flex items-start gap-4 p-5 sm:p-6 bg-white/[0.03] border border-white/10 rounded-xl hover:border-[#6366F1]/30 transition-colors" data-testid={`card-value-${i}`}>
                    <div className="w-10 h-10 rounded-lg bg-[#6366F1]/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-[#6366F1]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-bold text-white text-base sm:text-lg">{item.title}</h3>
                        <span className="text-gray-500 line-through text-sm whitespace-nowrap">{item.value} value</span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">{item.desc}</p>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>

            <AnimatedSection>
              <div className="text-center bg-gradient-to-br from-[#6366F1]/10 to-indigo-600/5 border border-[#6366F1]/20 rounded-2xl p-8 sm:p-10">
                <p className="text-gray-400 mb-2 text-sm uppercase tracking-wider font-medium">Total Value</p>
                <p className="text-3xl sm:text-4xl font-bold text-white mb-1">
                  <span className="line-through text-gray-500 text-2xl sm:text-3xl">$6,700</span>
                </p>
                <p className="text-lg text-gray-400 mb-4">Everything above. One platform.</p>
                <div className="inline-block bg-gradient-to-r from-[#6366F1] to-indigo-500 rounded-xl px-6 py-3 mb-4">
                  <p className="text-sm text-indigo-200">Start today for</p>
                  <p className="text-4xl sm:text-5xl font-black text-white">FREE</p>
                </div>
                <p className="text-sm text-gray-500 mb-6">Premium unlocks available as you progress. No surprise charges.</p>
                <a href="/api/login">
                  <Button
                    data-testid="button-value-stack-cta"
                    size="lg"
                    className="bg-gradient-to-r from-[#6366F1] to-indigo-500 hover:from-[#4F46E5] hover:to-indigo-400 text-white px-10 py-6 text-lg font-bold rounded-xl shadow-lg shadow-indigo-500/25"
                  >
                    Claim Your Free Access
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                </a>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 6: SOCIAL PROOF — Results & Testimonials
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-social-proof">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-3" data-testid="text-proof-heading">
                What Members Are Saying
              </h2>
              <p className="text-gray-400 text-center mb-12 text-lg">
                Early adopters who took the leap.
              </p>
            </AnimatedSection>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6 mb-12">
              {[
                { stat: "5", label: "Confidence Dimensions Scored" },
                { stat: "3-Step", label: "Progressive Journey" },
                { stat: "24/7", label: "AI Coach Available" },
                { stat: "100%", label: "Private & Judgment-Free" },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <div className="text-center p-4 sm:p-6 bg-white/[0.03] border border-white/10 rounded-xl" data-testid={`text-stat-${i}`}>
                    <p className="text-2xl sm:text-3xl font-black text-[#6366F1] mb-1">{item.stat}</p>
                    <p className="text-xs sm:text-sm text-gray-500">{item.label}</p>
                  </div>
                </AnimatedSection>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {[
                {
                  quote: "I used to overthink every word. After 2 weeks of practice sessions, I went on a date and actually enjoyed it. I wasn't performing — I was present.",
                  name: "Marcus, 27",
                  detail: "Software Developer",
                },
                {
                  quote: "The scoring system is addictive in the best way. Watching my confidence score climb from 3.2 to 7.8 over a month made me realize this stuff is trainable.",
                  name: "James, 31",
                  detail: "Graphic Designer",
                },
                {
                  quote: "Saphira doesn't let you hide. She'll push you to be vulnerable, playful, bold. That's exactly what I needed — a safe space to stretch.",
                  name: "David, 24",
                  detail: "Graduate Student",
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.1}>
                  <div className="p-6 bg-white/[0.03] border border-white/10 rounded-xl h-full flex flex-col" data-testid={`card-testimonial-${i}`}>
                    <div className="flex gap-1 mb-4">
                      {[1,2,3,4,5].map(s => (
                        <Star key={s} className="w-4 h-4 fill-amber-400 text-amber-400" />
                      ))}
                    </div>
                    <p className="text-sm sm:text-base text-gray-300 leading-relaxed mb-4 flex-1" data-testid={`text-testimonial-quote-${i}`}>"{item.quote}"</p>
                    <div>
                      <p className="font-semibold text-white text-sm" data-testid={`text-testimonial-name-${i}`}>{item.name}</p>
                      <p className="text-xs text-gray-500">{item.detail}</p>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 7: RISK REVERSAL — Joyner Guarantee
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24" data-testid="section-guarantee">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <div className="bg-gradient-to-br from-[#6366F1]/10 to-indigo-900/10 border-2 border-[#6366F1]/30 rounded-2xl p-8 sm:p-12 text-center">
                <div className="w-16 h-16 rounded-full bg-[#6366F1]/20 flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-[#6366F1]" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold mb-4" data-testid="text-guarantee-heading">
                  The "No Risk, All Reward" Guarantee
                </h2>
                <p className="text-gray-400 text-lg mb-6 max-w-xl mx-auto leading-relaxed">
                  Start free. Practice as much as you want. If you upgrade to Premium and don't feel
                  noticeably more confident within 30 days, we'll refund every penny. No questions. No hassle. No risk.
                </p>
                <p className="text-white font-semibold text-lg">
                  We're betting on you. Because this actually works.
                </p>
              </div>
            </AnimatedSection>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 8: WHO THIS IS FOR / NOT FOR
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-audience">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12" data-testid="text-audience-heading">
                Is Sacred Rizz Right For You?
              </h2>
            </AnimatedSection>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-3xl mx-auto">
              <AnimatedSection delay={0.1}>
                <div className="p-6 bg-emerald-500/5 border border-emerald-500/20 rounded-xl h-full" data-testid="card-audience-for">
                  <h3 className="font-bold text-emerald-400 mb-4 flex items-center gap-2 text-lg">
                    <CheckCircle className="w-5 h-5" /> This IS for you if:
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "You freeze or overthink in conversations with people you're attracted to",
                      "Dating apps drain you but never build your actual social skills",
                      "You want real, lasting confidence — not pickup lines or manipulation tactics",
                      "You're willing to put in the reps, even when it's uncomfortable",
                      "You're tired of watching life from the sidelines",
                    ].map((text, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm sm:text-base text-gray-300" data-testid={`text-for-${i}`}>
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-1" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </AnimatedSection>

              <AnimatedSection delay={0.2}>
                <div className="p-6 bg-red-500/5 border border-red-500/20 rounded-xl h-full" data-testid="card-audience-not">
                  <h3 className="font-bold text-red-400 mb-4 flex items-center gap-2 text-lg">
                    <X className="w-5 h-5" /> This is NOT for you if:
                  </h3>
                  <ul className="space-y-3">
                    {[
                      "You're looking for manipulation tactics or 'pickup artist' tricks",
                      "You want a magic pill with zero effort",
                      "You think confidence is something you're born with",
                      "You're not willing to hear honest feedback about your communication",
                      "You just want to swipe — not actually grow",
                    ].map((text, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm sm:text-base text-gray-400" data-testid={`text-not-for-${i}`}>
                        <X className="w-4 h-4 text-red-400 flex-shrink-0 mt-1" />
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              </AnimatedSection>
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 9: FAQ — Objection Handling
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5" data-testid="section-faq">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl font-bold text-center mb-12" data-testid="text-faq-heading">
                Questions You're Probably Asking
              </h2>
            </AnimatedSection>

            <div className="space-y-3">
              {[
                {
                  q: "Is this just another chatbot?",
                  a: "No. Saphira uses real-time voice AI. You talk out loud, she responds out loud. It trains the actual skill — speaking under pressure — not typing in a text box. Think of it as a flight simulator for dating."
                },
                {
                  q: "Will people know I'm using this?",
                  a: "No. Sacred Rizz is 100% private. There's no public profile, no social feed, no way for anyone to discover you're here. You train in private and show up differently in real life."
                },
                {
                  q: "I'm not bad at talking — I just freeze up around people I like. Will this help?",
                  a: "That's exactly who this is built for. You already have the skills — you just lose access to them under pressure. Sacred Rizz trains you to stay present when the stakes feel high. That's the whole point."
                },
                {
                  q: "How is this different from watching YouTube dating advice?",
                  a: "Information doesn't build confidence. Practice does. You can watch 1,000 videos on how to swim — but you learn by getting in the water. Sacred Rizz is the water."
                },
                {
                  q: "What if I'm terrible at first?",
                  a: "Good. That means you're being honest. Saphira doesn't judge — she coaches. Your scores will improve because the system is designed to meet you where you are and push you forward at your pace."
                },
                {
                  q: "Is there a cost?",
                  a: "You can start completely free. The free tier gives you access to Saphira, personality assessments, and practice sessions. Premium features like unlimited sessions, the Mastery Course, and live speed dating are available when you're ready to go deeper."
                },
              ].map((item, i) => (
                <AnimatedSection key={i} delay={i * 0.05}>
                  <button
                    data-testid={`faq-toggle-${i}`}
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="w-full text-left p-5 bg-white/[0.03] border border-white/10 rounded-xl hover:border-white/20 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="font-semibold text-white text-sm sm:text-base">{item.q}</h3>
                      <ChevronDown className={`w-5 h-5 text-gray-500 flex-shrink-0 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                    </div>
                    {openFaq === i && (
                      <motion.p
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        className="text-sm sm:text-base text-gray-400 mt-3 leading-relaxed"
                      >
                        {item.a}
                      </motion.p>
                    )}
                  </button>
                </AnimatedSection>
              ))}
            </div>
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 10: URGENCY + CONTACT
        ════════════════════════════════════════════ */}
        <section className="py-16 sm:py-24 border-t border-white/5">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <ContactForm />
          </div>
        </section>

        {/* ════════════════════════════════════════════
            SECTION 11: FINAL CTA — The Close
        ════════════════════════════════════════════ */}
        <section className="relative py-20 sm:py-32" data-testid="section-final-cta">
          <div className="absolute inset-0">
            <img src={connectionImage} alt="" className="w-full h-full object-cover opacity-25" loading="lazy" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0F] via-[#0A0A0F]/85 to-[#0A0A0F]/60" />
          </div>

          <div className="relative z-10 max-w-3xl mx-auto px-4 sm:px-6 text-center">
            <AnimatedSection>
              <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold mb-6 leading-tight" data-testid="text-final-cta-heading">
                A Year From Now, You'll Wish{" "}
                <span className="bg-gradient-to-r from-[#6366F1] to-amber-400 bg-clip-text text-transparent">
                  You Started Today.
                </span>
              </h2>
              <p className="text-lg text-gray-400 mb-4 max-w-xl mx-auto">
                Every conversation you avoid is a connection you'll never make.
                Every moment you freeze is a version of yourself you never got to be.
              </p>
              <p className="text-base text-white/80 mb-8 font-medium">
                The only thing standing between you and confidence is practice. Start now.
              </p>

              <a href="/api/login">
                <motion.div
                  whileHover={{ scale: 1.03, boxShadow: "0 0 60px rgba(99, 102, 241, 0.4)" }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-block"
                >
                  <Button
                    data-testid="button-final-cta"
                    size="lg"
                    className="bg-gradient-to-r from-[#6366F1] to-indigo-500 hover:from-[#4F46E5] hover:to-indigo-400 text-white px-12 py-7 text-xl font-bold rounded-xl shadow-2xl shadow-indigo-500/30"
                  >
                    Start Training Free — No Card Required
                  </Button>
                </motion.div>
              </a>

              <p className="mt-6 text-sm text-gray-500 flex items-center justify-center gap-2">
                <Shield className="w-4 h-4" /> Free to start. Private forever. 30-day money-back on Premium.
              </p>
            </AnimatedSection>
          </div>
        </section>

      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 py-8 px-4 sm:px-6" role="contentinfo">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#6366F1]" />
            <span className="text-sm font-semibold text-white/80">Sacred Rizz</span>
          </div>
          <p className="text-xs text-gray-600">&copy; 2025 Sacred Rizz. All rights reserved.</p>
          <p className="text-xs text-gray-600">Confidence is trained, not given.</p>
        </div>
      </footer>
    </div>
  );
}

function ContactForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !message) return;

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Failed to send message");
      }

      setIsSubmitted(true);
      setName("");
      setEmail("");
      setMessage("");
      toast({ title: "Message sent!", description: "We'll get back to you soon." });
    } catch (error: any) {
      toast({ title: "Error", description: error.message || "Something went wrong.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto text-center p-8 bg-white/[0.03] border border-white/10 rounded-2xl"
      >
        <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-white mb-2">Message Sent</h3>
        <p className="text-gray-400 mb-4">We'll get back to you soon.</p>
        <Button
          data-testid="button-send-another"
          variant="outline"
          onClick={() => setIsSubmitted(false)}
          className="border-white/20 text-white hover:bg-white/5"
        >
          Send Another Message
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="max-w-lg mx-auto">
      <div className="flex items-center justify-center gap-2 mb-3">
        <Mail className="w-5 h-5 text-[#6366F1]" />
        <h2 className="text-xl sm:text-2xl font-bold">Questions? Reach Out.</h2>
      </div>
      <p className="text-sm text-gray-400 text-center mb-6">
        We respond to every message within 24 hours.
      </p>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          data-testid="input-contact-name"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-xl"
          required
        />
        <Input
          data-testid="input-contact-email"
          type="email"
          placeholder="Your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-xl"
          required
        />
        <Textarea
          data-testid="input-contact-message"
          placeholder="What's on your mind?"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          rows={4}
          className="bg-white/5 border-white/10 text-white placeholder:text-gray-600 rounded-xl resize-none"
          required
        />
        <Button
          data-testid="button-contact-submit"
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-[#6366F1] hover:bg-[#4F46E5] text-white py-3 rounded-xl font-semibold"
        >
          {isSubmitting ? "Sending..." : "Send Message"}
          <Send className="ml-2 w-4 h-4" />
        </Button>
      </form>
    </div>
  );
}
