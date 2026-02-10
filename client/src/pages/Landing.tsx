import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Mic, Brain, Trophy, Unlock, Star, Moon, Target, Users, ArrowRight, Route, Zap, Mail, Send, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";

export default function Landing() {
  useEffect(() => {
    document.title = "Sacred Rizz - Confidence Training in the Dark";
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute('content', 'Master your charisma with Sacred Rizz. Practice voice conversations with Saphira, our AI dating coach. Build real confidence through private training - not performance.');
    }
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-64 md:w-96 h-64 md:h-96 bg-[#6366F1]/10 rounded-full blur-[80px] md:blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-64 md:w-96 h-64 md:h-96 bg-indigo-600/10 rounded-full blur-[80px] md:blur-[120px]" />
      </div>

      <header className="relative z-10 px-4 sm:px-6 py-3 sm:py-4 flex justify-between items-center" role="banner">
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="h-6 sm:h-8 w-6 sm:w-8 text-[#6366F1]" aria-hidden="true" />
          </motion.div>
          <span className="text-xl sm:text-2xl font-display font-bold bg-gradient-to-r from-[#6366F1] via-indigo-400 to-amber-400 bg-clip-text text-transparent">
            Sacred Rizz
          </span>
        </motion.div>
        <a href="/api/login" aria-label="Enter Sacred Rizz">
          <Button 
            data-testid="button-login"
            className="bg-[#6366F1] hover:bg-[#4338CA] text-white px-4 sm:px-6 text-sm sm:text-base touch-manipulation"
            style={{ borderRadius: '20px' }}
          >
            Enter
          </Button>
        </a>
      </header>

      <main className="relative z-10 px-4 sm:px-6 pt-12 sm:pt-16 pb-16 sm:pb-24" role="main">
        <div className="max-w-4xl mx-auto">
          
          {/* HERO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12 sm:mb-20"
          >
            <h1 className="text-3xl sm:text-4xl md:text-6xl font-display font-bold mb-4 sm:mb-6 leading-tight hero-text">
              Confidence Is Trained{" "}
              <span className="bg-gradient-to-r from-[#6366F1] via-indigo-400 to-amber-400 bg-clip-text text-transparent">
                in the Dark.
              </span>
            </h1>
            <p className="text-base sm:text-lg md:text-xl text-gray-400 mb-3 sm:mb-4 max-w-2xl mx-auto leading-relaxed px-2 feature-description">
              Sacred Rizz is a private confidence training space where your voice, presence, and courage are sharpened through practice—not performance.
            </p>
            <p className="text-sm sm:text-base text-gray-500 mb-8 sm:mb-10">
              No swiping. No scripts. No pretending.
            </p>

            <a href="/api/login" aria-label="Get started with Sacred Rizz">
              <motion.div
                whileHover={{ scale: 1.05, boxShadow: "0 0 50px rgba(240, 77, 152, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-block"
              >
                <Button 
                  data-testid="button-get-started"
                  size="lg" 
                  className="bg-gradient-to-r from-[#6366F1] to-blue-600 hover:from-[#4338CA] hover:to-indigo-500 text-white px-8 sm:px-12 py-5 sm:py-7 text-base sm:text-lg font-semibold touch-manipulation active:scale-95 transition-transform"
                  style={{ borderRadius: '28px' }}
                >
                  Enter Sacred Rizz
                  <ArrowRight className="ml-2 h-4 sm:h-5 w-4 sm:w-5" aria-hidden="true" />
                </Button>
              </motion.div>
            </a>
          </motion.div>

          {/* ATMOSPHERE */}
          <section aria-labelledby="atmosphere-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl mb-12 sm:mb-20"
            >
              <img src={roseImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 to-[#0B0714]/80" />
              <div className="relative z-10 p-6 sm:p-10 md:p-16 text-center">
                <h2 id="atmosphere-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold mb-4 sm:mb-6 text-white">
                  The Night Awaits
                </h2>
                <div className="text-sm sm:text-base text-gray-400 space-y-3 sm:space-y-4 max-w-xl mx-auto">
                  <p>This is not a public dating app.<br />This is a personal ritual.</p>
                  <p>Here, confidence isn't judged.<br />It's practiced.</p>
                  <p className="text-gray-300">You speak. You listen. You build presence one session at a time.</p>
                </div>
              </div>
            </motion.div>
          </section>

          {/* WHAT THIS IS */}
          <section aria-labelledby="features-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="mb-12 sm:mb-20"
            >
              <h2 id="features-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold mb-3 sm:mb-4 text-center">
                What Sacred Rizz Actually Does
              </h2>
              <p className="text-sm sm:text-base text-gray-400 text-center mb-6 sm:mb-10 max-w-2xl mx-auto px-2 feature-description">
                Sacred Rizz helps you build calm, grounded confidence by training the moments where confidence usually collapses.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <FeatureItem 
                  icon={Mic} 
                  title="Voice-based practice" 
                  description="Strengthens presence under pressure"
                />
                <FeatureItem 
                  icon={Brain} 
                  title="Clear feedback" 
                  description="Confidence, courage, warmth, playfulness, and presence"
                />
                <FeatureItem 
                  icon={Trophy} 
                  title="Progress tracking" 
                  description="Reflects real effort—not validation"
                />
                <FeatureItem 
                  icon={Unlock} 
                  title="Earned access" 
                  description="Live conversations when you're ready"
                />
              </div>

              <p className="text-center text-sm sm:text-base text-gray-500 mt-6 sm:mt-8 italic">
                This is confidence as a skill, not a vibe.
              </p>
            </motion.div>
          </section>

          {/* WHY THIS WORKS */}
          <section aria-labelledby="why-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mb-12 sm:mb-20 text-center"
            >
              <h2 id="why-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold mb-4 sm:mb-6">
                Why This Works When Advice Doesn't
              </h2>
              <p className="text-sm sm:text-base text-gray-400 mb-4 sm:mb-6">
                Most people consume tips.<br />Very few people practice pressure.
              </p>
              <blockquote className="bg-white/5 border border-white/10 rounded-xl sm:rounded-2xl p-6 sm:p-8 max-w-xl mx-auto">
                <p className="text-base sm:text-lg text-white/90 italic">
                  "Confidence comes from exposure + reflection, not information."
                </p>
              </blockquote>
              <p className="text-sm sm:text-base text-gray-500 mt-4 sm:mt-6">
                You don't perform here. You train here.
              </p>
            </motion.div>
          </section>

          {/* YOUR JOURNEY */}
          <section aria-labelledby="journey-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.45 }}
              className="mb-12 sm:mb-20"
            >
              <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <Route className="w-5 sm:w-6 h-5 sm:h-6 text-[#6366F1]" aria-hidden="true" />
                <h2 id="journey-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold">
                  Your Journey to Connection
                </h2>
              </div>
              <p className="text-sm sm:text-base text-gray-400 text-center mb-6 sm:mb-8 max-w-2xl mx-auto">
                A guided path from private AI practice to real human connection. Each stage unlocks when you're ready.
              </p>
              
              <div className="relative max-w-3xl mx-auto">
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-[#6366F1]/50 via-indigo-500/50 to-amber-500/50 hidden sm:block" />
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <JourneyStep number={1} title="Meet Saphira" description="Your AI guide introduces herself" side="left" />
                  <JourneyStep number={2} title="Discover Yourself" description="Personality games reveal your style" side="right" />
                  <JourneyStep number={3} title="AI Speed Dates" description="Practice conversations, get scored" side="left" />
                  <JourneyStep number={4} title="Live Speed Dating" description="Real 1-on-1 video dates" side="right" />
                  <JourneyStep number={5} title="Watch Party Prep" description="Saphira's tips for group viewing" side="left" />
                  <JourneyStep number={6} title="Watch Together" description="Shared viewing with new friends" side="right" />
                  <JourneyStep number={7} title="Group Event Prep" description="Confidence for in-person gatherings" side="left" />
                  <JourneyStep number={8} title="Group Event" description="Meet people face-to-face" side="right" />
                  <JourneyStep number={9} title="Real Date Prep" description="Intensive coaching before the big moment" side="left" />
                  <JourneyStep number={10} title="Real Date" description="You've arrived. Go connect." side="right" />
                </div>
              </div>
            </motion.div>
          </section>

          {/* GAMIFICATION */}
          <section aria-labelledby="experience-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl mb-12 sm:mb-20"
            >
              <img src={crownImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 to-[#0B0714]/80" />
              <div className="relative z-10 p-6 sm:p-10 md:p-16">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Zap className="w-5 sm:w-6 h-5 sm:h-6 text-amber-400" aria-hidden="true" />
                  <h2 id="experience-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold text-center">
                    Level Up Your Confidence
                  </h2>
                </div>
                <p className="text-sm sm:text-base text-gray-400 text-center mb-6 sm:mb-8">
                  Every practice session earns XP. Every milestone unlocks achievements.
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
                  <MetricItem label="XP System" description="Earn points for showing up" />
                  <MetricItem label="Levels" description="Progress from Novice to Master" />
                  <MetricItem label="Streaks" description="Daily practice builds momentum" />
                  <MetricItem label="Achievements" description="Unlock badges for milestones" />
                </div>
                <div className="text-center mt-6 sm:mt-8">
                  <p className="text-sm sm:text-base text-gray-400">Compete on leaderboards or just focus on your own growth.</p>
                </div>
              </div>
            </motion.div>
          </section>

          {/* MYSTICAL LAYER */}
          <section aria-labelledby="mystical-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="mb-12 sm:mb-20 text-center"
            >
              <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
                <Moon className="w-4 sm:w-5 h-4 sm:h-5 text-indigo-400" aria-hidden="true" />
                <h2 id="mystical-heading" className="text-lg sm:text-xl font-display font-semibold">Meaning Without Distraction</h2>
              </div>
              <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto px-2">
                Cosmic insights, reflections, and oracle tools are here to add perspective, encourage reflection, and set intention. They don't replace practice. They frame it.
              </p>
            </motion.div>
          </section>

          {/* WHO THIS IS FOR */}
          <section aria-labelledby="audience-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              className="mb-12 sm:mb-20"
            >
              <h2 id="audience-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold mb-6 sm:mb-8 text-center">
                This Space Is For You If:
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 max-w-3xl mx-auto">
                <div>
                  <h3 className="text-green-400 font-semibold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <Target className="w-4 h-4" aria-hidden="true" /> This Is For:
                  </h3>
                  <ul className="space-y-2 text-sm sm:text-base text-gray-400">
                    <li>You freeze or overthink when it matters</li>
                    <li>Dating apps leave you drained, not better</li>
                    <li>You want real confidence—not tricks</li>
                    <li>You're willing to practice instead of hide</li>
                  </ul>
                </div>
                <div>
                  <h3 className="text-red-400 font-semibold mb-3 sm:mb-4 flex items-center gap-2 text-sm sm:text-base">
                    <Users className="w-4 h-4" aria-hidden="true" /> This Is Not For:
                  </h3>
                  <ul className="space-y-2 text-sm sm:text-base text-gray-500">
                    <li>Performance seekers</li>
                    <li>Pickup tactics</li>
                    <li>Validation chasing</li>
                    <li>Shortcut hunting</li>
                  </ul>
                </div>
              </div>
              <p className="text-center text-sm sm:text-base text-gray-400 mt-6 sm:mt-8">
                Sacred Rizz is for people who are ready to become <span className="text-white">steadier, not louder.</span>
              </p>
            </motion.div>
          </section>

          {/* BELIEF STATEMENT */}
          <section aria-labelledby="belief-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              className="mb-12 sm:mb-20 text-center"
            >
              <h2 id="belief-heading" className="text-lg sm:text-xl font-display font-semibold mb-3 sm:mb-4 text-gray-500">Our Belief</h2>
              <p className="text-xl sm:text-2xl md:text-3xl text-white max-w-2xl mx-auto leading-relaxed px-2">
                Confidence isn't something you "have."<br />
                It's something you build.
              </p>
              <p className="text-sm sm:text-base text-gray-500 mt-3 sm:mt-4">Quietly. Consistently. Honestly.</p>
            </motion.div>
          </section>

          {/* CONTACT US */}
          <ContactForm />

          {/* FINAL CTA */}
          <section aria-labelledby="cta-heading">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="relative overflow-hidden rounded-2xl sm:rounded-3xl"
            >
              <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714] via-[#0B0714]/80 to-transparent" />
              <div className="relative z-10 p-8 sm:p-12 md:p-20 text-center">
                <h2 id="cta-heading" className="text-2xl sm:text-3xl md:text-4xl font-display font-bold mb-3 sm:mb-4">
                  Step Inside
                </h2>
                <p className="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8">
                  The work happens in private.<br />The results show up in real life.
                </p>
                <a href="/api/login" aria-label="Enter Sacred Rizz now">
                  <motion.div
                    whileHover={{ scale: 1.05, boxShadow: "0 0 60px rgba(240, 77, 152, 0.5)" }}
                    whileTap={{ scale: 0.98 }}
                    className="inline-block"
                  >
                    <Button 
                      data-testid="button-enter-final"
                      size="lg" 
                      className="bg-gradient-to-r from-[#6366F1] to-blue-600 hover:from-[#4338CA] hover:to-indigo-500 text-white px-10 sm:px-14 py-6 sm:py-8 text-lg sm:text-xl font-semibold touch-manipulation active:scale-95 transition-transform"
                      style={{ borderRadius: '32px' }}
                    >
                      Enter Sacred Rizz
                    </Button>
                  </motion.div>
                </a>
              </div>
            </motion.div>
          </section>

        </div>
      </main>

      <footer className="relative z-10 text-center text-gray-600 py-6 sm:py-8 border-t border-white/5 px-4" role="contentinfo">
        <p className="text-xs sm:text-sm">
          Sacred Rizz is a confidence training system.<br />
          No swiping. No gimmicks. Just presence.
        </p>
        <p className="text-xs text-gray-700 mt-2">&copy; 2025 Sacred Rizz. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <article className="flex items-start gap-3 sm:gap-4 p-3 sm:p-4 bg-white/5 border border-white/10 rounded-xl">
      <div className="w-8 sm:w-10 h-8 sm:h-10 rounded-lg bg-gradient-to-br from-[#6366F1]/20 to-blue-600/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-4 sm:w-5 h-4 sm:h-5 text-[#6366F1]" aria-hidden="true" />
      </div>
      <div>
        <h3 className="font-semibold text-white mb-1 text-sm sm:text-base">{title}</h3>
        <p className="text-xs sm:text-sm text-gray-400">{description}</p>
      </div>
    </article>
  );
}

function MetricItem({ label, description }: { label: string; description: string }) {
  return (
    <article className="text-center p-3 sm:p-4 bg-white/5 rounded-xl">
      <div className="text-sm sm:text-lg font-semibold text-white mb-1">{label}</div>
      <div className="text-xs sm:text-sm text-gray-400">{description}</div>
    </article>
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
      toast({ title: "Error", description: error.message || "Something went wrong. Please try again.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section aria-labelledby="contact-heading" className="mb-12 sm:mb-20">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.85 }}
      >
        <div className="flex items-center justify-center gap-2 mb-3 sm:mb-4">
          <Mail className="w-5 sm:w-6 h-5 sm:h-6 text-[#6366F1]" aria-hidden="true" />
          <h2 id="contact-heading" className="text-xl sm:text-2xl md:text-3xl font-display font-semibold">
            Contact Us
          </h2>
        </div>
        <p className="text-sm sm:text-base text-gray-400 text-center mb-6 sm:mb-8 max-w-xl mx-auto">
          Have a question or want to learn more? Reach out and we'll get back to you.
        </p>

        {isSubmitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-md mx-auto text-center p-8 bg-white/5 border border-white/10 rounded-2xl"
          >
            <CheckCircle className="w-12 h-12 text-green-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-white mb-2">Message Sent!</h3>
            <p className="text-gray-400 mb-4">Thank you for reaching out. We'll get back to you soon.</p>
            <Button
              data-testid="button-send-another"
              variant="outline"
              onClick={() => setIsSubmitted(false)}
              className="border-white/20 text-white hover:bg-white/10"
            >
              Send Another Message
            </Button>
          </motion.div>
        ) : (
          <form onSubmit={handleSubmit} className="max-w-md mx-auto space-y-4">
            <div>
              <Input
                data-testid="input-contact-name"
                placeholder="Your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl"
              />
            </div>
            <div>
              <Input
                data-testid="input-contact-email"
                type="email"
                placeholder="Your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl"
              />
            </div>
            <div>
              <Textarea
                data-testid="input-contact-message"
                placeholder="Your message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                rows={4}
                className="bg-white/5 border-white/10 text-white placeholder:text-gray-500 rounded-xl resize-none"
              />
            </div>
            <Button
              data-testid="button-contact-submit"
              type="submit"
              disabled={isSubmitting || !name || !email || !message}
              className="w-full bg-gradient-to-r from-[#6366F1] to-blue-600 hover:from-[#4338CA] hover:to-indigo-500 text-white py-5 font-semibold rounded-xl"
            >
              {isSubmitting ? (
                "Sending..."
              ) : (
                <>
                  Send Message
                  <Send className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </form>
        )}
      </motion.div>
    </section>
  );
}

function JourneyStep({ number, title, description, side }: { number: number; title: string; description: string; side: "left" | "right" }) {
  const isLeft = side === "left";
  return (
    <article className={`flex items-center gap-3 p-3 sm:p-4 bg-white/5 border border-white/10 rounded-xl ${isLeft ? "sm:text-right sm:flex-row-reverse" : ""}`}>
      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gradient-to-br from-[#6366F1] to-blue-600 flex items-center justify-center flex-shrink-0 text-white font-bold text-sm sm:text-base">
        {number}
      </div>
      <div className="flex-1">
        <h3 className="font-semibold text-white text-sm sm:text-base">{title}</h3>
        <p className="text-xs sm:text-sm text-gray-400">{description}</p>
      </div>
    </article>
  );
}
