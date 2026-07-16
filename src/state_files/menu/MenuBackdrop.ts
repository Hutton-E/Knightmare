import { Images } from "../../assets/images";
import { AssetManager } from "../../engine/AssetManager";
import { Renderer } from "../../engine/Renderer";

export class MenuBackdrop {
  private static readonly NO_ENDO = 0;
  private static readonly HALF_ENDO = 1;
  private static readonly FULL_ENDO = 2;

  private glitchTimer = 0;
  private glitchHold = 0.08;
  private nextGlitch = 3;

  private current = MenuBackdrop.NO_ENDO;

  private images: Record<string, HTMLImageElement>;

  constructor(assets: AssetManager) {
    const loaded = assets.getImageFolder("menuBackdrop");

    this.images = {
      no_endo: loaded.find((img) => img.src.includes("no_endo"))!,
      half_endo: loaded.find((img) => img.src.includes("half_endo"))!,
      full_endo: loaded.find((img) => img.src.includes("full_endo"))!,
    };
  }

  update(dt: number) {
    this.glitchTimer += dt;

    // Remove endo after flash
    if (
      this.current !== MenuBackdrop.NO_ENDO &&
      this.glitchTimer >= this.glitchHold
    ) {
      this.current = MenuBackdrop.NO_ENDO;
      this.glitchTimer = 0;
      this.nextGlitch = Math.random() * 3 + 1;
      return;
    }

    // Trigger new glitch
    if (
      this.current === MenuBackdrop.NO_ENDO &&
      this.glitchTimer >= this.nextGlitch
    ) {
      this.glitchTimer = 0;
      this.glitchHold = Math.random() * 0.12 * 0.04;
      const roll = Math.random();

      if (roll < 0.9) {
        this.current = MenuBackdrop.HALF_ENDO;
      } else {
        this.current = MenuBackdrop.FULL_ENDO;
      }
    }
  }

  render(renderer: Renderer) {
    let image: HTMLImageElement;

    switch (this.current) {
      case MenuBackdrop.HALF_ENDO:
        image = this.images.half_endo;
        break;

      case MenuBackdrop.FULL_ENDO:
        image = this.images.full_endo;
        break;

      default:
        image = this.images.no_endo;
    }

    renderer.draw(
      image,
      0,
      0,
      renderer.width,
      renderer.height,
      Images.menuBackdrop.opacity,
    );
  }
}
