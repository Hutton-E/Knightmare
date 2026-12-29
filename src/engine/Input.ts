import { GAME_HEIGHT, GAME_WIDTH } from "./Renderer";

export class Input {
  private keysDown = new Set<string>();
  private keysPressedThisFrame = new Set<string>();
  private mouseX = -1;
  private mouseY = -1;
  private mousePressed = false;
  private mouseClicked = false;
  private activePointer: number | null = null;

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (e) => this.onKeyDown(e));
    window.addEventListener("keyup", (e) => this.onKeyUp(e));
    window.addEventListener("pointermove", (e) => {
      if (e.pointerType === "mouse" || e.pointerId === this.activePointer) {
        this.updatePointerPosition(e);
      }
    });
    this.canvas.addEventListener("pointerdown", (e) => {
      if (this.activePointer !== null || e.button !== 0) return;
      this.activePointer = e.pointerId;
      this.updatePointerPosition(e);
      this.mousePressed = true;
      this.mouseClicked = true;
    });

    const releasePointer = (e: PointerEvent) => {
      if (e.pointerId === this.activePointer) {
        this.activePointer = null;
        this.mousePressed = false;
      }
    };
    window.addEventListener("pointerup", releasePointer);
    window.addEventListener("pointercancel", (e) => {
      releasePointer(e);
      this.mouseClicked = false;
    });
  }

  private updatePointerPosition(e: PointerEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    // Game units, not canvas pixels, so the render resolution doesn't matter.
    this.mouseX = ((e.clientX - rect.left) * GAME_WIDTH) / rect.width;
    this.mouseY = ((e.clientY - rect.top) * GAME_HEIGHT) / rect.height;
  }

  getMouseX() {
    return this.mouseX;
  }

  getMouseY() {
    return this.mouseY;
  }

  isMouseDown() {
    return this.mousePressed;
  }

  wasMouseClicked() {
    return this.mouseClicked;
  }

  private onKeyDown(e: KeyboardEvent): void {
    if (!this.keysDown.has(e.code)) {
      this.keysPressedThisFrame.add(e.code);
    }
    this.keysDown.add(e.code);
  }

  private onKeyUp(e: KeyboardEvent): void {
    this.keysDown.delete(e.code);
  }

  isDown(code: string): boolean {
    return this.keysDown.has(code);
  }

  wasPressed(code: string): boolean {
    return this.keysPressedThisFrame.has(code);
  }

  wasAnyKeyPressed(): boolean {
    return this.keysPressedThisFrame.size > 0;
  }

  endFrame(): void {
    this.keysPressedThisFrame.clear();
    this.mouseClicked = false;
  }
}
