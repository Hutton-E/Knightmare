import { Sounds } from "../assets/audio";
import { Fonts } from "../assets/fonts";
import { AudioChannel } from "../engine/AudioManager";
import type { VolumeChannel } from "../engine/AudioManager";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { FRAME_RATES, RESOLUTION_SCALES } from "../engine/GraphicsSettings";
import type { Renderer } from "../engine/Renderer";
import { Button } from "../ui/button";
import { createBackButton } from "../ui/backButton";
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

interface GraphicsRow {
  label: string;
  // Display text of every choice, lowest quality first.
  choices: readonly string[];
  current: (context: GameContext) => number;
  choose: (context: GameContext, index: number) => void;
}

const GRAPHICS_ROWS: GraphicsRow[] = [
  {
    label: Text.options.frameRate,
    choices: FRAME_RATES.map((rate) => (rate === 0 ? Text.options.unlimited : `${rate} ${Text.options.fps}`)),
    current: ({ graphics }) => FRAME_RATES.indexOf(graphics.frameRate),
    choose: ({ graphics }, index) => graphics.setFrameRate(FRAME_RATES[index]),
  },
  {
    label: Text.options.resolution,
    choices: RESOLUTION_SCALES.map((scale) => `${Math.round(scale * 100)}%`),
    current: ({ graphics }) => RESOLUTION_SCALES.indexOf(graphics.resolution),
    choose: ({ graphics }, index) => graphics.setResolution(RESOLUTION_SCALES[index]),
  },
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

// Set when options are shown over a paused game instead of as their own screen.
export interface OptionsOverlay {
  onResume: () => void;
  onQuit: () => void;
}

export class OptionsState implements GameState {
  private activeTab: Tab = Text.options.sound;
  private tabs: { tab: Tab; button: Button }[] = [];
  private soundButtons: Button[] = [];
  private graphicsButtons: Button[] = [];
  private backButton: Button | null = null;
  private resumeButton: Button | null = null;
  private quitButton: Button | null = null;
  private layout!: {
    width: number;
    height: number;
    titleFont: string;
    bodyFont: string;
    titleY: number;
    labelX: number;
    valueX: number;
    rowYs: number[];
    graphicsLabelX: number;
    graphicsValueX: number;
    placeholderY: number;
  };

  constructor(
    private context: GameContext,
    private overlay?: OptionsOverlay,
  ) {
    this.updateLayout();
  }

  enter(): void {
    this.context.audio.play(Sounds.menu.mainMusic, { restart: false });
    this.context.audio.play(Sounds.menu.staticWave, { restart: false });
  }

  exit(): void {}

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
    if (this.activeTab === Text.options.graphics) {
      for (const button of this.graphicsButtons) {
        button.update(renderer, input, audio);
      }
    }
    this.backButton?.update(renderer, input, audio);
    this.resumeButton?.update(renderer, input, audio);
    this.quitButton?.update(renderer, input, audio);
  }

  render(): void {
    const { renderer, audio } = this.context;
    const {
      titleFont, bodyFont, titleY, labelX, valueX, rowYs, placeholderY, graphicsLabelX, graphicsValueX,
    } = this.layout;
    if (this.overlay) renderer.fillRectangle(0, 0, renderer.width, renderer.height, "#000000", 0.85);
    else renderer.clear();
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
    } else if (this.activeTab === Text.options.graphics) {
      GRAPHICS_ROWS.forEach((row, index) => {
        renderer.drawText(row.label, graphicsLabelX, rowYs[index], { font: bodyFont });
        renderer.drawText(row.choices[row.current(this.context)], graphicsValueX, rowYs[index], {
          align: "center",
          font: bodyFont,
        });
      });
      for (const button of this.graphicsButtons) {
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
    this.backButton?.render(renderer);
    this.resumeButton?.render(renderer);
    this.quitButton?.render(renderer);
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
    let graphicsLabelWidth = 0;
    let graphicsValueWidth = 0;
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
          Text.menu.ui.resume,
          Text.menu.ui.backToMenu,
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
      graphicsLabelWidth = measure(renderer, GRAPHICS_ROWS.map(({ label }) => label), bodyFont).width;
      graphicsValueWidth = measure(renderer, GRAPHICS_ROWS.flatMap(({ choices }) => choices), bodyFont).width;
      tabHeight = Math.max(
        50 * scale,
        ...tabs.map((tab) => tab.ascent + tab.descent),
      );
      rowHeight = Math.max(60 * scale, body.ascent + body.descent);
      backHeight = Math.max(60 * scale, body.ascent + body.descent);
      contentHeight =
        title.ascent + title.descent + 20 * scale + tabHeight + 20 * scale +
        CHANNELS.length * rowHeight + 20 * scale + backHeight * (this.overlay ? 2 : 1);
      const tabsWidth = tabs.reduce(
        (sum, tab) => sum + Math.max(tab.width + 24 * scale, 60 * scale),
        0,
      );
      const soundWidth =
        labelWidth + 32 * scale + 80 * scale + valueWidth + 32 * scale + 80 * scale;
      const graphicsWidth =
        graphicsLabelWidth + 32 * scale + 80 * scale + graphicsValueWidth + 32 * scale + 80 * scale;
      const contentWidth = Math.max(title.width, tabsWidth, soundWidth, graphicsWidth, body.width);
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
    const graphicsWidth =
      graphicsLabelWidth + 32 * scale + 80 * scale + graphicsValueWidth + 32 * scale + 80 * scale;
    const graphicsLabelX = (renderer.width - graphicsWidth) / 2;
    const previousX = graphicsLabelX + graphicsLabelWidth + 32 * scale + 40 * scale;
    const graphicsValueX = previousX + 40 * scale + graphicsValueWidth / 2;
    const nextX = graphicsValueX + graphicsValueWidth / 2 + 32 * scale + 40 * scale;
    this.graphicsButtons = GRAPHICS_ROWS.flatMap((row, index) => {
      const step = (direction: number) => {
        const last = row.choices.length - 1;
        row.choose(this.context, Math.max(0, Math.min(last, row.current(this.context) + direction)));
      };
      const hit = { width: 80 * scale, height: rowHeight, centerY: rowsTop + (index + 0.5) * rowHeight };
      return [
        new Button("<", previousX, rowYs[index], bodyFont, () => step(-1), hit),
        new Button(">", nextX, rowYs[index], bodyFont, () => step(1), hit),
      ];
    });
    const buttonsTop = rowsTop + CHANNELS.length * rowHeight + 20 * scale;
    const menuButton = (label: string, rowTop: number, onClick: () => void) =>
      new Button(
        label,
        renderer.width / 2,
        centeredBaseline(rowTop, backHeight, body),
        bodyFont,
        onClick,
        { width: body.width + 24 * scale, height: backHeight, centerY: rowTop + backHeight / 2 },
      );
    if (this.overlay) {
      // The paused game's own back button is hidden while this overlay is up.
      this.backButton = null;
      this.resumeButton = menuButton(Text.menu.ui.resume, buttonsTop, this.overlay.onResume);
      this.quitButton = menuButton(Text.menu.ui.backToMenu, buttonsTop + backHeight, this.overlay.onQuit);
    } else {
      this.backButton = createBackButton(() => this.back());
    }
    this.layout = {
      width: renderer.width,
      height: renderer.height,
      titleFont,
      bodyFont,
      titleY,
      labelX,
      valueX,
      rowYs,
      graphicsLabelX,
      graphicsValueX,
      placeholderY: centeredBaseline(rowsTop, CHANNELS.length * rowHeight, body),
    };
  }

  private adjustVolume(channel: VolumeChannel, direction: number): void {
    const current = Math.round(this.context.audio.getVolume(channel) * 10);
    const next = Math.max(0, Math.min(10, current + direction)) / 10;
    this.context.audio.setVolume(channel, next);
  }

  private back(): void {
    if (this.overlay) {
      this.overlay.onResume();
      return;
    }
    this.context.changeState(new MenuState(this.context));
  }
}
