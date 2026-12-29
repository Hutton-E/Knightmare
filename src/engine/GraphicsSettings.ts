// 0 means unlimited.
export const FRAME_RATES = [45, 60, 0] as const;
// Fraction of the game's 1280x720 resolution the canvas renders at. The canvas
// keeps its on-screen size; only its pixel count changes.
export const RESOLUTION_SCALES = [0.5, 0.75, 1] as const;

export type FrameRate = (typeof FRAME_RATES)[number];
export type ResolutionScale = (typeof RESOLUTION_SCALES)[number];

const STORAGE_KEY = "knightmare.graphics";

export class GraphicsSettings {
  private rate: FrameRate = 60;
  private scale: ResolutionScale = 1;
  private listeners: Array<() => void> = [];

  constructor() {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
      if (typeof saved === "object" && saved !== null) {
        const { frameRate, resolution } = saved as Record<string, unknown>;
        const rate = FRAME_RATES.find((option) => option === frameRate);
        const scale = RESOLUTION_SCALES.find((option) => option === resolution);
        if (rate !== undefined) this.rate = rate;
        if (scale !== undefined) this.scale = scale;
      }
    } catch (error) {
      console.warn("Could not load graphics settings:", error);
    }
  }

  get frameRate(): FrameRate {
    return this.rate;
  }

  get resolution(): ResolutionScale {
    return this.scale;
  }

  setFrameRate(rate: FrameRate): void {
    if (rate === this.rate) return;
    this.rate = rate;
    this.changed();
  }

  setResolution(scale: ResolutionScale): void {
    if (scale === this.scale) return;
    this.scale = scale;
    this.changed();
  }

  onChange(listener: () => void): void {
    this.listeners.push(listener);
  }

  private changed(): void {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ frameRate: this.rate, resolution: this.scale }),
      );
    } catch (error) {
      console.warn("Could not save graphics settings:", error);
    }
    this.listeners.forEach((listener) => listener());
  }
}
