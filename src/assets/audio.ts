// src/assets/audio.ts
import { AudioChannel } from "../engine/AudioManager";

export const Sounds = {
  office: {
    cameraFlip: {
      id: "cameraFlip",
      src: "/audio/blip3.wav",
      channel: AudioChannel.SFX,
      loop: false,
      volume: 0.5,
    },
  },
  ui: {
    click: {
      id: "click",
      src: "/audio/error.wav",
      channel: AudioChannel.UI,
      loop: false,
      volume: 0.35,
    },
  },
  menu: {
    mainMusic: {
      id: "dark_music",
      src: "/audio/darkness_music.wav",
      channel: AudioChannel.Music,
      loop: true,
      volume: 0.5,
    },
    staticWave: {
      id: "tv_static",
      src: "/audio/static2.wav",
      channel: AudioChannel.Ambience,
      loop: true,
      volume: 0.5,
    },
  },
} as const;
