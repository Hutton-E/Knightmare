//src/engine/AudioManager.ts

import type { AssetManager } from "./AssetManager";

export enum AudioChannel {
  Music = "music",
  Ambience = "ambience",
  SFX = "sfx",
  Voice = "voice",
  UI = "ui",
}

interface AudioDefinition {
  id: string;
  src: string;
  channel: AudioChannel;
  loop?: boolean;
  volume?: number;
}

export type VolumeChannel = "master" | AudioChannel;

const STORAGE_KEY = "knightmare.soundVolumes";
const DEFAULT_VOLUMES: Record<VolumeChannel, number> = {
  master: 1,
  [AudioChannel.Music]: 1,
  [AudioChannel.Ambience]: 1,
  [AudioChannel.SFX]: 1,
  [AudioChannel.Voice]: 1,
  [AudioChannel.UI]: 1,
};

export class AudioManager {
  private volumes = { ...DEFAULT_VOLUMES };
  private sounds = new Map<string, AudioDefinition>();

  constructor(private assets: AssetManager) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const values: unknown = JSON.parse(saved);
        if (typeof values === "object" && values !== null) {
          for (const channel of Object.keys(this.volumes) as VolumeChannel[]) {
            if (channel in values) {
              const value = values[channel as keyof typeof values];
              if (
                typeof value === "number" &&
                Number.isFinite(value) &&
                value >= 0 &&
                value <= 1
              ) {
                this.volumes[channel] = value;
              }
            }
          }
        }
      }
    } catch (error) {
      console.warn("Could not load sound settings:", error);
    }
  }

  getVolume(channel: VolumeChannel): number {
    return this.volumes[channel];
  }

  setVolume(channel: VolumeChannel, volume: number): void {
    if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
      throw new RangeError("Volume must be between 0 and 1.");
    }

    this.volumes[channel] = volume;
    for (const sound of this.sounds.values()) {
      this.updateVolume(sound);
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.volumes));
    } catch (error) {
      console.warn("Could not save sound settings:", error);
    }
  }

  play(
    sound: AudioDefinition,
    { restart = true }: { restart?: boolean } = {},
  ): void {
    const audio = this.assets.getAudio(sound.id);
    audio.loop = sound.loop ?? false;
    this.sounds.set(sound.id, sound);
    this.updateVolume(sound);

    if (!restart && !audio.paused) {
      return;
    }

    audio.pause();
    audio.currentTime = 0;
    void audio.play();
  }

  private updateVolume(sound: AudioDefinition): void {
    const audio = this.assets.getAudio(sound.id);
    audio.volume =
      (sound.volume ?? 1) * this.volumes.master * this.volumes[sound.channel];
  }

  stop(id: string): void {
    const audio = this.assets.getAudio(id);
    audio.pause();
    audio.currentTime = 0;
  }
}
