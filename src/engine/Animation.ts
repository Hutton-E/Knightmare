// src/engine/animation.ts

import { CameraStatic } from "../assets/animationFrames";
import type { Renderer } from "./Renderer";

export class Animation {
  private currentFrame = 0;
  private timer = 0;
  private finished = false;

  constructor(
    private frames: HTMLImageElement[],
    private fps: number,
    private loop: boolean,
  ) {}

  update(dt: number): void {
    this.timer += dt;
    const frameDuration = 1 / this.fps;
    while (this.timer >= frameDuration) {
      this.timer -= frameDuration;
      this.currentFrame++;
      if (this.currentFrame >= this.frames.length) {
        if (this.loop) {
          this.currentFrame = 0;
        } else {
          this.currentFrame = this.frames.length - 1;
          this.finished = true;
        }
      }
    }
  }

  getFrame(): HTMLImageElement {
    return this.frames[this.currentFrame];
  }

  reset(): void {
    this.currentFrame = 0;
    this.timer = 0;
    this.finished = false;
  }

  isFinished(): boolean {
    return this.finished;
  }
}

// Static whose opacity jitters every frame and occasionally spikes high or
// dips low for a fraction of a second, like a bad CCTV feed.
// All levels and timings live in CameraStatic (assets/animationFrames.ts).
export class StaticFlicker {
  private opacity: number = CameraStatic.baseOpacity;
  private untilEvent = 0;
  private eventLeft = 0;
  private eventLevel = 0;

  constructor() {
    this.scheduleEvent();
  }

  private scheduleEvent(): void {
    this.untilEvent = between(CameraStatic.eventGap);
  }

  // Forces a short strong burst, e.g. when the camera feed changes.
  burst(): void {
    this.eventLeft = CameraStatic.switchBurst.seconds;
    this.eventLevel = CameraStatic.switchBurst.opacity;
  }

  update(dt: number): void {
    if (this.eventLeft > 0) {
      this.eventLeft -= dt;
    } else {
      this.untilEvent -= dt;
      if (this.untilEvent <= 0) {
        this.eventLeft = between(CameraStatic.eventLength);
        this.eventLevel = between(
          Math.random() < CameraStatic.highChance ? CameraStatic.highSpike : CameraStatic.lowDip,
        );
        this.scheduleEvent();
      }
    }
    this.opacity = this.eventLeft > 0
      ? this.eventLevel
      : CameraStatic.baseOpacity + (Math.random() - 0.5) * 2 * CameraStatic.jitter;
  }

  getOpacity(): number {
    return Math.min(1, Math.max(0, this.opacity));
  }
}

function between({ min, max }: { min: number; max: number }): number {
  return min + Math.random() * (max - min);
}

export class RandomBlipEffect {
  private currentFrame: HTMLImageElement | null = null;

  private timer = 0;
  private nextFlash = 0;
  private flashTimer = 0;

  constructor(private frames: HTMLImageElement[]) {
    this.scheduleNextFlash();
  }

  private scheduleNextFlash(): void {
    this.nextFlash = Math.random() * 1 + 0.2;
  }

  update(dt: number): void {
    this.timer += dt;

    if (this.flashTimer > 0) {
      this.flashTimer -= dt;

      if (this.flashTimer <= 0) {
        this.currentFrame = null;
      }
    }

    if (this.timer >= this.nextFlash) {
      const index = Math.floor(Math.random() * this.frames.length);

      this.currentFrame = this.frames[index];

      this.flashTimer = 0.08;

      this.timer = 0;
      this.scheduleNextFlash();
    }
  }

  getFrame(): HTMLImageElement | null {
    return this.currentFrame;
  }
}

export class ScanlineEffect {
  private y: number;
  constructor(
    private screenHeight: number,
    private speed = 50,
    private thickness = 50,
    private opacity = 0.15,
    initialY = 0,
  ) {
    this.y = initialY;
  }

  update(dt: number): void {
    this.y += this.speed * dt;

    if (this.y > this.screenHeight) {
      this.y = -this.thickness;
    }
  }

  render(renderer: Renderer, x = 0, top = 0, width = renderer.width): void {
    const visibleTop = Math.max(0, this.y);
    const visibleBottom = Math.min(this.screenHeight, this.y + this.thickness);
    if (visibleBottom > visibleTop) {
      renderer.drawHorizontalLine(
        top + visibleTop,
        visibleBottom - visibleTop,
        this.opacity,
        "white",
        x,
        width,
      );
    }
  }
}
