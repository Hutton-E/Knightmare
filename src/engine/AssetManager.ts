// src/engine/AssetManager.ts
export class AssetManager {
  private images = new Map<string, HTMLImageElement>();
  private audio = new Map<string, HTMLAudioElement>();
  private animations = new Map<string, HTMLImageElement[]>();
  private imageSets = new Map<string, HTMLImageElement[]>();
  private imageFolders = new Map<string, HTMLImageElement[]>();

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

  async loadAnimation(name: string, folder: string) {
    const files = import.meta.glob("../assets/animation/**/*.png", {
      eager: true,
      import: "default",
    });

    const paths = Object.keys(files).filter((path) => path.includes(folder));
    paths.sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (paths.length === 0) {
      throw new Error(`No animation found in '${folder}'`);
    }
    const images = await Promise.all(
      paths.map((path) => this.loadImage(path, files[path] as string)),
    );

    this.animations.set(name, images);
  }

  getAnimation(key: string): HTMLImageElement[] {
    const animation = this.animations.get(key);

    if (!animation) {
      throw new Error(`Animation '${key}' not loaded.`);
    }

    return animation;
  }

  async loadImages(images: Record<string, any>) {
    for (const value of Object.values(images)) {
      if (typeof value === "string") {
        await this.loadImage(value, value);
      } else {
        await this.loadImages(value);
      }
    }
  }

  async loadImageFolder(name: string, folder: string): Promise<void> {
    const files = import.meta.glob("../assets/images/**/*.png", {
      eager: true,
      import: "default",
    });

    const paths = Object.keys(files)
      .filter((path) => path.includes(folder))
      .sort((a, b) => a.localeCompare(b));

    if (paths.length === 0) {
      throw new Error(`No images found in '${folder}'`);
    }

    const images = await Promise.all(
      paths.map((path) => this.loadImage(path, files[path] as string)),
    );

    this.imageFolders.set(name, images);
  }

  getImageFolder(name: string): HTMLImageElement[] {
    const images = this.imageFolders.get(name);

    if (!images) {
      throw new Error(`Image folder '${name}' not loaded.`);
    }

    return images;
  }
}
