"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { ControlRequest, deviceAPI } from "@/lib/api";

interface GestureMapperProps {
  onGestureDetected: (gesture: string, confidence: number) => void;
}

interface GestureAction {
  gesture: string;
  emoji: string;
  description: string;
  target: string;       // human-readable target label
  action: ControlRequest;
}

// ───────────────────────────────────────────────────────────────────────────
// Gesture → device mapping
// Each gesture triggers a unique device toggle / action
// ───────────────────────────────────────────────────────────────────────────
const gestureActionMap: GestureAction[] = [
  {
    gesture: "fist",
    emoji: "✊",
    description: "Toggle Light",
    target: "light",
    action: { device: "light", action: "toggle" },
  },
  {
    gesture: "pointing",
    emoji: "☝️",
    description: "Toggle TV",
    target: "tv",
    action: { device: "tv", action: "toggle" },
  },
  {
    gesture: "rock",
    emoji: "🤘",
    description: "Toggle Speaker",
    target: "speaker",
    action: { device: "speaker", action: "toggle" },
  },
  {
    gesture: "okay",
    emoji: "👌",
    description: "Toggle AC",
    target: "ac",
    action: { device: "ac", action: "toggle" },
  },
  {
    gesture: "peace",
    emoji: "✌️",
    description: "Toggle Fan",
    target: "fan",
    action: { device: "fan", action: "toggle" },
  },
  {
    gesture: "thumb_up",
    emoji: "👍",
    description: "Increase Fan Speed",
    target: "fan ↑",
    action: { device: "fan", action: "increase" },
  },
  {
    gesture: "thumb_down",
    emoji: "👎",
    description: "Decrease Fan Speed",
    target: "fan ↓",
    action: { device: "fan", action: "decrease" },
  },
  {
    gesture: "open_palm",
    emoji: "✋",
    description: "Emergency Stop All",
    target: "all OFF",
    action: { device: "all", action: "off" },
  },
];

// ───────────────────────────────────────────────────────────────────────────
// Hook used in page.tsx
// ───────────────────────────────────────────────────────────────────────────
export const useGestureMapper = () => {
  const [lastGesture, setLastGesture] = useState<{
    gesture: string;
    time: number;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGesture = async (gesture: string, confidence: number) => {
    if (confidence < 0.75) return;

    const now = Date.now();
    const debounceTime = 1500;

    if (
      lastGesture &&
      lastGesture.gesture === gesture &&
      now - lastGesture.time < debounceTime
    ) {
      return;
    }

    setLastGesture({ gesture, time: now });
    setIsLoading(true);
    setError(null);

    try {
      const mapping = gestureActionMap.find((g) => g.gesture === gesture);
      if (!mapping) return;

      if (mapping.action.device === "all") {
        await deviceAPI.allOff();
      } else {
        await deviceAPI.control(mapping.action);
      }
    } catch (err) {
      const errorMsg =
        err instanceof Error ? err.message : "Failed to execute gesture action";
      setError(errorMsg);
      console.error("Gesture action error:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return { handleGesture, isLoading, error, lastGesture };
};

// ───────────────────────────────────────────────────────────────────────────
// Gesture Reference Panel
// ───────────────────────────────────────────────────────────────────────────

const deviceColors: Record<string, string> = {
  light:    "from-yellow-500/20 to-yellow-600/5 border-yellow-500/30 text-yellow-400",
  tv:       "from-blue-500/20 to-blue-600/5 border-blue-500/30 text-blue-400",
  speaker:  "from-purple-500/20 to-purple-600/5 border-purple-500/30 text-purple-400",
  ac:       "from-cyan-500/20 to-cyan-600/5 border-cyan-500/30 text-cyan-400",
  "fan":    "from-teal-500/20 to-teal-600/5 border-teal-500/30 text-teal-400",
  "fan ↑":  "from-green-500/20 to-green-600/5 border-green-500/30 text-green-400",
  "fan ↓":  "from-orange-500/20 to-orange-600/5 border-orange-500/30 text-orange-400",
  "all OFF": "from-red-500/20 to-red-600/5 border-red-500/30 text-red-400",
};

export const GestureMapper: React.FC<GestureMapperProps> = () => {
  return (
    <div className="card-lg h-full flex flex-col gap-4">
      <div>
        <h2 className="text-xl font-bold text-gray-100 mb-1">Gesture Mapping</h2>
        <p className="text-gray-500 text-xs">Each gesture controls a unique device</p>
      </div>

      <div className="space-y-2 flex-1 overflow-y-auto pr-1">
        {gestureActionMap.map((item, index) => {
          const colorClass = deviceColors[item.target] ?? "from-gray-500/20 to-gray-600/5 border-gray-500/30 text-gray-400";
          return (
            <motion.div
              key={item.gesture}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.04 }}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border bg-gradient-to-r ${colorClass} transition-colors`}
            >
              <span className="text-2xl w-8 text-center flex-shrink-0">{item.emoji}</span>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-gray-200 text-sm leading-none">{item.description}</p>
                <p className="text-[11px] text-gray-500 mt-0.5 capitalize">{item.gesture.replace(/_/g, " ")}</p>
              </div>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full bg-black/20 ${colorClass.split(" ").pop()}`}>
                {item.target}
              </span>
            </motion.div>
          );
        })}
      </div>

      <div className="border-t border-dark-700 pt-3 text-xs text-gray-500 flex items-center gap-1.5">
        <span>💡</span>
        <span>Hold gestures steady for best accuracy</span>
      </div>
    </div>
  );
};
