import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Smartphone, Monitor, AlertCircle, CheckCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface MicPermissionModalProps {
  onPermissionGranted: () => void;
  onClose: () => void;
}

export default function MicPermissionModal({ onPermissionGranted, onClose }: MicPermissionModalProps) {
  const [permissionState, setPermissionState] = useState<"checking" | "prompt" | "granted" | "denied">("checking");
  const [activeTab, setActiveTab] = useState<"mobile" | "desktop">("mobile");

  useEffect(() => {
    checkMicrophonePermission();
  }, []);

  const checkMicrophonePermission = async () => {
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const result = await navigator.permissions.query({ name: "microphone" as PermissionName });
        if (result.state === "granted") {
          setPermissionState("granted");
          setTimeout(() => onPermissionGranted(), 500);
        } else if (result.state === "denied") {
          setPermissionState("denied");
        } else {
          setPermissionState("prompt");
        }
      } else {
        setPermissionState("prompt");
      }
    } catch {
      setPermissionState("prompt");
    }
  };

  const requestMicrophoneAccess = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      stream.getTracks().forEach(track => track.stop());
      setPermissionState("granted");
      setTimeout(() => onPermissionGranted(), 500);
    } catch {
      setPermissionState("denied");
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-[#151320] border border-white/10 rounded-3xl max-w-md w-full p-6 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-400 hover:text-white transition-colors"
            data-testid="button-close-mic-modal"
          >
            <X className="h-5 w-5" />
          </button>

          {permissionState === "checking" && (
            <div className="text-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-[#F04D98] border-t-transparent"
              />
              <p className="text-gray-300">Checking microphone access...</p>
            </div>
          )}

          {permissionState === "granted" && (
            <div className="text-center py-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-16 h-16 mx-auto mb-4 rounded-full bg-green-500/20 flex items-center justify-center"
              >
                <CheckCircle className="h-8 w-8 text-green-400" />
              </motion.div>
              <h3 className="text-xl font-display text-white mb-2">Microphone Ready!</h3>
              <p className="text-gray-400">Saphira can hear you now. Get ready to practice!</p>
            </div>
          )}

          {permissionState === "denied" && (
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-red-500/20 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-red-400" />
              </div>
              <h3 className="text-xl font-display text-white mb-2">Microphone Blocked</h3>
              <p className="text-gray-400 mb-6">Please enable microphone access in your browser settings to practice with Saphira.</p>
              
              <div className="flex gap-2 mb-4">
                <Button
                  variant={activeTab === "mobile" ? "default" : "outline"}
                  onClick={() => setActiveTab("mobile")}
                  className={`flex-1 ${activeTab === "mobile" ? "bg-[#F04D98]" : "border-white/20"}`}
                  style={{ borderRadius: '12px' }}
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Mobile
                </Button>
                <Button
                  variant={activeTab === "desktop" ? "default" : "outline"}
                  onClick={() => setActiveTab("desktop")}
                  className={`flex-1 ${activeTab === "desktop" ? "bg-[#F04D98]" : "border-white/20"}`}
                  style={{ borderRadius: '12px' }}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Desktop
                </Button>
              </div>
              
              {activeTab === "mobile" && (
                <div className="text-left bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-sm text-gray-300 mb-2"><strong className="text-white">iPhone:</strong> Settings → Safari → Camera & Microphone Access</p>
                  <p className="text-sm text-gray-300"><strong className="text-white">Android:</strong> Tap lock icon in address bar → Permissions → Microphone → Allow</p>
                </div>
              )}
              
              {activeTab === "desktop" && (
                <div className="text-left bg-white/5 rounded-xl p-4 border border-white/10">
                  <p className="text-sm text-gray-300 mb-2"><strong className="text-white">Chrome:</strong> Click lock icon → Site settings → Microphone → Allow</p>
                  <p className="text-sm text-gray-300"><strong className="text-white">Safari:</strong> Safari menu → Settings → Websites → Microphone</p>
                </div>
              )}
              
              <Button
                onClick={() => window.location.reload()}
                className="mt-4 bg-[#F04D98] hover:bg-[#d4427f]"
                data-testid="button-reload-page"
              >
                Reload Page
              </Button>
            </div>
          )}

          {permissionState === "prompt" && (
            <div className="text-center">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#F04D98] to-purple-600 flex items-center justify-center"
              >
                <Mic className="h-10 w-10 text-white" />
              </motion.div>
              <h3 className="text-xl font-display text-white mb-2">Enable Your Microphone</h3>
              <p className="text-gray-400 mb-6">
                Saphira needs to hear your voice to evaluate your charisma and give you a Rizz score. 
                Tap the button below to allow microphone access.
              </p>
              
              <div className="bg-white/5 rounded-xl p-4 border border-white/10 mb-6 text-left">
                <p className="text-sm text-gray-300 flex items-start gap-2">
                  <Mic className="h-4 w-4 text-[#F04D98] mt-0.5 flex-shrink-0" />
                  <span>Your voice is processed securely and never stored permanently.</span>
                </p>
              </div>
              
              <Button
                onClick={requestMicrophoneAccess}
                className="w-full bg-gradient-to-r from-[#F04D98] to-purple-600 hover:from-[#d4427f] hover:to-purple-700 py-6"
                style={{ borderRadius: '16px' }}
                data-testid="button-allow-microphone"
              >
                <Mic className="h-5 w-5 mr-2" />
                Allow Microphone Access
              </Button>
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
