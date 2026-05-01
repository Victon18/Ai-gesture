"use client";

import React from "react";
import { motion } from "framer-motion";

interface Device {
  name: string;
  state: boolean;
  level: number;
}

interface DeviceDashboardProps {
  devices: Record<string, Device>;
  onDeviceToggle: (deviceName: string) => void;
  onIncreaseLevel: (deviceName: string) => void;
  onDecreaseLevel: (deviceName: string) => void;
  loading?: boolean;
}

const deviceIcons: Record<string, string> = {
  light: "💡",
  fan: "🌀",
  tv: "📺",
  ac: "❄️",
  speaker: "🔊",
};

const deviceLabels: Record<string, string> = {
  light: "Light",
  fan: "Fan",
  tv: "TV",
  ac: "Air Conditioner",
  speaker: "Speaker",
};

export const DeviceDashboard: React.FC<DeviceDashboardProps> = ({
  devices,
  onDeviceToggle,
  onIncreaseLevel,
  onDecreaseLevel,
  loading = false,
}) => {
  return (
    <div className="card-lg h-full flex flex-col gap-6 overflow-y-auto">
      <div>
        <h2 className="text-2xl font-bold text-gray-100 mb-2">
          Smart Devices
        </h2>
        <p className="text-gray-400 text-sm">
          Control devices with gestures or manual controls
        </p>
      </div>

      <div className="space-y-3 flex-1">
        {Object.entries(devices).map(([key, device]) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Object.keys(devices).indexOf(key) * 0.05 }}
            className="card hover:border-accent-600 transition-colors"
          >
            <div className="flex items-center justify-between gap-4">
              {/* Device Info */}
              <div className="flex items-center gap-3 flex-1 min-w-0">
                <div className="text-2xl">
                  {deviceIcons[key as keyof typeof deviceIcons] || "⚙️"}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-100 truncate">
                    {deviceLabels[key as keyof typeof deviceLabels] || key}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {device.state ? "On" : "Off"} • {device.level}%
                  </p>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2">
                {/* Level Controls */}
                {["fan", "speaker", "ac"].includes(key) && device.state && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => onDecreaseLevel(key)}
                      disabled={loading || device.level === 0}
                      className="btn btn-secondary p-1 text-xs"
                      title="Decrease level"
                    >
                      −
                    </button>
                    <div className="w-8 h-6 bg-dark-700 rounded text-center text-xs leading-6">
                      {device.level}
                    </div>
                    <button
                      onClick={() => onIncreaseLevel(key)}
                      disabled={loading || device.level === 100}
                      className="btn btn-secondary p-1 text-xs"
                      title="Increase level"
                    >
                      +
                    </button>
                  </div>
                )}

                {/* Toggle Button */}
                <button
                  onClick={() => onDeviceToggle(key)}
                  disabled={loading}
                  className={`device-toggle ${device.state ? "active" : ""}`}
                  title={`Toggle ${deviceLabels[key as keyof typeof deviceLabels]}`}
                  aria-label={`Toggle ${deviceLabels[key as keyof typeof deviceLabels]}`}
                />
              </div>
            </div>

            {/* Level Indicator */}
            {["fan", "speaker", "ac"].includes(key) && device.state && (
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${device.level}%` }}
                transition={{ type: "spring", stiffness: 100 }}
                className="mt-2 h-1 bg-accent-500 rounded-full"
              />
            )}
          </motion.div>
        ))}
      </div>

      {/* Stats Footer */}
      <div className="border-t border-dark-700 pt-4 text-xs text-gray-400">
        <div className="flex justify-between">
          <span>
            Active:{" "}
            <span className="text-accent-400 font-semibold">
              {Object.values(devices).filter((d) => d.state).length}/
              {Object.keys(devices).length}
            </span>
          </span>
          <span>
            Last Update:{" "}
            <span className="text-gray-300">
              {new Date().toLocaleTimeString()}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
};
