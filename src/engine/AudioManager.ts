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
  private masterVolume = 1;
  private channelVolumes = new Map<AudioChannel, number>();=s
  private channels = new Map<AudioChannel, HTMLAudioElement[]>();
  constructor(private assets: AssetManager) {}

  play(sound: AudioDefinition) {}

  stop(sound: AudioDefinition) {}
  pause(sound: AudioDefinition) {}
  fade() {}
  setMasterVolume(volume: number) {}
  setVolume() {}
  stopChannel(channel: AudioChannel);
  setChannelVol(channel: AudioChannel);
}
