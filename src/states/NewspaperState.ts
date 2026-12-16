import { Sounds } from "../assets/audio";
import { Fonts } from "../assets/fonts";
import { NewspaperImage } from "../assets/images";
import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { Button } from "../ui/button";
import { Text } from "../ui/text";

const FADE_DURATION = 2;
const ZOOM_DURATION = 6;
const CONTINUE_DELAY = 5;

export class NewspaperState implements GameState {
  private elapsed = 0;
  private newspaper: HTMLImageElement;
  private continueButton: Button;

  constructor(
    private context: GameContext,
    private onContinue: () => void,
  ) {
    this.newspaper = context.assets.getImage(NewspaperImage.id);
    this.continueButton = new Button(
      Text.newspaper.continue,
      context.renderer.width / 2,
      context.renderer.height - 30,
      `28px ${Fonts.fnaf.family}`,
      onContinue,
      { width: 460, height: 50 },
    );
  }

  enter(): void {
    this.elapsed = 0;
    this.context.audio.stop(Sounds.menu.mainMusic.id);
    this.context.audio.stop(Sounds.menu.staticWave.id);
  }

  exit(): void {}

  update(dt: number): void {
    this.elapsed += dt;
    if (this.elapsed >= CONTINUE_DELAY) {
      const { renderer, input, audio } = this.context;
      if (input.wasAnyKeyPressed()) {
        this.onContinue();
        audio.play(Sounds.ui.click);
        return;
      }
      this.continueButton.update(renderer, input, audio);
    }
  }

  render(): void {
    const { renderer } = this.context;
    renderer.clear();

    const progress = Math.min(this.elapsed / ZOOM_DURATION, 1);
    const scale =
      Math.max(
        renderer.width / this.newspaper.width,
        renderer.height / this.newspaper.height,
      ) *
      (0.95 + 0.06 * progress);
    const width = this.newspaper.width * scale;
    const height = this.newspaper.height * scale;
    renderer.draw(
      this.newspaper,
      (renderer.width - width) / 2,
      (renderer.height - height) / 2,
      width,
      height,
      Math.min(this.elapsed / FADE_DURATION, 1),
      -Math.PI / 20,
    );

    if (this.elapsed >= CONTINUE_DELAY) {
      this.continueButton.render(renderer, "black", "black");
    }
  }
}
