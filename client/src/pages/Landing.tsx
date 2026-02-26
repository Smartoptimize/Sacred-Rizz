import { motion } from "framer-motion";
import { Sparkles, Mic } from "lucide-react";
import { Button } from "@/components/ui/button";

import lipsImage from "@assets/generated_images/sensual_lips_in_candlelight.png";
import handsImage from "@assets/generated_images/elegant_hands_almost_touching.png";
import toastImage from "@assets/generated_images/champagne_toast_celebration_hands.png";
import swordsImage from "@assets/generated_images/crossed_swords_dramatic_lighting.png";
import crownImage from "@assets/generated_images/golden_crown_velvet_throne.png";

export default function Landing() {
  return (
    <div className="min-h-screen text-white overflow-hidden" style={{ background: 'linear-gradient(to bottom right, #0B0714, #151320, #0B0714)' }}>
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full" style={{ backgroundColor: 'rgba(240,77,152,0.2)', filter: 'blur(120px)' }} />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full" style={{ backgroundColor: 'rgba(240,77,152,0.15)', filter: 'blur(120px)' }} />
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
            <Sparkles className="h-8 w-8" style={{ color: '#F04D98' }} />
          </motion.div>
          <span className="text-2xl font-display font-bold" style={{ background: 'linear-gradient(to right, #F04D98, #fb7bb8, #C6714E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
            Sacred Rizz
          </span>
        </motion.div>
        <a href="/api/login">
          <Button 
            data-testid="button-login"
            variant="ghost"
            className="text-white px-6 btn-seductive"
            style={{ borderRadius: '20px', background: 'linear-gradient(to right, #F04D98, #d4427f)', boxShadow: '0 2px 15px rgba(240, 77, 152, 0.3)' }}
          >
            Enter the Sanctuary
          </Button>
        </a>
      </header>

      <main className="relative z-10 px-6 pt-20 pb-32">
        <div className="max-w-5xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-display font-bold mb-6 text-shadow-glow">
              Awaken Your{" "}
              <span style={{ background: 'linear-gradient(to right, #F04D98, #fb7bb8, #C6714E)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>
                Sacred Rizz
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto italic-whisper">
              Train your voice with Saphira, our AI muse. Compete on global leaderboards.
              Join clubs. Challenge friends. Become legendary.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <a href="/api/login">
              <motion.div
                whileHover={{ scale: 1.05, boxShadow: "0 0 50px rgba(240, 77, 152, 0.5)" }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  data-testid="button-get-started"
                  variant="ghost"
                  size="lg" 
                  className="text-white px-10 py-7 text-lg btn-seductive"
                  style={{ borderRadius: '28px', background: 'linear-gradient(to right, #F04D98, #e0449a, #9333ea)', boxShadow: '0 4px 25px rgba(240, 77, 152, 0.4)' }}
                >
                  <Mic className="mr-2 h-6 w-6" />
                  Start Your Journey
                </Button>
              </motion.div>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid md:grid-cols-3 gap-6 mt-16"
          >
            <LandingFeatureCard
              image={lipsImage}
              title="Voice Training"
              description="Saphira analyzes your confidence, warmth, playfulness, courage and presence in real-time."
            />
            <LandingFeatureCard
              image={crownImage}
              title="Global Leaderboards"
              description="Compete daily and weekly. Climb the ranks. Prove you have the highest Sacred Rizz."
            />
            <LandingFeatureCard
              image={toastImage}
              title="Community & Clubs"
              description="Follow legends. Join clubs. Challenge friends to Rizz Duels. React to scores."
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="grid md:grid-cols-2 gap-6 mt-6"
          >
            <LandingFeatureCard
              image={swordsImage}
              title="Rizz Duels"
              description="Challenge any user. Compete head-to-head. Winner takes the AP. Build your reputation."
            />
            <LandingFeatureCard
              image={handsImage}
              title="Unlock AI Modes"
              description="Earn AP to unlock Saphira's special modes: Tease, Poet, Sage, and more."
            />
          </motion.div>
        </div>
      </main>

      <footer className="relative z-10 text-center text-gray-500 py-8">
        <p className="italic-whisper">&copy; 2024 Sacred Rizz. All rights reserved.</p>
      </footer>
    </div>
  );
}

function LandingFeatureCard({ image, title, description }: { image: string; title: string; description: string }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.03, boxShadow: "0 0 50px rgba(240, 77, 152, 0.2)" }}
      className="relative overflow-hidden h-64"
      style={{ borderRadius: '28px' }}
    >
      <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 hover:scale-110" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B0714] via-[#0B0714]/60 to-transparent" />
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle at 50% 100%, rgba(240, 77, 152, 0.15) 0%, transparent 60%)' }}
        animate={{ opacity: [0.5, 0.8, 0.5] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      <div className="absolute bottom-0 left-0 right-0 p-6 z-10">
        <h3 className="text-xl font-display font-semibold mb-2 text-white text-shadow-glow">{title}</h3>
        <p className="text-sm text-white/70 italic-whisper leading-relaxed">{description}</p>
      </div>
    </motion.div>
  );
}
