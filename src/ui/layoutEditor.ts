import type { Input } from "../engine/Input";
import type { Renderer } from "../engine/Renderer";

export interface LayoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Item {
  rect: LayoutRect;
  defaults: LayoutRect;
  aspect?: number;
}

const STORAGE_KEY = "knightmare.layout";
const HANDLE = 14;
const MIN_SIZE = 20;

type Drag = { id: string; mode: "move" | "resize"; dx: number; dy: number };

// Lets UI elements be dragged and resized in the gallery preview.
// Only the gallery preview calls enable(); the game itself never edits.
class LayoutEditor {
  private items = new Map<string, Item>();
  private saved: Record<string, LayoutRect> = this.load();
  private enabled = false;
  private editing = false;
  private selected: string | null = null;
  private drag: Drag | null = null;
  private wasDown = false;

  enable(): void {
    this.enabled = true;
  }

  isEditing(): boolean {
    return this.enabled && this.editing;
  }

  // Returns the live rect for an element, registering it on first use.
  rect(id: string, defaults: LayoutRect, aspect?: number): LayoutRect {
    let item = this.items.get(id);
    if (!item) {
      item = { rect: { ...(this.saved[id] ?? defaults) }, defaults, aspect };
      this.items.set(id, item);
    }
    item.aspect = aspect;
    if (aspect) item.rect.h = item.rect.w * aspect;
    return item.rect;
  }

  update(input: Input): void {
    if (!this.enabled) return;
    if (input.wasPressed("KeyE")) {
      this.editing = !this.editing;
      this.drag = null;
    }
    if (!this.editing) return;
    if (input.wasPressed("KeyR") && this.selected) this.reset(this.selected);
    if (input.wasPressed("KeyC")) this.copy();

    const x = input.getMouseX();
    const y = input.getMouseY();
    const down = input.isMouseDown();

    if (down && !this.wasDown) this.beginDrag(x, y);
    if (down && this.drag) this.applyDrag(x, y);
    if (!down && this.drag) {
      this.drag = null;
      this.persist();
    }
    this.wasDown = down;
  }

  render(renderer: Renderer): void {
    if (!this.isEditing()) return;
    const font = "16px monospace";
    for (const [id, item] of this.items) {
      const { x, y, w, h } = item.rect;
      const active = id === this.selected;
      const color = active ? "#00ffff" : "#ff00ff";
      renderer.drawRectangle(x, y, w, h, color);
      renderer.drawRectangle(x + w - HANDLE, y + h - HANDLE, HANDLE, HANDLE, color);
      renderer.drawText(id, x + 4, y - 6, { align: "left", font, color });
    }
    renderer.drawText(
      "EDIT: drag to move, corner to resize, R reset selected, C copy layout, E exit",
      8,
      704,
      { align: "left", font, color: "#00ffff" },
    );
  }

  private beginDrag(x: number, y: number): void {
    const entries = [...this.items.entries()].reverse();
    for (const [id, { rect }] of entries) {
      const inside = x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
      if (!inside) continue;
      const corner = x >= rect.x + rect.w - HANDLE && y >= rect.y + rect.h - HANDLE;
      this.selected = id;
      this.drag = corner
        ? { id, mode: "resize", dx: rect.x, dy: rect.y }
        : { id, mode: "move", dx: x - rect.x, dy: y - rect.y };
      return;
    }
    this.selected = null;
  }

  private applyDrag(x: number, y: number): void {
    const drag = this.drag;
    const item = drag && this.items.get(drag.id);
    if (!drag || !item) return;
    const { rect, aspect } = item;
    if (drag.mode === "move") {
      rect.x = Math.round(x - drag.dx);
      rect.y = Math.round(y - drag.dy);
      return;
    }
    rect.w = Math.max(MIN_SIZE, Math.round(x - drag.dx));
    rect.h = aspect ? rect.w * aspect : Math.max(MIN_SIZE, Math.round(y - drag.dy));
  }

  private reset(id: string): void {
    const item = this.items.get(id);
    if (!item) return;
    item.rect = { ...item.defaults };
    this.persist();
  }

  private snapshot(): Record<string, LayoutRect> {
    const result: Record<string, LayoutRect> = {};
    for (const [id, { rect }] of this.items) result[id] = { ...rect };
    return result;
  }

  private persist(): void {
    this.saved = { ...this.saved, ...this.snapshot() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saved));
  }

  private copy(): void {
    const json = JSON.stringify(this.snapshot(), null, 2);
    console.log(`Layout:\n${json}`);
    void navigator.clipboard?.writeText(json);
  }

  private load(): Record<string, LayoutRect> {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    } catch {
      return {};
    }
  }
}

export const layoutEditor = new LayoutEditor();
