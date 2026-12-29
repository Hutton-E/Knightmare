import type { KnightAI } from "../ai/KnightAI";
import { Fonts } from "../assets/fonts";
import { SeamannBottomFloorImage, SeamannTopFloorImage } from "../assets/images";
import { Animation, StaticFlicker } from "../engine/Animation";
import { PrescaledCache } from "../engine/PrescaledCache";
import { Animations, CameraPanTuning, CameraStatic } from "../assets/animationFrames";
import type { GameContext } from "../engine/GameContext";
import { Button } from "./button";
import { CameraButtons } from "./CameraButtons";
import { CameraPanControls } from "./CameraPanControls";
import { KnightDebug } from "./KnightDebug";
import { layoutEditor, type LayoutRect } from "./layoutEditor";

// The bottom floor image has a stray white line along its last pixel rows.
const CROPPED_BOTTOM_ROWS = 2;
const ACTIVE_COLOR = "#FFD700";
const TAB_LABELS = ["Floor 1", "Floor 2"];
const TAB_IDS = TAB_LABELS.map((label) => `tab ${label}`);
const TAB_DEFAULTS = [
  { x: 800, y: 124, w: 150, h: 44 },
  { x: 970, y: 124, w: 150, h: 44 },
];
const PROMPT_TEXT = "Press a camera to view its feed";
const PROMPT_FONT_SIZE = 32;
const PROMPT_MAX_WIDTH = 0.9;
const VIEWPORT_DEFAULT = { x: 40, y: 150, w: 640, h: 400 };
const MAP_DEFAULT = { x: 736, y: 180, w: 448, h: 0 };

export class CameraMap {
  private floors: HTMLImageElement[];
  private floor = 0;
  private cameraButtons: CameraButtons;
  private staticAnimation: Animation;
  private staticFlicker = new StaticFlicker();
  private blip: Animation;
  private blipPlaying = false;
  private panControls: CameraPanControls;
  private lastSelection: string | null = null;
  private lastKnightView = "";
  private prescaled: PrescaledCache;
  private tabCache: { button: Button; hidden: boolean; x: number; y: number; w: number; h: number }[] = [];
  private promptCache = { width: -1, size: 0, font: "" };

  constructor(
    private context: GameContext,
    private knight: KnightAI,
    private knightDebug: KnightDebug,
  ) {
    this.staticAnimation = new Animation(
      context.assets.getAnimation("menuStatic"),
      Animations.menuStatic.fps,
      Animations.menuStatic.loop,
    );
    this.blip = new Animation(
      context.assets.getAnimation("menuBlips"),
      CameraStatic.blip.fps,
      false,
    );
    this.prescaled = new PrescaledCache(context.renderer);
    this.cameraButtons = new CameraButtons(context);
    this.panControls = new CameraPanControls(context);
    // Floor 1 is the bottom floor, Floor 2 is the top floor.
    this.floors = [
      context.assets.getImage(SeamannBottomFloorImage.id),
      context.assets.getImage(SeamannTopFloorImage.id),
    ];
  }

  // The camera node being watched, for the knight AI to react to.
  selectedNode(): string | null {
    return this.cameraButtons.selectedNode();
  }

  visibleNodes(): string[] {
    return this.cameraButtons.visibleNodes();
  }

  reset(): void {
    this.floor = 0;
    this.cameraButtons.reset();
    this.lastSelection = null;
    this.lastKnightView = "";
    this.blipPlaying = false;
    this.panControls.reset();
  }

  // Registers this view's elements with the layout editor; the owning screen
  // calls it each frame between layoutEditor.beginFrame() and update().
  register(): void {
    // Registered first so it sits beneath the map and buttons when dragging.
    this.viewportRect();
    this.mapRect();
    this.tabs();
    this.cameraButtons.register(this.floor);
    this.panControls.register();
  }

  update(dt: number): void {
    const { renderer, input, audio } = this.context;
    const tabs = this.tabs();
    this.staticAnimation.update(dt);
    this.staticFlicker.update(dt);
    this.panControls.update(dt);
    if (this.blipPlaying) {
      this.blip.update(dt);
      if (this.blip.isFinished()) this.blipPlaying = false;
    }
    if (layoutEditor.isEditing()) return;
    this.cameraButtons.update(this.floor);
    const selection = this.cameraButtons.selectionKey();
    if (selection !== this.lastSelection) {
      this.lastSelection = selection;
      this.staticFlicker.burst();
      this.panControls.reset();
      this.lastKnightView = this.knightViewKey();
      if (selection) this.playBlip();
    } else if (selection) {
      // The knight arriving, leaving or stepping closer on the watched camera
      // glitches the feed like a camera change does.
      const knightView = this.knightViewKey();
      if (knightView !== this.lastKnightView) {
        this.lastKnightView = knightView;
        this.staticFlicker.burst();
        this.playBlip();
      }
    }
    tabs.forEach(({ button, hidden }) => {
      if (!hidden) button.update(renderer, input, audio);
    });
  }

  private playBlip(): void {
    this.blip.reset();
    this.blipPlaying = true;
  }

  // Identifies what the selected camera shows of the knight: nothing, or his nth appearance.
  private knightViewKey(): string {
    const here = this.knight.node === this.cameraButtons.selectedNode();
    return here ? `knight:${this.knight.visitCount()}` : "empty";
  }

  render(): void {
    const { renderer } = this.context;
    const image = this.floors[this.floor];
    const viewport = this.viewportRect();
    if (!viewport.hidden) {
      const knightHere = this.knight.node === this.cameraButtons.selectedNode();
      const knightView = knightHere ? this.cameraButtons.selectedKnightView(this.knight.visitCount()) : null;
      const view = knightView ?? this.cameraButtons.selectedView();
      if (!this.cameraButtons.isSelected()) this.drawPrompt(viewport);
      if (view) {
        this.drawCover(view, viewport, 1, this.panControls.getPosition(), CameraPanTuning.feedZoom);
      }
      if (this.cameraButtons.isSelected()) {
        this.drawOverlay(this.staticAnimation.getFrame(), viewport, this.staticFlicker.getOpacity());
      }
      if (knightHere && !knightView) this.drawKnightPlaceholder(viewport);
      if (this.blipPlaying) {
        this.drawOverlay(this.blip.getFrame(), viewport, CameraStatic.blip.opacity);
      }
      renderer.drawRectangle(viewport.x, viewport.y, viewport.w, viewport.h, "white");
    }
    const rect = this.mapRect();
    if (!rect.hidden) {
      const sourceHeight = this.sourceHeight(image);
      const map = this.prescaled.get(image, rect.w, rect.h, (ctx, w, h) => {
        ctx.drawImage(image, 0, 0, image.width, sourceHeight, 0, 0, w, h);
      });
      renderer.draw(map, rect.x, rect.y, rect.w, rect.h);
    }
    this.tabs().forEach(({ button, hidden }, index) => {
      if (!hidden) button.render(renderer, index === this.floor ? ACTIVE_COLOR : "white");
    });
    this.cameraButtons.render(this.floor, this.knight.node);
    this.panControls.render();
    this.knightDebug.render(this.floor, (floor, label) => this.cameraButtons.centerOf(floor, label));
  }

  // Stand-in for cameras that have no knight art yet.
  private drawKnightPlaceholder(rect: LayoutRect): void {
    const { renderer } = this.context;
    renderer.fillRectangle(rect.x, rect.y + rect.h - 70, rect.w, 50, "#800000", 0.55);
    renderer.drawText(`KNIGHT (${this.knight.stage()})`, rect.x + rect.w / 2, rect.y + rect.h - 34, {
      align: "center",
      font: `32px ${Fonts.fnaf.family}`,
    });
  }

  // Centred in the viewport; shrinks if the viewport is too narrow for it.
  private drawPrompt(rect: LayoutRect): void {
    const { renderer } = this.context;
    if (this.promptCache.width !== rect.w) {
      const family = Fonts.fnaf.family;
      const width = renderer.measureText(PROMPT_TEXT, `${PROMPT_FONT_SIZE}px ${family}`).width;
      const size = Math.floor(Math.min(PROMPT_FONT_SIZE, (PROMPT_FONT_SIZE * rect.w * PROMPT_MAX_WIDTH) / width));
      this.promptCache = { width: rect.w, size, font: `${size}px ${family}` };
    }
    const { size, font } = this.promptCache;
    renderer.drawText(PROMPT_TEXT, rect.x + rect.w / 2, rect.y + rect.h / 2 + size * 0.35, {
      align: "center",
      font,
    });
  }

  // A full-frame effect (static, blip) stretched over the viewport. It is
  // scaled to the viewport once and then drawn 1:1.
  private drawOverlay(image: HTMLImageElement, rect: LayoutRect, opacity: number): void {
    const frame = this.prescaled.get(image, rect.w, rect.h, (ctx, w, h) => {
      const scale = Math.max(w / image.width, h / image.height);
      const sw = w / scale;
      const sh = h / scale;
      ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh, 0, 0, w, h);
    });
    this.context.renderer.draw(frame, rect.x, rect.y, rect.w, rect.h, opacity);
  }

  // Fills the viewport without distorting the image, cropping any overflow.
  // pan picks which horizontal slice of the overflow is visible; zoom > 1
  // magnifies the image so there is overflow to pan across.
  private drawCover(image: HTMLImageElement, rect: LayoutRect, opacity = 1, pan = 0.5, zoom = 1): void {
    const scale = zoom * Math.max(rect.w / image.width, rect.h / image.height);
    const sw = rect.w / scale;
    const sh = rect.h / scale;
    this.context.renderer.drawImageRegion(
      image,
      (image.width - sw) * pan,
      (image.height - sh) / 2,
      sw,
      sh,
      rect.x,
      rect.y,
      rect.w,
      rect.h,
      opacity,
    );
  }

  private sourceHeight(image: HTMLImageElement): number {
    return image.height - CROPPED_BOTTOM_ROWS;
  }

  // Where the selected camera's image will appear.
  private viewportRect() {
    return layoutEditor.rect("camera viewport", VIEWPORT_DEFAULT);
  }

  private mapRect() {
    const image = this.floors[this.floor];
    return layoutEditor.rect(
      "map",
      MAP_DEFAULT,
      this.sourceHeight(image) / image.width,
    );
  }

  // Tab text size follows the box height, so resizing the box resizes the text.
  // Layout rects are read every frame to keep them registered with the editor;
  // a tab's button is only rebuilt when its rect changes.
  private tabs() {
    TAB_LABELS.forEach((label, index) => {
      const rect = layoutEditor.rect(TAB_IDS[index], TAB_DEFAULTS[index]);
      const cached = this.tabCache[index];
      if (cached && cached.x === rect.x && cached.y === rect.y && cached.w === rect.w && cached.h === rect.h) {
        cached.hidden = !!rect.hidden;
        return;
      }
      const fontSize = Math.round(rect.h * 0.55);
      const centerY = rect.y + rect.h / 2;
      const button = new Button(
        label,
        rect.x + rect.w / 2,
        centerY + fontSize * 0.35,
        `${fontSize}px ${Fonts.fnaf.family}`,
        () => { this.floor = index; },
        { width: rect.w, height: rect.h, centerY },
      );
      this.tabCache[index] = { button, hidden: !!rect.hidden, x: rect.x, y: rect.y, w: rect.w, h: rect.h };
    });
    return this.tabCache;
  }
}
