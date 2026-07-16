export class Input {
  private keysDown = new Set<string>();
  private keysPressedThisFrame = new Set<string>();
  private mouseX = 0;
  private mouseY = 0;
  private mousePressed = false;
  private mouseClicked = false;

  constructor(private canvas: HTMLCanvasElement) {
    window.addEventListener("keydown", (e) => this.onKeyDown(e));
    window.addEventListener("keyup", (e) => this.onKeyUp(e));
    window.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();

      this.mouseX = ((e.clientX - rect.left) * this.canvas.width) / rect.width;
      this.mouseY = ((e.clientY - rect.top) * this.canvas.height) / rect.height;
    });
    window.addEventListener("mousedown", () => {
      this.mousePressed = true;
      this.mouseClicked = true;
    });

    window.addEventListener("mouseup", () => {
      this.mousePressed = false;
    });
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

  endFrame(): void {
    this.keysPressedThisFrame.clear();
    this.mouseClicked = false;
  }
}
