// src/engine/AssetManager.ts
export class AssetManager {
  private images = new Map<string, HTMLImageElement>();
  private audio = new Map<string, HTMLAudioElement>();

  loadImage(key: string, src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(key, img);
        resolve(img);
      };
      img.onerror = () => reject(new Error(`Failed to load image: ${src}`));
      img.src = src;
    });
  }

  getImage(key: string): HTMLImageElement {
    const img = this.images.get(key);
    if (!img) {
      throw new Error(`Image not loaded before use: ${key}`);
    }
    return img;
  }

  async loadFont(family: string, src: string): Promise<void> {
    const font = new FontFace(family, `url(${src})`);
    await font.load();
    document.fonts.add(font);
  }
  getAudio(key: string): HTMLAudioElement {
    const sound = this.audio.get(key);
    if (!sound) {
      throw new Error(`Audio not loaded before use: ${key}`);
    }
    return sound;
  }

  loadAudio(key: string, src: string): Promise<HTMLAudioElement> {
    return new Promise((resolve, reject) => {
      const sound = new Audio();
      sound.src = src;
      sound.oncanplaythrough = () => {
        this.audio.set(key, sound);
        resolve(sound);
      };

      sound.onerror = () => {
        reject(new Error(`Failed to load ${src}`));
      };
      sound.load();
    });
  }
}
