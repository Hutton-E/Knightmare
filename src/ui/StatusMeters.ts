import { Fonts } from "../assets/fonts";
import { PowerBarImages, SanityBarImages } from "../assets/images";
import type { GameContext } from "../engine/GameContext";
import { layoutEditor, type LayoutRect } from "./layoutEditor";

const MARGIN = 24;
// Source art is tiny (103x32 and 133x30), so it is drawn at 2x by default.
const SCALE = 2;
const BAR_STEP = 20;
const PERCENT_GAP = 16;
const PERCENT_DEFAULT_SIZE = { w: 110, h: 40 };

interface Levels {
  power: number;
  sanity: number;
}

type BarImages = typeof PowerBarImages | typeof SanityBarImages;

// Power meter in the bottom left, sanity meter in the bottom right, each with
// its percentage on the side facing the middle. The bar drops one step for
// every 20% lost.
export class StatusMeters {
  private power: Map<number, HTMLImageElement>;
  private sanity: Map<number, HTMLImageElement>;

  constructor(
    private context: GameContext,
    private levels: Levels,
  ) {
    const load = (images: BarImages) =>
      new Map(images.map(({ bars, id }) => [bars, context.assets.getImage(id)]));
    this.power = load(PowerBarImages);
    this.sanity = load(SanityBarImages);
  }

  // Registers every element with the layout editor; call before editor input.
  register(): void {
    this.barRect("power meter", this.full(this.power), "left");
    this.barRect("sanity meter", this.full(this.sanity), "right");
    this.percentRect("power percent", "power meter", "right");
    this.percentRect("sanity percent", "sanity meter", "left");
  }

  render(): void {
    this.draw("power", this.power, this.levels.power, "left");
    this.draw("sanity", this.sanity, this.levels.sanity, "right");
  }

  private draw(name: "power" | "sanity", bars: Map<number, HTMLImageElement>, level: number, side: "left" | "right"): void {
    const { renderer } = this.context;
    const percent = Math.round(Math.min(1, Math.max(0, level)) * 100);
    const count = Math.min(bars.size, Math.max(1, Math.ceil(percent / BAR_STEP)));
    const image = bars.get(count) ?? this.full(bars);
    const rect = this.barRect(`${name} meter`, image, side);
    if (!rect.hidden) renderer.draw(image, rect.x, rect.y, rect.w, rect.h);

    const text = this.percentRect(`${name} percent`, `${name} meter`, side === "left" ? "right" : "left");
    if (text.hidden) return;
    const size = Math.round(text.h * 0.8);
    renderer.drawText(`${percent}%`, text.x + text.w / 2, text.y + text.h / 2 + size * 0.35, {
      align: "center",
      font: `${size}px ${Fonts.fnaf.family}`,
    });
  }

  private full(bars: Map<number, HTMLImageElement>): HTMLImageElement {
    return bars.get(bars.size) as HTMLImageElement;
  }

  // All bar images share one size, so the rect is the same at every level.
  private barRect(id: string, image: HTMLImageElement, side: "left" | "right"): LayoutRect {
    const { renderer } = this.context;
    const w = image.width * SCALE;
    const h = image.height * SCALE;
    const x = side === "left" ? MARGIN : renderer.width - MARGIN - w;
    return layoutEditor.rect(id, { x, y: renderer.height - MARGIN - h, w, h }, image.height / image.width);
  }

  // Defaults beside the bar's current default spot, vertically centred on it.
  private percentRect(id: string, barId: string, side: "left" | "right"): LayoutRect {
    const bar = layoutEditor.peek(barId, { x: 0, y: 0, w: 0, h: 0 });
    const { w, h } = PERCENT_DEFAULT_SIZE;
    const x = side === "right" ? bar.x + bar.w + PERCENT_GAP : bar.x - PERCENT_GAP - w;
    return layoutEditor.rect(id, { x, y: bar.y + (bar.h - h) / 2, w, h });
  }
}
