import { Fonts } from "../assets/fonts";
import { SeamannBottomFloorImage, SeamannTopFloorImage } from "../assets/images";
import type { GameContext } from "../engine/GameContext";
import { Button } from "./button";
import { layoutEditor } from "./layoutEditor";

// The bottom floor image has a stray white line along its last pixel rows.
const CROPPED_BOTTOM_ROWS = 2;
const ACTIVE_COLOR = "#FFD700";
const TAB_LABELS = ["Floor 1", "Floor 2"];
const TAB_DEFAULTS = [
  { x: 800, y: 124, w: 150, h: 44 },
  { x: 970, y: 124, w: 150, h: 44 },
];
const MAP_DEFAULT = { x: 736, y: 180, w: 448, h: 0 };

export class CameraMap {
  private floors: HTMLImageElement[];
  private floor = 0;

  constructor(private context: GameContext) {
    // Floor 1 is the bottom floor, Floor 2 is the top floor.
    this.floors = [
      context.assets.getImage(SeamannBottomFloorImage.id),
      context.assets.getImage(SeamannTopFloorImage.id),
    ];
  }

  reset(): void {
    this.floor = 0;
  }

  update(): void {
    const { renderer, input, audio } = this.context;
    this.mapRect();
    const tabs = this.tabs();
    layoutEditor.update(input);
    if (layoutEditor.isEditing()) return;
    tabs.forEach(({ button }) => button.update(renderer, input, audio));
  }

  render(): void {
    const { renderer } = this.context;
    const image = this.floors[this.floor];
    const rect = this.mapRect();
    renderer.drawImageRegion(
      image,
      0,
      0,
      image.width,
      this.sourceHeight(image),
      rect.x,
      rect.y,
      rect.w,
      rect.h,
    );
    this.tabs().forEach(({ button }, index) =>
      button.render(renderer, index === this.floor ? ACTIVE_COLOR : "white"),
    );
    layoutEditor.render(renderer);
  }

  private sourceHeight(image: HTMLImageElement): number {
    return image.height - CROPPED_BOTTOM_ROWS;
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
  private tabs() {
    return TAB_LABELS.map((label, index) => {
      const rect = layoutEditor.rect(`tab ${label}`, TAB_DEFAULTS[index]);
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
      return { button };
    });
  }
}
