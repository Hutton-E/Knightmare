import { Fonts } from "../assets/fonts";
import type { AudioManager } from "../engine/AudioManager";
import type { Input } from "../engine/Input";
import type { Renderer } from "../engine/Renderer";
import { Button } from "./button";
import { layoutEditor, type LayoutRect } from "./layoutEditor";
import { Text } from "./text";

export function createBackButton(onBack: () => void): Button {
  return new Button(
    Text.menu.ui.back,
    76,
    75,
    `28px ${Fonts.fnaf.family}`,
    onBack,
    { width: 104, height: 50, centerY: 62 },
  );
}

const BACK_ID = "back button";
const BACK_DEFAULT = { x: 24, y: 37, w: 104, h: 50 };

// A back button whose box can be moved and resized in the layout editor.
// The text size follows the box height.
export class EditableBackButton {
  private button: Button | null = null;
  private key = "";

  constructor(private onBack: () => void) {}

  register(): void {
    this.sync();
  }

  update(renderer: Renderer, input: Input, audio: AudioManager): void {
    const { hidden } = this.sync();
    if (!hidden) this.button?.update(renderer, input, audio);
  }

  render(renderer: Renderer): void {
    const { hidden } = this.sync();
    if (!hidden) this.button?.render(renderer);
  }

  private sync(): LayoutRect {
    const rect = layoutEditor.rect(BACK_ID, BACK_DEFAULT);
    const key = `${rect.x},${rect.y},${rect.w},${rect.h}`;
    if (key !== this.key || !this.button) {
      this.key = key;
      const fontSize = Math.round(rect.h * 0.55);
      const centerY = rect.y + rect.h / 2;
      this.button = new Button(
        Text.menu.ui.back,
        rect.x + rect.w / 2,
        centerY + fontSize * 0.35,
        `${fontSize}px ${Fonts.fnaf.family}`,
        this.onBack,
        { width: rect.w, height: rect.h, centerY },
      );
    }
    return rect;
  }
}
