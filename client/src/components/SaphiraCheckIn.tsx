import { useState } from "react";
import { motion } from "framer-motion";
import { Mic, MicOff, Phone, PhoneOff, Sparkles, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useVapi, SaphiraIntent } from "@/hooks/useVapi";

interface SaphiraCheckInProps {
  intent: SaphiraIntent;
  title?: string;
  description?: string;
  onComplete?: () => void;
}

export default function SaphiraCheckIn({ 
  intent, 
  title = "Check in with Saphira",
  description = "Have a quick voice conversation with Saphira to get personalized guidance.",
  onComplete 
}: SaphiraCheckInProps) {
  const {
    status,
    transcript,
    saphiraResponse,
    volumeLevel,
    error,
    voiceEnabled,
    needsSetup,
    startCall,
    endCall,
    isMuted,
    toggleMute,
  } = useVapi(intent);

  const [hasCompleted, setHasCompleted] = useState(false);

  const handleEndCall = () => {
    endCall();
    setHasCompleted(true);
    onComplete?.();
  };

  const isActive = status === "connected" || status === "speaking" || status === "listening";

  if (needsSetup || !voiceEnabled) {
    return (
      <Card className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-purple-500/30 mb-6">
        <CardContent className="p-6 text-center">
          <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-3" />
          <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
          <p className="text-gray-400 text-sm">
            Voice features are not configured. Complete the modules below to prepare.
          </p>
        </CardContent>
      </Card>
    );
  }

  if (hasCompleted && status === "idle") {
    return (
      <Card className="bg-gradient-to-br from-green-900/30 to-emerald-900/30 border-green-500/30 mb-6">
        <CardContent className="p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-3">
            <Sparkles className="w-6 h-6 text-green-400" />
          </div>
          <h3 className="text-lg font-semibold text-white mb-2">Check-in Complete</h3>
          <p className="text-gray-400 text-sm mb-4">
            Great conversation! Now review the modules below for additional tips.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setHasCompleted(false)}
            className="border-green-500/50 text-green-400 hover:bg-green-500/10"
          >
            Talk Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-purple-900/30 to-indigo-900/30 border-purple-500/30 mb-6 overflow-hidden">
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative">
            <motion.div
              animate={isActive ? { scale: [1, 1.2, 1] } : {}}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-indigo-500 flex items-center justify-center"
            >
              <Sparkles className="w-6 h-6 text-white" />
            </motion.div>
            {isActive && (
              <motion.div
                animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                transition={{ duration: 1, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-purple-500"
              />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">{title}</h3>
            <p className="text-sm text-gray-400">
              {isActive ? (
                status === "speaking" ? "Saphira is speaking..." : 
                status === "listening" ? "Listening to you..." : 
                "Connected"
              ) : description}
            </p>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-3 mb-4">
            <p className="text-red-400 text-sm">{error}</p>
          </div>
        )}

        {isActive && (
          <div className="space-y-3 mb-4">
            <div className="flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-purple-400" />
              <div className="flex-1 h-2 bg-purple-900/50 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-500 to-indigo-500"
                  animate={{ width: `${Math.min(volumeLevel * 100, 100)}%` }}
                  transition={{ duration: 0.1 }}
                />
              </div>
            </div>

            {saphiraResponse && (
              <div className="bg-purple-900/30 rounded-lg p-3">
                <p className="text-sm text-purple-200 italic">"{saphiraResponse}"</p>
              </div>
            )}

            {transcript && (
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-sm text-gray-300">You: "{transcript}"</p>
              </div>
            )}
          </div>
        )}

        <div className="flex gap-3">
          {!isActive ? (
            <Button
              onClick={startCall}
              disabled={status === "connecting"}
              className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500"
              data-testid="button-start-saphira-call"
            >
              <Phone className="w-4 h-4 mr-2" />
              {status === "connecting" ? "Connecting..." : "Start Check-in"}
            </Button>
          ) : (
            <>
              <Button
                onClick={toggleMute}
                variant="outline"
                className={`border-purple-500/50 ${isMuted ? "bg-red-500/20 text-red-400" : "text-purple-400"}`}
                data-testid="button-toggle-mute"
              >
                {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </Button>
              <Button
                onClick={handleEndCall}
                className="flex-1 bg-red-600 hover:bg-red-500"
                data-testid="button-end-saphira-call"
              >
                <PhoneOff className="w-4 h-4 mr-2" />
                End Call
              </Button>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
