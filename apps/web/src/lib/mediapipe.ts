"use client";

import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";

export interface GestureData {
  gesture: string | null;
  confidence: number;
  landmarks?: NormalizedLandmark[];
}

type NormalizedLandmark = {
  x: number;
  y: number;
  z?: number;
};

let handLandmarker: HandLandmarker | null = null;
let initPromise: Promise<HandLandmarker | null> | null = null;

// ---------------------------------------------------------------------------
// Initialization (safe singleton)
// ---------------------------------------------------------------------------

export async function initializeMediaPipe(): Promise<HandLandmarker | null> {
  if (handLandmarker) return handLandmarker;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
          delegate: "GPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      console.log("✅ MediaPipe initialized (GPU)");
      return handLandmarker;
    } catch (error) {
      console.warn("⚠️ GPU failed, falling back to CPU:", error);

      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
      );

      handLandmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task",
          delegate: "CPU",
        },
        runningMode: "VIDEO",
        numHands: 1,
        minHandDetectionConfidence: 0.6,
        minHandPresenceConfidence: 0.6,
        minTrackingConfidence: 0.5,
      });

      console.log("✅ MediaPipe initialized (CPU)");
      return handLandmarker;
    }
  })();

  return initPromise;
}

// ---------------------------------------------------------------------------
// Detection
// ---------------------------------------------------------------------------

export async function detectGesture(
  videoElement: HTMLVideoElement,
  canvasElement: HTMLCanvasElement,
  shouldDraw = true
): Promise<GestureData> {
  if (!handLandmarker || videoElement.readyState < 2) {
    return { gesture: null, confidence: 0 };
  }

  try {
    const results = handLandmarker.detectForVideo(
      videoElement,
      performance.now()
    );

    const ctx = canvasElement.getContext("2d");

    if (!results.landmarks || results.landmarks.length === 0) {
      if (shouldDraw && ctx) {
        ctx.clearRect(0, 0, canvasElement.width, canvasElement.height);
      }
      return { gesture: null, confidence: 0 };
    }

    const landmarks = results.landmarks[0] as NormalizedLandmark[];
    const gesture = recognizeGesture(landmarks);

    if (shouldDraw && ctx) {
      drawLandmarks(ctx, canvasElement.width, canvasElement.height, landmarks);
    }

    return {
      gesture: gesture.name,
      confidence: gesture.confidence,
      landmarks,
    };
  } catch (error) {
    console.error("Gesture detection error:", error);
    return { gesture: null, confidence: 0 };
  }
}

// ---------------------------------------------------------------------------
// Gesture Recognition
// ---------------------------------------------------------------------------

function isFingerExtended(
  tip: NormalizedLandmark,
  pip: NormalizedLandmark,
  mcp: NormalizedLandmark,
  margin = 0.02
): boolean {
  return tip.y < pip.y - margin && pip.y < mcp.y;
}

function recognizeGesture(
  lm: NormalizedLandmark[]
): { name: string; confidence: number } {
  const WRIST = 0;

  const INDEX_MCP = 5, INDEX_PIP = 6, INDEX_TIP = 8;
  const MIDDLE_MCP = 9, MIDDLE_PIP = 10, MIDDLE_TIP = 12;
  const RING_MCP = 13, RING_PIP = 14, RING_TIP = 16;
  const PINKY_MCP = 17, PINKY_PIP = 18, PINKY_TIP = 20;

  const THUMB_MCP = 2, THUMB_TIP = 4;

  const indexExt = isFingerExtended(lm[INDEX_TIP], lm[INDEX_PIP], lm[INDEX_MCP]);
  const middleExt = isFingerExtended(lm[MIDDLE_TIP], lm[MIDDLE_PIP], lm[MIDDLE_MCP]);
  const ringExt = isFingerExtended(lm[RING_TIP], lm[RING_PIP], lm[RING_MCP]);
  const pinkyExt = isFingerExtended(lm[PINKY_TIP], lm[PINKY_PIP], lm[PINKY_MCP]);

  const thumbSpread = Math.abs(lm[THUMB_TIP].x - lm[THUMB_MCP].x);
  const thumbExt = thumbSpread > 0.08;

  const thumbUp =
    thumbExt &&
    !indexExt &&
    !middleExt &&
    !ringExt &&
    !pinkyExt &&
    lm[THUMB_TIP].y < lm[WRIST].y - 0.05;

  const thumbDown =
    thumbExt &&
    !indexExt &&
    !middleExt &&
    !ringExt &&
    !pinkyExt &&
    lm[THUMB_TIP].y > lm[WRIST].y + 0.05;

  if (thumbUp) return { name: "thumb_up", confidence: 0.9 };
  if (thumbDown) return { name: "thumb_down", confidence: 0.9 };

  if (indexExt && middleExt && ringExt && pinkyExt) {
    return { name: "open_palm", confidence: 0.92 };
  }

  if (!indexExt && !middleExt && !ringExt && !pinkyExt && !thumbExt) {
    return { name: "fist", confidence: 0.92 };
  }

  if (indexExt && !middleExt && !ringExt && !pinkyExt) {
    return { name: "pointing", confidence: 0.88 };
  }

  if (indexExt && middleExt && !ringExt && !pinkyExt) {
    return { name: "peace", confidence: 0.85 };
  }

  if (indexExt && !middleExt && !ringExt && pinkyExt) {
    return { name: "rock", confidence: 0.85 };
  }

  const thumbIndexDist = Math.hypot(
    lm[THUMB_TIP].x - lm[INDEX_TIP].x,
    lm[THUMB_TIP].y - lm[INDEX_TIP].y
  );

  if (thumbIndexDist < 0.06 && middleExt && ringExt && pinkyExt) {
    return { name: "okay", confidence: 0.85 };
  }

  return { name: "unknown", confidence: 0 };
}

// ---------------------------------------------------------------------------
// Drawing
// ---------------------------------------------------------------------------

const HAND_CONNECTIONS: [number, number][] = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [0, 9], [9, 10], [10, 11], [11, 12],
  [0, 13], [13, 14], [14, 15], [15, 16],
  [0, 17], [17, 18], [18, 19], [19, 20],
  [5, 9], [9, 13], [13, 17],
];

function drawLandmarks(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  landmarks: NormalizedLandmark[]
) {
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);

  ctx.strokeStyle = "rgba(0, 220, 255, 0.75)";
  ctx.lineWidth = 2;

  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
    ctx.stroke();
  }

  const fingertips = new Set([4, 8, 12, 16, 20]);

  landmarks.forEach((lm, i) => {
    const isTip = fingertips.has(i);
    ctx.beginPath();
    ctx.arc(lm.x * w, lm.y * h, isTip ? 6 : 4, 0, Math.PI * 2);
    ctx.fillStyle = isTip
      ? "rgb(0, 255, 200)"
      : "rgba(0, 200, 255, 0.85)";
    ctx.fill();
  });

  ctx.restore();
}