"use client";

import React from "react";
import { motion, AnimatePresence } from "framer-motion";

interface GestureHistoryEntry {
  id: string;
  gesture: string;
  timestamp: Date;
  confidence: number;
  action: string;
}

interface GestureHistoryProps {
  entries: GestureHistoryEntry[];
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

export const GestureHistory: React.FC<GestureHistoryProps> = ({ entries }) => {
  return (
    <div className="card-lg h-full flex flex-col gap-4 overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">
          Gesture History
        </h2>
        <p className="text-gray-400 text-sm">Recent gesture detections</p>
      </div>

      <AnimatePresence mode="popLayout">
        {entries.length > 0 ? (
          <div className="space-y-2 flex-1 overflow-y-auto">
            {entries.map((entry, index) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: index * 0.05 }}
                className="p-3 bg-dark-700/50 rounded-lg border border-dark-600 hover:border-accent-500/30 transition-colors"
              >
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {gestureEmoji[entry.gesture] || "🖐️"}
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-gray-200">
                        {entry.action ||
                          entry.gesture
                            .split("_")
                            .map(
                              (w) =>
                                w.charAt(0).toUpperCase() + w.slice(1)
                            )
                            .join(" ")}
                      </p>
                      <p className="text-xs text-gray-400">
                        {entry.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs bg-accent-500/20 text-accent-300 px-2 py-1 rounded-full">
                      {(entry.confidence * 100).toFixed(0)}%
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center text-gray-500">
              <p className="text-3xl mb-2">🤖</p>
              <p className="text-sm">No gestures detected yet</p>
              <p className="text-xs mt-2">Try making hand gestures...</p>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
