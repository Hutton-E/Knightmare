// src/assets/text.ts

export const Text = {
  warning: {
    lines: [
      "WARNING",
      " ",
      "This game contains flashing lights and sudden loud noises.",
      "",
      "Press SPACE to continue",
    ],
  },
  menu: {
    ui: {
      title: "KNIGHTMARE",
      start: "START",
      options: "OPTIONS",
      quit: "QUIT",
      quitBlocked: "Please close this tab to quit.",
      back: "BACK",
      resume: "RESUME",
      backToMenu: "BACK TO MENU",
      comingSoon: "COMING SOON",
    },
    smallSize: 20,
    medSize: 40,
    largeSize: 75,
  },
  saveSelect: {
    title: "SELECT SAVE",
    slot: "SLOT",
    notice: "SAVE FILES COMING SOON",
  },
  levelSelect: {
    night: "NIGHT",
  },
  newspaper: {
    continue: "Press any button to continue",
  },
  options: {
    sound: "SOUND",
    video: "VIDEO",
    graphics: "GRAPHICS",
    controls: "CONTROLS",
    extras: "EXTRAS",
    master: "MASTER",
    music: "MUSIC",
    ambience: "AMBIENCE",
    sfx: "SFX",
    voice: "VOICE",
    ui: "UI",
    frameRate: "FRAME RATE",
    fps: "FPS",
    unlimited: "UNLIMITED",
    resolution: "RESOLUTION",
  },
} as const;
