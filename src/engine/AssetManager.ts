// src/engine/AssetManager.ts
export class AssetManager {
  private images = new Map<string, HTMLImageElement>();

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
  getAudio(key: string): HTMLAudioElement {}

  loadAudio(key: string, src: string): Promise<HTMLAudioElement> {}
}
