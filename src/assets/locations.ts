import lockedIcon from "./images/icons/locked.webp";
import fac from "./night_location_images/night_1/fac.webp";
import luther from "./night_location_images/night_1/luther.webp";
import oldmain from "./night_location_images/night_1/oldmain.webp";
import seamann from "./night_location_images/night_1/seamann.webp";

export const NightOneLocations = [
  { id: "night1Seamann", src: seamann, name: "Seamann" },
  { id: "night1Luther", src: luther, name: "Luther" },
  { id: "night1Fac", src: fac, name: "FAC" },
  { id: "night1Oldmain", src: oldmain, name: "Old Main" },
] as const;

export const LockedIcon = { id: "locked", src: lockedIcon } as const;
