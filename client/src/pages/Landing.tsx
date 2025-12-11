import { motion } from "framer-motion";
import { Sparkles, Mic, Trophy, Users, Zap, Crown } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B0714] via-[#151320] to-[#0B0714] text-white overflow-hidden">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#F04D98]/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-[120px]" />
      </div>

      <header className="relative z-10 px-6 py-4 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Sparkles className="h-8 w-8 text-[#F04D98]" />
          <span className="text-2xl font-bold bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">
            Sacred Rizz
          </span>
        </div>
        <a href="/api/login">
          <Button 
            data-testid="button-login"
            className="bg-[#F04D98] hover:bg-[#d4427f] text-white px-6"
          >
            Enter the Sanctuary
          </Button>
        </a>
      </header>

      <main className="relative z-10 px-6 pt-20 pb-32">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Awaken Your{" "}
              <span className="bg-gradient-to-r from-[#F04D98] to-purple-400 bg-clip-text text-transparent">
                Sacred Rizz
              </span>
            </h1>
            <p className="text-xl text-gray-400 mb-8 max-w-2xl mx-auto">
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
              <Button 
                data-testid="button-get-started"
                size="lg" 
                className="bg-[#F04D98] hover:bg-[#d4427f] text-white px-8 py-6 text-lg"
              >
                <Mic className="mr-2 h-5 w-5" />
                Start Your Journey
              </Button>
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="grid md:grid-cols-3 gap-6 mt-16"
          >
            <FeatureCard
              icon={<Mic className="h-8 w-8 text-[#F04D98]" />}
              title="Voice Training"
              description="Saphira analyzes your confidence, warmth, playfulness, courage and presence in real-time."
            />
            <FeatureCard
              icon={<Trophy className="h-8 w-8 text-yellow-400" />}
              title="Global Leaderboards"
              description="Compete daily and weekly. Climb the ranks. Prove you have the highest Sacred Rizz."
            />
            <FeatureCard
              icon={<Users className="h-8 w-8 text-purple-400" />}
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
            <FeatureCard
              icon={<Zap className="h-8 w-8 text-blue-400" />}
              title="Rizz Duels"
              description="Challenge any user. Compete head-to-head. Winner takes the AP. Build your reputation."
            />
            <FeatureCard
              icon={<Crown className="h-8 w-8 text-amber-400" />}
              title="Unlock AI Modes"
              description="Earn AP to unlock Saphira's special modes: Tease, Poet, Sage, and more."
            />
          </motion.div>
        </div>
      </main>

      <footer className="relative z-10 text-center text-gray-500 py-8">
        <p>&copy; 2024 Sacred Rizz. All rights reserved.</p>
      </footer>
    </div>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-6 text-left hover:bg-white/10 transition-colors">
      <div className="mb-4">{icon}</div>
      <h3 className="text-xl font-semibold mb-2">{title}</h3>
      <p className="text-gray-400">{description}</p>
    </div>
  );
}
