// src/assets/audio.ts
export const Sounds = {
  ui: {
    click: {
      id: "click",
      src: "/audio/error.wav",
      loop: false,
      volume: 0.35,
    },
  },
  menu: {
    mainMusic: {
      id: "dark_music",
      src: "/audio/darkness_music.wav",
      loop: true,
      volume: 0.5,
    },
    staticWave: {
      id: "tv_static",
      src: "/audio/static2.wav",
      loop: true,
      volume: 0.5,
    },
  },
} as const;
