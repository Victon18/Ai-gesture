"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";
import { initializeMediaPipe, detectGesture } from "@/lib/mediapipe";
import { motion, AnimatePresence } from "framer-motion";

export interface CameraState {
  isReady: boolean;
  error: string | null;
  isLoading: boolean;
  isEnabled: boolean;
}

interface CameraComponentProps {
  onGestureDetected: (gesture: string, confidence: number) => void;
}

const gestureEmoji: Record<string, string> = {
  fist:       "✊",
  open_palm:  "✋",
  thumb_up:   "👍",
  thumb_down: "👎",
  peace:      "✌️",
  pointing:   "☝️",
  rock:       "🤘",
  okay:       "👌",
  unknown:    "🖐️",
};

function formatGestureName(gesture: string): string {
  return gesture
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

export const CameraComponent: React.FC<CameraComponentProps> = ({
  onGestureDetected,
}) => {
  const videoRef    = useRef<HTMLVideoElement>(null);
  const canvasRef   = useRef<HTMLCanvasElement>(null);
  const rafRef      = useRef<number>();
  const streamRef   = useRef<MediaStream | null>(null);
  const enabledRef  = useRef(true);          // mirrors state.isEnabled for RAF closure
  const lastGestureRef = useRef<{ gesture: string; time: number } | null>(null);

  const [cameraEnabled, setCameraEnabled] = useState(true);
  const [isReady,   setIsReady]   = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [camError,  setCamError]  = useState<string | null>(null);

  const [detectedGesture, setDetectedGesture] = useState<string | null>(null);
  const [confidence,      setConfidence]      = useState(0);

  const DEBOUNCE_MS = 1200; // ms between same-gesture triggers

  // -------------------------------------------------------------------------
  // Start / stop camera
  // -------------------------------------------------------------------------
  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setCamError(null);
    setIsReady(false);

    try {
      // Init MediaPipe first (cached after first call)
      await initializeMediaPipe();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width:      { ideal: 640 },  // 640 is plenty for gesture – faster than 1280
          height:     { ideal: 480 },
          frameRate:  { ideal: 30, max: 30 },
          facingMode: "user",
        },
        audio: false,
      });

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          if (!videoRef.current) return;
          videoRef.current.play().then(() => {
            if (canvasRef.current && videoRef.current) {
              canvasRef.current.width  = videoRef.current.videoWidth;
              canvasRef.current.height = videoRef.current.videoHeight;
            }
            setIsReady(true);
            setIsLoading(false);
          });
        };
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to start camera";
      setCamError(msg);
      setIsLoading(false);
      console.error("Camera start error:", err);
    }
  }, []);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = undefined;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsReady(false);
    setIsLoading(false);
    setDetectedGesture(null);
    setConfidence(0);
  }, []);

  // React to cameraEnabled toggle
  useEffect(() => {
    enabledRef.current = cameraEnabled;
    if (cameraEnabled) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      // Cleanup on unmount
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
    };
  }, [cameraEnabled, startCamera, stopCamera]);

  // -------------------------------------------------------------------------
  // Detection loop — runs at video frame rate via rAF
  // -------------------------------------------------------------------------
  useEffect(() => {
    if (!isReady || !cameraEnabled) return;

    let lastDetect = 0;
    const DETECT_INTERVAL = 80; // run classifier ~12×/s – enough for gestures

    const loop = async () => {
      if (!enabledRef.current) return;

      const now = performance.now();
      if (now - lastDetect >= DETECT_INTERVAL) {
        lastDetect = now;

        const result = await detectGesture(
          videoRef.current!,
          canvasRef.current!,
          true
        );

        if (result.gesture && result.confidence >= 0.75) {
          setDetectedGesture(result.gesture);
          setConfidence(result.confidence);

          const ts = Date.now();
          const shouldFire =
            !lastGestureRef.current ||
            ts - lastGestureRef.current.time > DEBOUNCE_MS ||
            lastGestureRef.current.gesture !== result.gesture;

          if (shouldFire) {
            onGestureDetected(result.gesture, result.confidence);
            lastGestureRef.current = { gesture: result.gesture, time: ts };
          }

          // Clear the displayed badge after 800ms
          setTimeout(() => {
            setDetectedGesture(null);
            setConfidence(0);
          }, 800);
        }
      }

      rafRef.current = requestAnimationFrame(loop);
    };

    rafRef.current = requestAnimationFrame(loop);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isReady, cameraEnabled, onGestureDetected]);

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------
  return (
    <div className="flex flex-col gap-3 h-full">
      {/* Video Container */}
      <div className="relative flex-1 bg-black rounded-xl overflow-hidden shadow-2xl border border-dark-700/60">

        {/* Loading overlay */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-dark-900/95 z-10 gap-3"
            >
              <div className="relative">
                <div className="w-14 h-14 rounded-full border-2 border-dark-600 border-t-accent-500 animate-spin" />
                <span className="absolute inset-0 flex items-center justify-center text-xl">📷</span>
              </div>
              <p className="text-gray-400 text-sm">Starting camera…</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Error overlay */}
        <AnimatePresence>
          {camError && cameraEnabled && !isLoading && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-red-950/70 z-10 gap-2 p-4"
            >
              <span className="text-3xl">⚠️</span>
              <p className="text-red-300 font-semibold">Camera Error</p>
              <p className="text-red-400 text-xs text-center">{camError}</p>
              <button
                onClick={startCamera}
                className="mt-2 px-4 py-1.5 rounded-lg bg-red-500/20 border border-red-500/40 text-red-300 text-sm hover:bg-red-500/30 transition-colors"
              >
                Retry
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Camera OFF overlay */}
        <AnimatePresence>
          {!cameraEnabled && (
            <motion.div
              key="off"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-dark-900/95 z-10 gap-3"
            >
              <div className="w-16 h-16 rounded-full bg-dark-700 flex items-center justify-center border border-dark-600">
                <span className="text-3xl grayscale">📷</span>
              </div>
              <p className="text-gray-300 font-medium">Camera is OFF</p>
              <p className="text-gray-500 text-xs">Click the button below to enable</p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mirrored video */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          style={{ transform: "scaleX(-1)" }}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            cameraEnabled && isReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Landmark canvas (also mirrored to match video) */}
        <canvas
          ref={canvasRef}
          className={`absolute inset-0 w-full h-full pointer-events-none transition-opacity duration-300 ${
            cameraEnabled && isReady ? "opacity-100" : "opacity-0"
          }`}
        />

        {/* Gesture badge */}
        <AnimatePresence>
          {detectedGesture && cameraEnabled && (
            <motion.div
              key={detectedGesture}
              initial={{ opacity: 0, y: 10, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.85 }}
              className="absolute bottom-4 left-4 z-20"
            >
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-dark-900/80 backdrop-blur border border-accent-500/40 shadow-lg shadow-accent-500/20">
                <span className="text-xl">
                  {gestureEmoji[detectedGesture] ?? "🖐️"}
                </span>
                <div className="flex flex-col">
                  <span className="text-white font-semibold text-sm leading-none">
                    {formatGestureName(detectedGesture)}
                  </span>
                  <span className="text-accent-400 text-xs mt-0.5">
                    {(confidence * 100).toFixed(0)}% confidence
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Live indicator (top-left) */}
        {cameraEnabled && isReady && (
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/50 backdrop-blur border border-white/10">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
            <span className="text-white text-xs font-medium tracking-wide">LIVE</span>
          </div>
        )}
      </div>

      {/* Camera Toggle Button — large, prominent */}
      <motion.button
        onClick={() => setCameraEnabled((v) => !v)}
        disabled={isLoading}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.97 }}
        className={`w-full flex items-center justify-center gap-2.5 py-3 rounded-xl font-semibold text-sm transition-all duration-200 border ${
          cameraEnabled
            ? "bg-red-500/15 border-red-500/40 text-red-300 hover:bg-red-500/25 hover:border-red-400"
            : "bg-accent-500/15 border-accent-500/40 text-accent-300 hover:bg-accent-500/25 hover:border-accent-400"
        } disabled:opacity-40 disabled:cursor-not-allowed`}
        id="camera-toggle-btn"
        aria-label={cameraEnabled ? "Turn camera off" : "Turn camera on"}
      >
        <span className="text-lg">{cameraEnabled ? "⏹" : "▶"}</span>
        <span>{cameraEnabled ? "Stop Camera" : "Start Camera"}</span>
        {isLoading && (
          <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />
        )}
      </motion.button>
    </div>
  );
};
