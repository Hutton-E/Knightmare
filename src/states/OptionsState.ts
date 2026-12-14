import { Sounds } from "../assets/audio";
import { Fonts } from "../assets/fonts";
import { AudioChannel } from "../engine/AudioManager";
import type { VolumeChannel } from "../engine/AudioManager";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import type { Renderer } from "../engine/Renderer";
import { Button } from "../ui/button";
import { Text } from "../ui/text";
import { MenuState } from "./MenuState";

const CHANNELS: { channel: VolumeChannel; label: string }[] = [
  { channel: "master", label: Text.options.master },
  { channel: AudioChannel.Music, label: Text.options.music },
  { channel: AudioChannel.Ambience, label: Text.options.ambience },
  { channel: AudioChannel.SFX, label: Text.options.sfx },
  { channel: AudioChannel.Voice, label: Text.options.voice },
  { channel: AudioChannel.UI, label: Text.options.ui },
];

const TABS = [
  Text.options.sound,
  Text.options.video,
  Text.options.graphics,
  Text.options.controls,
  Text.options.extras,
] as const;
type Tab = (typeof TABS)[number];

interface TextBounds {
  width: number;
  ascent: number;
  descent: number;
}

function measure(
  renderer: Renderer,
  texts: readonly string[],
  font: string,
): TextBounds {
  return texts.reduce<TextBounds>(
    (bounds, text) => {
      const metrics = renderer.measureText(text, font);
      return {
        width: Math.max(bounds.width, metrics.width),
        ascent: Math.max(bounds.ascent, metrics.actualBoundingBoxAscent),
        descent: Math.max(bounds.descent, metrics.actualBoundingBoxDescent),
      };
    },
    { width: 0, ascent: 0, descent: 0 },
  );
}

export class OptionsState implements GameState {
  private activeTab: Tab = Text.options.sound;
  private tabs: { tab: Tab; button: Button }[] = [];
  private soundButtons: Button[] = [];
  private backButton!: Button;
  private layout!: {
    width: number;
    height: number;
    titleFont: string;
    bodyFont: string;
    titleY: number;
    labelX: number;
    valueX: number;
    rowYs: number[];
    placeholderY: number;
  };

  constructor(private context: GameContext) {
    this.updateLayout();
  }

  enter(): void {
    this.context.audio.play(Sounds.menu.mainMusic);
    this.context.audio.play(Sounds.menu.staticWave);
  }

  exit(): void {
    this.context.audio.stop(Sounds.menu.mainMusic.id);
    this.context.audio.stop(Sounds.menu.staticWave.id);
  }

  update(): void {
    if (this.context.input.wasPressed("Escape")) {
      this.back();
      return;
    }

    this.updateLayout();
    const { renderer, input, audio } = this.context;
    for (const { button } of this.tabs) {
      button.update(renderer, input, audio);
    }
    if (this.activeTab === Text.options.sound) {
      for (const button of this.soundButtons) {
        button.update(renderer, input, audio);
      }
    }
    this.backButton.update(renderer, input, audio);
  }

  render(): void {
    const { renderer, audio } = this.context;
    const { titleFont, bodyFont, titleY, labelX, valueX, rowYs, placeholderY } =
      this.layout;
    renderer.clear();
    renderer.drawText(Text.menu.ui.options, renderer.width / 2, titleY, {
      align: "center",
      font: titleFont,
    });
    for (const { tab, button } of this.tabs) {
      button.render(renderer, tab === this.activeTab ? "#FFD700" : "white");
    }

    if (this.activeTab === Text.options.sound) {
      CHANNELS.forEach(({ channel, label }, index) => {
        renderer.drawText(label, labelX, rowYs[index], { font: bodyFont });
        renderer.drawText(
          `${Math.round(audio.getVolume(channel) * 100)}%`,
          valueX,
          rowYs[index],
          { align: "center", font: bodyFont },
        );
      });
      for (const button of this.soundButtons) {
        button.render(renderer);
      }
    } else {
      renderer.drawText(
        Text.menu.ui.comingSoon,
        renderer.width / 2,
        placeholderY,
        { align: "center", font: bodyFont },
      );
    }
    this.backButton.render(renderer);
  }

  private updateLayout(): void {
    const { renderer } = this.context;
    if (
      this.layout?.width === renderer.width &&
      this.layout.height === renderer.height
    ) {
      return;
    }

    let scale = 1;
    let titleFont = "";
    let bodyFont = "";
    let tabFont = "";
    let title!: TextBounds;
    let body!: TextBounds;
    let tabs!: TextBounds[];
    let labelWidth = 0;
    let valueWidth = 0;
    let tabHeight = 0;
    let rowHeight = 0;
    let backHeight = 0;
    let contentHeight = 0;

    // Measure again after scaling so unusual font metrics still fit the canvas.
    for (let attempt = 0; attempt < 8; attempt++) {
      titleFont = `${Text.menu.largeSize * scale}px ${Fonts.fnaf.family}`;
      bodyFont = `${Text.menu.medSize * scale}px ${Fonts.fnaf.family}`;
      tabFont = `${28 * scale}px ${Fonts.fnaf.family}`;
      title = measure(renderer, [Text.menu.ui.options], titleFont);
      body = measure(
        renderer,
        [
          ...CHANNELS.map(({ label }) => label),
          "100%",
          "-",
          "+",
          Text.menu.ui.back,
          Text.menu.ui.comingSoon,
        ],
        bodyFont,
      );
      tabs = TABS.map((tab) => measure(renderer, [tab], tabFont));
      labelWidth = measure(
        renderer,
        CHANNELS.map(({ label }) => label),
        bodyFont,
      ).width;
      valueWidth = measure(renderer, ["100%"], bodyFont).width;
      tabHeight = Math.max(
        50 * scale,
        ...tabs.map((tab) => tab.ascent + tab.descent),
      );
      rowHeight = Math.max(60 * scale, body.ascent + body.descent);
      backHeight = Math.max(60 * scale, body.ascent + body.descent);
      contentHeight =
        title.ascent + title.descent + 20 * scale + tabHeight + 20 * scale +
        CHANNELS.length * rowHeight + 20 * scale + backHeight;
      const tabsWidth = tabs.reduce(
        (sum, tab) => sum + Math.max(tab.width + 24 * scale, 60 * scale),
        0,
      );
      const soundWidth =
        labelWidth + 32 * scale + 80 * scale + valueWidth + 32 * scale + 80 * scale;
      const contentWidth = Math.max(title.width, tabsWidth, soundWidth, body.width);
      const fit = Math.min(
        1,
        (renderer.width - 48) / contentWidth,
        (renderer.height - 48) / contentHeight,
      );
      if (fit >= 1 || attempt === 7) break;
      scale *= fit * 0.99;
    }

    const centeredBaseline = (top: number, height: number, bounds: TextBounds) =>
      top + (height - bounds.ascent - bounds.descent) / 2 + bounds.ascent;
    const top = (renderer.height - contentHeight) / 2;
    const titleY = top + title.ascent;
    const tabTop = top + title.ascent + title.descent + 20 * scale;
    const rowsTop = tabTop + tabHeight + 20 * scale;
    const backTop = rowsTop + CHANNELS.length * rowHeight + 20 * scale;
    const tabWidths = tabs.map((tab) => Math.max(tab.width + 24 * scale, 60 * scale));
    let tabX = (renderer.width - tabWidths.reduce((sum, width) => sum + width, 0)) / 2;
    this.tabs = TABS.map((tab, index) => {
      const width = tabWidths[index];
      const x = tabX + width / 2;
      tabX += width;
      return {
        tab,
        button: new Button(
          tab,
          x,
          centeredBaseline(tabTop, tabHeight, tabs[index]),
          tabFont,
          () => {
            this.activeTab = tab;
          },
          { width, height: tabHeight, centerY: tabTop + tabHeight / 2 },
        ),
      };
    });

    const soundWidth =
      labelWidth + 32 * scale + 80 * scale + valueWidth + 32 * scale + 80 * scale;
    const labelX = (renderer.width - soundWidth) / 2;
    const minusX = labelX + labelWidth + 32 * scale + 40 * scale;
    const valueX = minusX + 40 * scale + valueWidth / 2;
    const plusX = valueX + valueWidth / 2 + 32 * scale + 40 * scale;
    const rowYs = CHANNELS.map((_, index) =>
      centeredBaseline(rowsTop + index * rowHeight, rowHeight, body),
    );
    this.soundButtons = CHANNELS.flatMap(({ channel }, index) => [
      new Button("-", minusX, rowYs[index], bodyFont, () => this.adjustVolume(channel, -1), {
        width: 80 * scale,
        height: rowHeight,
        centerY: rowsTop + (index + 0.5) * rowHeight,
      }),
      new Button("+", plusX, rowYs[index], bodyFont, () => this.adjustVolume(channel, 1), {
        width: 80 * scale,
        height: rowHeight,
        centerY: rowsTop + (index + 0.5) * rowHeight,
      }),
    ]);
    this.backButton = new Button(
      Text.menu.ui.back,
      renderer.width / 2,
      centeredBaseline(backTop, backHeight, body),
      bodyFont,
      () => this.back(),
      { width: 120 * scale, height: backHeight, centerY: backTop + backHeight / 2 },
    );
    this.layout = {
      width: renderer.width,
      height: renderer.height,
      titleFont,
      bodyFont,
      titleY,
      labelX,
      valueX,
      rowYs,
      placeholderY: centeredBaseline(rowsTop, CHANNELS.length * rowHeight, body),
    };
  }

  private adjustVolume(channel: VolumeChannel, direction: number): void {
    const current = Math.round(this.context.audio.getVolume(channel) * 10);
    const next = Math.max(0, Math.min(10, current + direction)) / 10;
    this.context.audio.setVolume(channel, next);
  }

  private back(): void {
    this.context.changeState(new MenuState(this.context));
  }
}
