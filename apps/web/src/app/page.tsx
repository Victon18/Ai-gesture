"use client";

import React, { useEffect, useState, useCallback } from "react";
import { motion } from "framer-motion";
import { CameraComponent } from "@/components/CameraComponent";
import { DeviceDashboard } from "@/components/DeviceDashboard";
import { GestureHistory } from "@/components/GestureHistory";
import { GestureMapper, useGestureMapper } from "@/components/GestureMapper";
import { Device, deviceAPI } from "@/lib/api";

interface GestureHistoryEntry {
  id: string;
  gesture: string;
  timestamp: Date;
  confidence: number;
  action: string;
}

export default function Home() {
  const [devices, setDevices] = useState<Record<string, Device>>({});
  const [gestureHistory, setGestureHistory] = useState<GestureHistoryEntry[]>(
    []
  );
  const [loading, setLoading] = useState(false);
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);
  const { handleGesture, isLoading: gestureLoading } = useGestureMapper();

  // Fetch devices on mount and periodically — never throws
  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const response = await deviceAPI.getAll();
        setDevices(response.devices);
        setApiOnline(true);
      } catch {
        setApiOnline(false);
        // Don't clear existing device state on transient error
      }
    };

    fetchDevices();
    const interval = setInterval(fetchDevices, 2000);
    return () => clearInterval(interval);
  }, []);

  // Handle gesture detection
  const onGestureDetected = useCallback(
    async (gesture: string, confidence: number) => {
      // Add to history
      const entry: GestureHistoryEntry = {
        id: `${Date.now()}`,
        gesture,
        timestamp: new Date(),
        confidence,
        action: getActionForGesture(gesture),
      };

      setGestureHistory((prev) => [entry, ...prev.slice(0, 9)]);

      // Execute gesture action
      await handleGesture(gesture, confidence);

      // Refresh devices
      try {
        const response = await deviceAPI.getAll();
        setDevices(response.devices);
      } catch (err) {
        console.error("Failed to refresh devices:", err);
      }
    },
    [handleGesture]
  );

  // Device control handlers
  const handleDeviceToggle = async (deviceName: string) => {
    setLoading(true);
    try {
      await deviceAPI.control({ device: deviceName, action: "toggle" });
      const response = await deviceAPI.getAll();
      setDevices(response.devices);
    } catch (err) {
      console.error("Toggle failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleIncreaseLevel = async (deviceName: string) => {
    setLoading(true);
    try {
      await deviceAPI.control({ device: deviceName, action: "increase" });
      const response = await deviceAPI.getAll();
      setDevices(response.devices);
    } catch (err) {
      console.error("Increase failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleDecreaseLevel = async (deviceName: string) => {
    setLoading(true);
    try {
      await deviceAPI.control({ device: deviceName, action: "decrease" });
      const response = await deviceAPI.getAll();
      setDevices(response.devices);
    } catch (err) {
      console.error("Decrease failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-dark-900 border-b border-dark-700 sticky top-0 z-40"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">
                🏠 Gesture Control
              </h1>
              <p className="text-gray-400 text-sm mt-1">
                Control smart home with hand gestures
              </p>
            </div>
            <div className="flex items-center gap-3">
              {apiOnline === false && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="flex items-center gap-1.5 text-yellow-400 text-xs bg-yellow-500/10 px-3 py-1.5 rounded-full border border-yellow-500/20"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-yellow-400" />
                  API offline
                </motion.div>
              )}
              <div className="flex items-center gap-2">
                <div
                  className={`w-2.5 h-2.5 rounded-full transition-colors ${
                    apiOnline === true
                      ? "bg-green-500 animate-pulse"
                      : apiOnline === false
                      ? "bg-red-500"
                      : "bg-yellow-500 animate-pulse"
                  }`}
                />
                <span className="text-sm text-gray-400">
                  {apiOnline === true ? "API Connected" : apiOnline === false ? "Reconnecting…" : "Connecting…"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <div className="flex-1 bg-dark-950 overflow-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Desktop Layout */}
          <div className="hidden lg:grid grid-cols-4 gap-6 h-full auto-rows-max">
            {/* Camera (Left - spans 2 cols) */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="col-span-2 row-span-2 min-h-[500px]"
            >
              <CameraComponent onGestureDetected={onGestureDetected} />
            </motion.div>

            {/* Device Dashboard (Right Top) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-2 min-h-[300px]"
            >
              <DeviceDashboard
                devices={devices}
                onDeviceToggle={handleDeviceToggle}
                onIncreaseLevel={handleIncreaseLevel}
                onDecreaseLevel={handleDecreaseLevel}
                loading={loading || gestureLoading}
              />
            </motion.div>

            {/* Gesture Mapper (Right Bottom) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="col-span-1 min-h-[300px]"
            >
              <GestureMapper onGestureDetected={onGestureDetected} />
            </motion.div>

            {/* Gesture History (Right Bottom) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="col-span-1 min-h-[300px]"
            >
              <GestureHistory entries={gestureHistory} />
            </motion.div>
          </div>

          {/* Tablet Layout */}
          <div className="hidden md:flex lg:hidden flex-col gap-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="min-h-[350px]"
            >
              <CameraComponent onGestureDetected={onGestureDetected} />
            </motion.div>

            <div className="grid grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="min-h-[300px]"
              >
                <DeviceDashboard
                  devices={devices}
                  onDeviceToggle={handleDeviceToggle}
                  onIncreaseLevel={handleIncreaseLevel}
                  onDecreaseLevel={handleDecreaseLevel}
                  loading={loading || gestureLoading}
                />
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="min-h-[300px]"
              >
                <GestureMapper onGestureDetected={onGestureDetected} />
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GestureHistory entries={gestureHistory} />
            </motion.div>
          </div>

          {/* Mobile Layout */}
          <div className="md:hidden flex flex-col gap-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
              className="min-h-[300px]"
            >
              <CameraComponent onGestureDetected={onGestureDetected} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <DeviceDashboard
                devices={devices}
                onDeviceToggle={handleDeviceToggle}
                onIncreaseLevel={handleIncreaseLevel}
                onDecreaseLevel={handleDecreaseLevel}
                loading={loading || gestureLoading}
              />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <GestureMapper onGestureDetected={onGestureDetected} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <GestureHistory entries={gestureHistory} />
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getActionForGesture(gesture: string): string {
  const actions: Record<string, string> = {
    fist:       "Toggle Light",
    pointing:   "Toggle TV",
    rock:       "Toggle Speaker",
    okay:       "Toggle AC",
    peace:      "Toggle Fan",
    thumb_up:   "Increase Fan Speed",
    thumb_down: "Decrease Fan Speed",
    open_palm:  "Emergency Stop All",
  };
  return actions[gesture] || gesture;
}
