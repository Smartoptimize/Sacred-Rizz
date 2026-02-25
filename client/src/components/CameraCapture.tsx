import { useState, useRef, useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Camera, X, RotateCcw, Check, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CameraCaptureProps {
  onCapture: (imageBlob: Blob) => Promise<void>;
  isUploading?: boolean;
  trigger?: React.ReactNode;
}

export function CameraCapture({ onCapture, isUploading = false, trigger }: CameraCaptureProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const startCamera = useCallback(async () => {
    try {
      setError(null);
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 720 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setError("Unable to access camera. Please allow camera permissions and try again.");
    }
  }, [facingMode, stream]);

  const stopCamera = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const size = Math.min(video.videoWidth, video.videoHeight);
    
    canvas.width = 512;
    canvas.height = 512;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const sx = (video.videoWidth - size) / 2;
    const sy = (video.videoHeight - size) / 2;

    if (facingMode === "user") {
      ctx.translate(512, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, size, size, 0, 0, 512, 512);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.9);
    setCapturedImage(dataUrl);
    stopCamera();
  }, [facingMode, stopCamera]);

  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    startCamera();
  }, [startCamera]);

  const confirmPhoto = useCallback(async () => {
    if (!capturedImage) return;

    const response = await fetch(capturedImage);
    const blob = await response.blob();
    await onCapture(blob);
    
    setCapturedImage(null);
    setIsOpen(false);
  }, [capturedImage, onCapture]);

  const switchCamera = useCallback(() => {
    setFacingMode(prev => prev === "user" ? "environment" : "user");
  }, []);

  useEffect(() => {
    if (facingMode && stream) {
      startCamera();
    }
  }, [facingMode]);

  useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera();
    }
    return () => {
      if (!isOpen) {
        stopCamera();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const handleClose = () => {
    stopCamera();
    setCapturedImage(null);
    setError(null);
    setIsOpen(false);
  };

  return (
    <>
      {trigger ? (
        <div onClick={() => setIsOpen(true)} data-testid="button-open-camera">
          {trigger}
        </div>
      ) : (
        <Button
          onClick={() => setIsOpen(true)}
          className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
          data-testid="button-open-camera"
        >
          <Camera className="w-4 h-4 mr-2" />
          Take Photo
        </Button>
      )}

      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md bg-[#1a1a2e] border-white/10">
          <DialogHeader>
            <DialogTitle className="text-white flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#8B0000]" />
              Take Your Photo
            </DialogTitle>
          </DialogHeader>

          <div className="relative aspect-square w-full max-w-sm mx-auto rounded-xl overflow-hidden bg-black">
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center p-4 text-center">
                <div>
                  <Camera className="w-12 h-12 text-[#A97142]/60 mx-auto mb-4" />
                  <p className="text-[#A97142]/80 text-sm">{error}</p>
                  <Button
                    onClick={startCamera}
                    className="mt-4"
                    variant="outline"
                    data-testid="button-retry-camera"
                  >
                    Try Again
                  </Button>
                </div>
              </div>
            ) : capturedImage ? (
              <motion.img
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                src={capturedImage}
                alt="Captured"
                className="w-full h-full object-cover"
              />
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
                />
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-4 border-2 border-white/30 rounded-full" />
                </div>
              </>
            )}

            <canvas ref={canvasRef} className="hidden" />
          </div>

          <div className="flex justify-center gap-3 mt-4">
            {capturedImage ? (
              <>
                <Button
                  onClick={retakePhoto}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-[#120808]/10"
                  disabled={isUploading}
                  data-testid="button-retake-photo"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Retake
                </Button>
                <Button
                  onClick={confirmPhoto}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C]"
                  disabled={isUploading}
                  data-testid="button-confirm-photo"
                >
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Check className="w-4 h-4 mr-2" />
                  )}
                  {isUploading ? "Uploading..." : "Use Photo"}
                </Button>
              </>
            ) : (
              <>
                <Button
                  onClick={switchCamera}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-[#120808]/10"
                  data-testid="button-switch-camera"
                >
                  <RotateCcw className="w-4 h-4" />
                </Button>
                <Button
                  onClick={capturePhoto}
                  className="bg-gradient-to-r from-[#8B0000] to-[#DC143C] px-8"
                  disabled={!stream}
                  data-testid="button-capture-photo"
                >
                  <Camera className="w-5 h-5" />
                </Button>
                <Button
                  onClick={handleClose}
                  variant="outline"
                  className="border-white/20 text-white hover:bg-[#120808]/10"
                  data-testid="button-close-camera"
                >
                  <X className="w-4 h-4" />
                </Button>
              </>
            )}
          </div>

          <p className="text-xs text-[#A97142]/60 text-center mt-2">
            Camera-only photos help keep our community authentic
          </p>
        </DialogContent>
      </Dialog>
    </>
  );
}
