//src/engine/AudioManager.ts

import type { AssetManager } from "./AssetManager";

export enum AudioChannel {
  Music,
  Ambience,
  SFX,
  Voice,
  UI,
}

interface AudioDefinition {
  id: string;
  src: string;
  loop?: boolean;
  volume?: number;
}

export class AudioManager {
  constructor(private assets: AssetManager) {}

  play(sound: AudioDefinition): void {
    const audio = this.assets.getAudio(sound.id);
    audio.pause();
    audio.currentTime = 0;

    audio.loop = sound.loop ?? false;
    audio.volume = sound.volume ?? 1;
    void audio.play();
  }

  stop(id: string): void {
    const audio = this.assets.getAudio(id);
    audio.pause();
    audio.currentTime = 0;
  }
}
