// src/assets/animationFrames.ts

export const Animations = {
  camera: {
    folder: "animation/camera",
    fps: 90,
    loop: false,
  },

  menuStatic: {
    folder: "animation/static/fullStatic",
    fps: 30,
    loop: true,
    opacity: 0.2,
  },

  menuBlips: {
    folder: "animation/static/dividedStatic",
    fps: 30,
    loop: true,
    opacity: 0.25,
  },
};

// Tuning for the static over camera feeds (opacity is 0 to 1).
export const CameraStatic = {
  baseOpacity: 0.3, // typical level between flickers
  jitter: 0.08, // per-frame random wobble around the base (+/-)
  highSpike: { min: 0.55, max: 0.7 }, // brief heavy bursts
  lowDip: { min: 0.03, max: 0.12 }, // brief near-clear moments
  highChance: 0.4, // chance an event is a spike rather than a dip
  eventGap: { min: 0.3, max: 1.8 }, // seconds between events
  eventLength: { min: 0.04, max: 0.24 }, // seconds each event lasts
  blip: { fps: 60, opacity: 0.8 }, // one pass through the divided static frames on camera change
  switchBurst: { opacity: 0.6, seconds: 0.2 }, // when changing cameras
} as const;

// Slow side-to-side sweep of a camera feed inside the viewport.
export const CameraPanTuning = {
  cycleSeconds: 20, // automatic sweep: centre -> right edge -> left edge -> centre
  manualSpeed: 0.3, // image widths per second while a pan key or < > is held
} as const;
