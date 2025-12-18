import { useEffect } from "react";
import { motion } from "framer-motion";
import { Sparkles, Mic, Brain, Trophy, Unlock, Star, Moon, Target, Users, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";
import roseImage from "@assets/generated_images/velvet_rose_petal_droplets.png";

export default function Landing() {
  useEffect(() => {
    document.title = "Sacred Rizz - Confidence Training in the Dark";
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F04D98]/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/10 rounded-full blur-[120px]" />
      </div>

      <header className="relative z-10 px-6 py-4 flex justify-between items-center">
        <motion.div 
          className="flex items-center gap-2"
          whileHover={{ scale: 1.05 }}
        >
          <motion.div
            animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.1, 1] }}
            transition={{ duration: 3, repeat: Infinity }}
          >
            <Sparkles className="h-8 w-8 text-[#F04D98]" />
          </motion.div>
          <span className="text-2xl font-display font-bold bg-gradient-to-r from-[#F04D98] via-rose-400 to-amber-400 bg-clip-text text-transparent">
            Sacred Rizz
          </span>
        </motion.div>
        <a href="/api/login">
          <Button 
            data-testid="button-login"
            className="bg-[#F04D98] hover:bg-[#d4427f] text-white px-6"
            style={{ borderRadius: '20px' }}
          >
            Enter
          </Button>
        </a>
      </header>

      <main className="relative z-10 px-6 pt-16 pb-24">
        <div className="max-w-4xl mx-auto">
          
          {/* HERO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-20"
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold mb-6 leading-tight">
              Confidence Is Trained{" "}
              <span className="bg-gradient-to-r from-[#F04D98] via-rose-400 to-amber-400 bg-clip-text text-transparent">
                in the Dark.
              </span>
            </h1>
            <p className="text-lg md:text-xl text-gray-400 mb-4 max-w-2xl mx-auto leading-relaxed">
              Sacred Rizz is a private confidence training space where your voice, presence, and courage are sharpened through practice—not performance.
            </p>
            <p className="text-gray-500 mb-10">
              No swiping. No scripts. No pretending.
            </p>

            <a href="/api/login">
              <motion.div
                whileHover={{ scale: 1.05, boxShadow: "0 0 50px rgba(240, 77, 152, 0.4)" }}
                whileTap={{ scale: 0.98 }}
                className="inline-block"
              >
                <Button 
                  data-testid="button-get-started"
                  size="lg" 
                  className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-500 text-white px-12 py-7 text-lg font-semibold"
                  style={{ borderRadius: '28px' }}
                >
                  Enter Sacred Rizz
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </motion.div>
            </a>
          </motion.div>

          {/* ATMOSPHERE */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative overflow-hidden rounded-3xl mb-20"
          >
            <img src={roseImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 to-[#0B0714]/80" />
            <div className="relative z-10 p-10 md:p-16 text-center">
              <h2 className="text-2xl md:text-3xl font-display font-semibold mb-6 text-white">
                The Night Awaits
              </h2>
              <div className="text-gray-400 space-y-4 max-w-xl mx-auto">
                <p>This is not a public dating app.<br />This is a personal ritual.</p>
                <p>Here, confidence isn't judged.<br />It's practiced.</p>
                <p className="text-gray-300">You speak. You listen. You build presence one session at a time.</p>
              </div>
            </div>
          </motion.div>

          {/* WHAT THIS IS */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mb-20"
          >
            <h2 className="text-2xl md:text-3xl font-display font-semibold mb-4 text-center">
              What Sacred Rizz Actually Does
            </h2>
            <p className="text-gray-400 text-center mb-10 max-w-2xl mx-auto">
              Sacred Rizz helps you build calm, grounded confidence by training the moments where confidence usually collapses.
            </p>

            <div className="grid md:grid-cols-2 gap-4">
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

            <p className="text-center text-gray-500 mt-8 italic">
              This is confidence as a skill, not a vibe.
            </p>
          </motion.div>

          {/* WHY THIS WORKS */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="mb-20 text-center"
          >
            <h2 className="text-2xl md:text-3xl font-display font-semibold mb-6">
              Why This Works When Advice Doesn't
            </h2>
            <p className="text-gray-400 mb-6">
              Most people consume tips.<br />Very few people practice pressure.
            </p>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-8 max-w-xl mx-auto">
              <p className="text-lg text-white/90 italic">
                "Confidence comes from exposure + reflection, not information."
              </p>
            </div>
            <p className="text-gray-500 mt-6">
              You don't perform here. You train here.
            </p>
          </motion.div>

          {/* EXPERIENCE FLOW */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            className="relative overflow-hidden rounded-3xl mb-20"
          >
            <img src={crownImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0714]/95 to-[#0B0714]/80" />
            <div className="relative z-10 p-10 md:p-16">
              <h2 className="text-2xl md:text-3xl font-display font-semibold mb-8 text-center">
                Inside Sacred Rizz
              </h2>
              <div className="grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">
                <MetricItem label="XP & Levels" description="Reflect courage and consistency" />
                <MetricItem label="Streaks" description="Reward showing up, not winning" />
                <MetricItem label="Sessions Completed" description="Track real practice" />
                <MetricItem label="Scores" description="Show presence over time" />
              </div>
              <div className="text-center mt-8">
                <p className="text-gray-500">No fake metrics. No empty gamification.</p>
                <p className="text-gray-400 mt-2">Everything points back to one thing: <span className="text-white">Did you show up?</span></p>
              </div>
            </div>
          </motion.div>

          {/* MYSTICAL LAYER */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mb-20 text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-4">
              <Moon className="w-5 h-5 text-purple-400" />
              <h2 className="text-xl font-display font-semibold">Meaning Without Distraction</h2>
            </div>
            <p className="text-gray-400 max-w-xl mx-auto">
              Cosmic insights, reflections, and oracle tools are here to add perspective, encourage reflection, and set intention. They don't replace practice. They frame it.
            </p>
          </motion.div>

          {/* WHO THIS IS FOR */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mb-20"
          >
            <h2 className="text-2xl md:text-3xl font-display font-semibold mb-8 text-center">
              This Space Is For You If:
            </h2>
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              <div>
                <h3 className="text-green-400 font-semibold mb-4 flex items-center gap-2">
                  <Target className="w-4 h-4" /> This Is For:
                </h3>
                <ul className="space-y-2 text-gray-400">
                  <li>You freeze or overthink when it matters</li>
                  <li>Dating apps leave you drained, not better</li>
                  <li>You want real confidence—not tricks</li>
                  <li>You're willing to practice instead of hide</li>
                </ul>
              </div>
              <div>
                <h3 className="text-red-400 font-semibold mb-4 flex items-center gap-2">
                  <Users className="w-4 h-4" /> This Is Not For:
                </h3>
                <ul className="space-y-2 text-gray-500">
                  <li>Performance seekers</li>
                  <li>Pickup tactics</li>
                  <li>Validation chasing</li>
                  <li>Shortcut hunting</li>
                </ul>
              </div>
            </div>
            <p className="text-center text-gray-400 mt-8">
              Sacred Rizz is for people who are ready to become <span className="text-white">steadier, not louder.</span>
            </p>
          </motion.div>

          {/* BELIEF STATEMENT */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="mb-20 text-center"
          >
            <h2 className="text-xl font-display font-semibold mb-4 text-gray-500">Our Belief</h2>
            <p className="text-2xl md:text-3xl text-white max-w-2xl mx-auto leading-relaxed">
              Confidence isn't something you "have."<br />
              It's something you build.
            </p>
            <p className="text-gray-500 mt-4">Quietly. Consistently. Honestly.</p>
          </motion.div>

          {/* FINAL CTA */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.9 }}
            className="relative overflow-hidden rounded-3xl"
          >
            <img src={lipsImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714] via-[#0B0714]/80 to-transparent" />
            <div className="relative z-10 p-12 md:p-20 text-center">
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">
                Step Inside
              </h2>
              <p className="text-gray-400 mb-8">
                The work happens in private.<br />The results show up in real life.
              </p>
              <a href="/api/login">
                <motion.div
                  whileHover={{ scale: 1.05, boxShadow: "0 0 60px rgba(240, 77, 152, 0.5)" }}
                  whileTap={{ scale: 0.98 }}
                  className="inline-block"
                >
                  <Button 
                    data-testid="button-enter-final"
                    size="lg" 
                    className="bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-500 text-white px-14 py-8 text-xl font-semibold"
                    style={{ borderRadius: '32px' }}
                  >
                    Enter Sacred Rizz
                  </Button>
                </motion.div>
              </a>
            </div>
          </motion.div>

        </div>
      </main>

      <footer className="relative z-10 text-center text-gray-600 py-8 border-t border-white/5">
        <p className="text-sm">
          Sacred Rizz is a confidence training system.<br />
          No swiping. No gimmicks. Just presence.
        </p>
        <p className="text-xs text-gray-700 mt-2">&copy; 2024 Sacred Rizz. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureItem({ icon: Icon, title, description }: { icon: any; title: string; description: string }) {
  return (
    <div className="flex items-start gap-4 p-4 bg-white/5 border border-white/10 rounded-xl">
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#F04D98]/20 to-purple-600/20 flex items-center justify-center flex-shrink-0">
        <Icon className="w-5 h-5 text-[#F04D98]" />
      </div>
      <div>
        <h3 className="font-semibold text-white mb-1">{title}</h3>
        <p className="text-sm text-gray-400">{description}</p>
      </div>
    </div>
  );
}

function MetricItem({ label, description }: { label: string; description: string }) {
  return (
    <div className="text-center p-4 bg-white/5 rounded-xl">
      <div className="text-lg font-semibold text-white mb-1">{label}</div>
      <div className="text-sm text-gray-400">{description}</div>
    </div>
  );
}
