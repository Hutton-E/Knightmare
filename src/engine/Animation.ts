// src/engine/animation.ts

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
  }

  isFinished(): boolean {
    return this.finished;
  }
}
