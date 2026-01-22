import { useState, useEffect, useCallback, useRef } from "react";
import Vapi from "@vapi-ai/web";

export type VapiStatus = "idle" | "connecting" | "connected" | "speaking" | "listening" | "error";

interface VapiMessage {
  type: string;
  role?: string;
  transcript?: string;
  transcriptType?: string;
}

interface Transcript {
  role: "user" | "assistant";
  text: string;
  timestamp: number;
}

interface UseVapiResult {
  status: VapiStatus;
  transcript: string;
  saphiraResponse: string;
  volumeLevel: number;
  error: string | null;
  voiceEnabled: boolean;
  needsSetup: boolean;
  startCall: () => Promise<void>;
  endCall: () => void;
  isMuted: boolean;
  toggleMute: () => void;
  transcripts: Transcript[];
  sessionStartTime: number | null;
  callId: string | null;
}

export type SaphiraIntent =
  | "onboarding"
  | "personality"
  | "speed-date-practice"
  | "speed-date-prep"
  | "speed-date-debrief"
  | "watch-party-prep"
  | "group-event-prep"
  | "real-date-prep"
  | "real-date-debrief"
  | "auto";

export function useVapi(intent: SaphiraIntent = "speed-date-practice"): UseVapiResult {
  const [status, setStatus] = useState<VapiStatus>("idle");
  const [transcript, setTranscript] = useState("");
  const [saphiraResponse, setSaphiraResponse] = useState("");
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [transcripts, setTranscripts] = useState<Transcript[]>([]);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [callId, setCallId] = useState<string | null>(null);
  const vapiRef = useRef<Vapi | null>(null);
  const configRef = useRef<any>(null);

  useEffect(() => {
    fetch(`/api/vapi/token?intent=${intent}`)
      .then(res => res.json())
      .then(data => {
        setVoiceEnabled(data.voiceEnabled === true);
        setNeedsSetup(data.needsSetup === true);
        configRef.current = data;
      })
      .catch(() => {
        setVoiceEnabled(false);
        setNeedsSetup(true);
      });
  }, [intent]);

  useEffect(() => {
    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
      }
    };
  }, []);

  const startCall = useCallback(async () => {
    if (!voiceEnabled || !configRef.current?.publicKey) {
      setError("Voice features not configured. Please add VAPI_PUBLIC_KEY.");
      setStatus("error");
      return;
    }

    console.log("[Vapi] Starting call with config:", {
      publicKey: configRef.current.publicKey.substring(0, 8) + "...",
      assistantId: configRef.current.assistantConfig?.assistantId || "inline config"
    });

    setStatus("connecting");
    setError(null);
    setTranscript("");
    setSaphiraResponse("");
    setTranscripts([]);
    setSessionStartTime(Date.now());
    setCallId(null);

    try {
      const vapi = new Vapi(configRef.current.publicKey);
      vapiRef.current = vapi;

      vapi.on("call-start", () => {
        console.log("[Vapi] Call started");
        setStatus("connected");
        const id = (vapi as any).call?.id;
        if (id) setCallId(id);
      });

      vapi.on("call-end", () => {
        console.log("[Vapi] Call ended");
        setStatus("idle");
      });

      vapi.on("speech-start", () => {
        setStatus("speaking");
      });

      vapi.on("speech-end", () => {
        setStatus("listening");
      });

      vapi.on("volume-level", (level: number) => {
        setVolumeLevel(level);
      });

      vapi.on("message", (message: VapiMessage) => {
        if (message.type === "transcript") {
          const newTranscript: Transcript = {
            role: message.role === "user" ? "user" : "assistant",
            text: message.transcript || "",
            timestamp: Date.now(),
          };
          
          if (message.transcriptType === "final") {
            setTranscripts(prev => [...prev, newTranscript]);
          }
          
          if (message.role === "user") {
            setTranscript(message.transcript || "");
          } else if (message.role === "assistant") {
            setSaphiraResponse(message.transcript || "");
          }
        }
      });

      vapi.on("error", (err: Error) => {
        console.error("[Vapi] Error:", err);
        setError(err.message || "Voice connection error");
        setStatus("error");
      });

      const config = configRef.current.assistantConfig;
      if (config.assistantId) {
        await vapi.start(config.assistantId);
      } else {
        await vapi.start(config);
      }

      setStatus("connected");
    } catch (err: any) {
      console.error("[Vapi] Start error:", err);
      setError(err.message || "Failed to start voice call");
      setStatus("error");
    }
  }, [voiceEnabled]);

  const endCall = useCallback(() => {
    if (vapiRef.current) {
      vapiRef.current.stop();
      vapiRef.current = null;
    }
    setStatus("idle");
  }, []);

  const toggleMute = useCallback(() => {
    if (vapiRef.current) {
      const newMuted = !isMuted;
      vapiRef.current.setMuted(newMuted);
      setIsMuted(newMuted);
    }
  }, [isMuted]);

  return {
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
    transcripts,
    sessionStartTime,
    callId,
  };
}
