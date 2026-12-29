import type { Input } from "../engine/Input";
import type { Renderer } from "../engine/Renderer";
import shippedLayout from "./layout.json";

export interface LayoutRect {
  x: number;
  y: number;
  w: number;
  h: number;
  // Deleted elements are skipped by the game but stay restorable in edit mode.
  hidden?: boolean;
}

interface Item {
  rect: LayoutRect;
  defaults: LayoutRect;
  aspect?: number;
}

const STORAGE_KEY = "knightmare.layout";
const HANDLE = 14;
const MIN_SIZE = 20;
const SAVE_ENDPOINT = "/__save-layout";
const MESSAGE_MS = 2500;
const HISTORY_LIMIT = 200;

type Drag = {
  id: string;
  mode: "move" | "resize";
  dx: number;
  dy: number;
  before: LayoutRect;
};

interface Change {
  id: string;
  before: LayoutRect;
  after: LayoutRect;
  label: string;
}

// Lets UI elements be dragged and resized in the gallery preview.
// Only the gallery preview calls enable(); the game itself never edits.
// Layout priority: unsaved browser edits (gallery only) > layout.json > defaults.
class LayoutEditor {
  private items = new Map<string, Item>();
  private saved: Record<string, LayoutRect> = this.load();
  private shipped: Record<string, LayoutRect> = { ...shippedLayout };
  private message: { text: string; until: number } | null = null;
  private enabled = false;
  private editing = false;
  private selected: string | null = null;
  private drag: Drag | null = null;
  private wasDown = false;
  private active = new Set<string>();
  private undoStack: Change[] = [];
  private redoStack: Change[] = [];
  private layoutVersion = 0;

  constructor() {
    window.addEventListener("keydown", (event) => this.onKeyDown(event));
  }

  // Changes whenever any element is moved, resized, deleted or restored, so
  // callers can cache anything derived from the layout.
  get version(): number {
    return this.layoutVersion;
  }

  enable(): void {
    this.enabled = true;
  }

  isEditing(): boolean {
    return this.enabled && this.editing;
  }

  // Call at the start of a frame: only elements requested via rect() after
  // this are shown and editable, so hidden screens' elements stay untouched.
  beginFrame(): void {
    this.active.clear();
  }

  // Returns the live rect for an element, registering it on first use.
  rect(id: string, defaults: LayoutRect, aspect?: number): LayoutRect {
    const item = this.ensure(id, defaults);
    this.active.add(id);
    item.aspect = aspect;
    if (aspect) item.rect.h = item.rect.w * aspect;
    return item.rect;
  }

  // Reads an element's rect without showing it in edit mode, e.g. to check
  // whether an element on another screen or floor is deleted.
  peek(id: string, defaults: LayoutRect): LayoutRect {
    return this.ensure(id, defaults).rect;
  }

  private ensure(id: string, defaults: LayoutRect): Item {
    let item = this.items.get(id);
    if (!item) {
      const stored = (this.enabled ? this.saved[id] : undefined) ?? this.shipped[id] ?? defaults;
      item = { rect: { ...stored }, defaults };
      this.items.set(id, item);
    }
    return item;
  }

  update(input: Input): void {
    if (!this.enabled) return;
    if (input.wasPressed("KeyE")) {
      this.editing = !this.editing;
      this.drag = null;
    }
    if (!this.editing) return;
    if (this.selected && !this.active.has(this.selected)) this.selected = null;
    if (input.wasPressed("KeyR") && this.selected) this.reset(this.selected);
    if (this.selected && (input.wasPressed("Delete") || input.wasPressed("Backspace"))) {
      this.toggleHidden(this.selected);
    }
    if (input.wasPressed("KeyA")) this.restoreAll();
    if (input.wasPressed("KeyC")) this.copy();
    if (input.wasPressed("KeyS")) void this.save();

    const x = input.getMouseX();
    const y = input.getMouseY();
    const down = input.isMouseDown();

    if (down && !this.wasDown) this.beginDrag(x, y);
    if (down && this.drag) this.applyDrag(x, y);
    if (!down && this.drag) {
      this.record(this.drag.id, this.drag.before, this.drag.mode);
      this.drag = null;
      this.persist();
    }
    this.wasDown = down;
  }

  render(renderer: Renderer): void {
    if (!this.isEditing()) return;
    const font = "16px monospace";
    for (const [id, item] of this.items) {
      if (!this.active.has(id)) continue;
      const { x, y, w, h } = item.rect;
      const active = id === this.selected;
      const hidden = item.rect.hidden;
      const color = hidden ? "#ff4040" : active ? "#00ffff" : "#ff00ff";
      renderer.drawRectangle(x, y, w, h, color);
      renderer.drawRectangle(x + w - HANDLE, y + h - HANDLE, HANDLE, HANDLE, color);
      renderer.drawText(hidden ? `${id} (deleted)` : id, x + 4, y - 6, { align: "left", font, color });
    }
    renderer.drawText(
      "EDIT: drag move, corner resize, Del delete, A restore all deleted, R reset, Z undo, Y redo, S save, C copy, E exit",
      8,
      704,
      { align: "left", font, color: "#00ffff" },
    );
    if (this.message && performance.now() < this.message.until) {
      renderer.drawText(this.message.text, 8, 680, { align: "left", font, color: "#ffff00" });
    }
  }

  // Undo: Z or Ctrl/Cmd+Z. Redo: Y, Shift+Z, Ctrl/Cmd+Y or Ctrl/Cmd+Shift+Z.
  private onKeyDown(event: KeyboardEvent): void {
    if (!this.isEditing() || this.drag) return;
    const key = event.key.toLowerCase();
    if (key !== "z" && key !== "y") return;
    if (event.altKey) return;
    event.preventDefault();
    if (key === "y" || event.shiftKey) this.step(this.redoStack, this.undoStack, "after", "Redid");
    else this.step(this.undoStack, this.redoStack, "before", "Undid");
  }

  private step(from: Change[], to: Change[], side: "before" | "after", verb: string): void {
    const change = from.pop();
    if (!change) {
      this.notify(verb === "Undid" ? "Nothing to undo" : "Nothing to redo");
      return;
    }
    const item = this.items.get(change.id);
    if (!item) return;
    item.rect = { ...change[side] };
    to.push(change);
    this.selected = change.id;
    this.persist();
    this.notify(`${verb} ${change.label} on ${change.id}`);
  }

  private record(id: string, before: LayoutRect, label: string): void {
    const item = this.items.get(id);
    if (!item || JSON.stringify(before) === JSON.stringify(item.rect)) return;
    this.undoStack.push({ id, before, after: { ...item.rect }, label });
    if (this.undoStack.length > HISTORY_LIMIT) this.undoStack.shift();
    this.redoStack = [];
  }

  private beginDrag(x: number, y: number): void {
    // Deleted elements are tried last so they never block the ones beneath.
    const active = [...this.items.entries()].filter(([id]) => this.active.has(id)).reverse();
    const entries = [
      ...active.filter(([, { rect }]) => !rect.hidden),
      ...active.filter(([, { rect }]) => rect.hidden),
    ];
    for (const [id, { rect }] of entries) {
      const inside = x >= rect.x && x < rect.x + rect.w && y >= rect.y && y < rect.y + rect.h;
      if (!inside) continue;
      const corner = x >= rect.x + rect.w - HANDLE && y >= rect.y + rect.h - HANDLE;
      this.selected = id;
      this.drag = corner
        ? { id, mode: "resize", dx: rect.x, dy: rect.y, before: { ...rect } }
        : { id, mode: "move", dx: x - rect.x, dy: y - rect.y, before: { ...rect } };
      return;
    }
    this.selected = null;
  }

  private applyDrag(x: number, y: number): void {
    const drag = this.drag;
    const item = drag && this.items.get(drag.id);
    if (!drag || !item) return;
    const { rect, aspect } = item;
    this.layoutVersion++;
    if (drag.mode === "move") {
      rect.x = Math.round(x - drag.dx);
      rect.y = Math.round(y - drag.dy);
      return;
    }
    rect.w = Math.max(MIN_SIZE, Math.round(x - drag.dx));
    rect.h = aspect ? rect.w * aspect : Math.max(MIN_SIZE, Math.round(y - drag.dy));
  }

  private toggleHidden(id: string): void {
    const item = this.items.get(id);
    if (!item) return;
    const before = { ...item.rect };
    if (item.rect.hidden) delete item.rect.hidden;
    else item.rect.hidden = true;
    this.record(id, before, item.rect.hidden ? "delete" : "restore");
    this.persist();
    this.notify(item.rect.hidden ? `Deleted ${id} (Del again to restore)` : `Restored ${id}`);
  }

  // Deleted elements can sit beneath visible ones and be impossible to click,
  // so this brings back every deleted element on screen in one step.
  private restoreAll(): void {
    let restored = 0;
    for (const [id, item] of this.items) {
      if (!this.active.has(id) || !item.rect.hidden) continue;
      const before = { ...item.rect };
      delete item.rect.hidden;
      this.record(id, before, "restore");
      restored++;
    }
    this.persist();
    this.notify(restored ? `Restored ${restored} deleted element(s)` : "No deleted elements to restore");
  }

  private reset(id: string): void {
    const item = this.items.get(id);
    if (!item) return;
    const before = { ...item.rect };
    item.rect = { ...item.defaults };
    this.record(id, before, "reset");
    this.persist();
  }

  private snapshot(): Record<string, LayoutRect> {
    const result: Record<string, LayoutRect> = {};
    for (const [id, { rect }] of this.items) result[id] = { ...rect };
    return result;
  }

  private persist(): void {
    this.layoutVersion++;
    this.saved = { ...this.saved, ...this.snapshot() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.saved));
  }

  // Writes every known placement to src/ui/layout.json through the dev server.
  private async save(): Promise<void> {
    const layout = { ...this.shipped, ...this.saved, ...this.snapshot() };
    try {
      const response = await fetch(SAVE_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(layout),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      this.shipped = layout;
      this.notify(`Saved ${Object.keys(layout).length} elements to src/ui/layout.json`);
    } catch (error) {
      console.error("Could not save layout:", error);
      this.notify("Save failed: run the dev server (npm run gallery) and try again");
    }
  }

  private notify(text: string): void {
    this.message = { text, until: performance.now() + MESSAGE_MS };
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
