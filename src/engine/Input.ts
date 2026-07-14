export class Input {
  private keysDown = new Set<string>();
  private keysPressedThisFrame = new Set<string>();
  private mouseX = 0;
  private mouseY = 0;
  private mouseDown = false;
  private mousePressedThisFrame = false;

  constructor(canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (e) => this.onKeyDown(e));
    window.addEventListener("keyup", (e) => this.onKeyUp(e));
    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      this.mouseX = e.clientX - rect.left;
      this.mouseY = e.clientY - rect.top;
    });
    window.addEventListener("mousedown", () => {
      this.mouseDown = true;
      this.mousePressedThisFrame = true;
    });
    window.addEventListener("mouseup", () => {
      this.mouseDown = false;
    });
  }

  getMouseX() {
    return this.mouseX;
  }

  getMouseY() {
    return this.mouseY;
  }

  isMouseDown() {
    return this.mouseDown;
  }

  wasMousePressed() {
    return this.mousePressedThisFrame;
  }

  frameEnd() {
    this.mousePressedThisFrame = false;
    this.keysPressedThisFrame.clear();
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

  endFrame(): void {
    this.keysPressedThisFrame.clear();
  }
}
