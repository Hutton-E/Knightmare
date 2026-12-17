// src/assets/images.ts
import newspaper from "./images/newspaper.png";
import seamannOffice from "./night_location_images/night_1/seamann_office/stand_in.webp";
import cameraPullUp from "./images/office/camera_pullup.webp";
import seamannTopFloor from "./night_location_images/night_1/seamann_map/top_floor.webp";
import seamannBottomFloor from "./night_location_images/night_1/seamann_map/bottom_floor.webp";

export const NewspaperImage = { id: "newspaper", src: newspaper } as const;
export const SeamannOfficeImage = { id: "seamannOffice", src: seamannOffice } as const;
export const CameraPullUpImage = { id: "cameraPullUp", src: cameraPullUp } as const;

export const Images = {
  menuBackdrop: {
    folder: "images/menu",
    opacity: 0.8,
  },
} as const;

export const SeamannTopFloorImage = { id: "seamannTopFloor", src: seamannTopFloor } as const;
export const SeamannBottomFloorImage = { id: "seamannBottomFloor", src: seamannBottomFloor } as const;
