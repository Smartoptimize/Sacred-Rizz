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
          className="bg-[#120808] border border-white/10 rounded-3xl max-w-md w-full p-6 relative"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            className="absolute top-4 right-4 text-[#A97142]/80 hover:text-white transition-colors z-10"
            data-testid="button-close-mic-modal"
          >
            <X className="h-5 w-5" />
          </button>

          {permissionState === "checking" && (
            <div className="text-center py-8">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                className="w-16 h-16 mx-auto mb-4 rounded-full border-2 border-[#8B0000] border-t-transparent"
              />
              <p className="text-[#A97142]">Checking microphone access...</p>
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
              <p className="text-[#A97142]/80">Saphira can hear you now. Get ready to practice!</p>
            </div>
          )}

          {permissionState === "denied" && (
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-[#8B0000]/20 flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-[#DC143C]" />
              </div>
              <h3 className="text-xl font-display text-white mb-2">Microphone Blocked</h3>
              <p className="text-[#A97142]/80 mb-6">Please enable microphone access in your browser settings to practice with Saphira.</p>
              
              <div className="flex gap-2 mb-4">
                <Button
                  variant={activeTab === "mobile" ? "default" : "outline"}
                  onClick={() => setActiveTab("mobile")}
                  className={`flex-1 ${activeTab === "mobile" ? "bg-[#8B0000]" : "border-white/20"}`}
                  style={{ borderRadius: '12px' }}
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Mobile
                </Button>
                <Button
                  variant={activeTab === "desktop" ? "default" : "outline"}
                  onClick={() => setActiveTab("desktop")}
                  className={`flex-1 ${activeTab === "desktop" ? "bg-[#8B0000]" : "border-white/20"}`}
                  style={{ borderRadius: '12px' }}
                >
                  <Monitor className="h-4 w-4 mr-2" />
                  Desktop
                </Button>
              </div>
              
              {activeTab === "mobile" && (
                <div className="text-left bg-[#120808]/5 rounded-xl p-4 border border-white/10">
                  <p className="text-sm text-[#A97142] mb-2"><strong className="text-white">iPhone:</strong> Settings → Safari → Camera & Microphone Access</p>
                  <p className="text-sm text-[#A97142]"><strong className="text-white">Android:</strong> Tap lock icon in address bar → Permissions → Microphone → Allow</p>
                </div>
              )}
              
              {activeTab === "desktop" && (
                <div className="text-left bg-[#120808]/5 rounded-xl p-4 border border-white/10">
                  <p className="text-sm text-[#A97142] mb-2"><strong className="text-white">Chrome:</strong> Click lock icon → Site settings → Microphone → Allow</p>
                  <p className="text-sm text-[#A97142]"><strong className="text-white">Safari:</strong> Safari menu → Settings → Websites → Microphone</p>
                </div>
              )}
              
              <Button
                onClick={() => window.location.reload()}
                className="mt-4 bg-[#8B0000] hover:bg-[#4A0404]"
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
                className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-br from-[#8B0000] to-[#DC143C] flex items-center justify-center"
              >
                <Mic className="h-10 w-10 text-white" />
              </motion.div>
              <h3 className="text-xl font-display text-white mb-2">Enable Your Microphone</h3>
              <p className="text-[#A97142]/80 mb-6">
                Saphira needs to hear your voice to evaluate your charisma and give you a Rizz score. 
                Tap the button below to allow microphone access.
              </p>
              
              <Button
                onClick={requestMicrophoneAccess}
                className="w-full bg-gradient-to-r from-[#8B0000] to-[#DC143C] hover:from-[#4A0404] hover:to-[#4A0404] py-6"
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
