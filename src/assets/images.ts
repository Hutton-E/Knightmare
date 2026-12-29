// src/assets/images.ts
import newspaper from "./images/newspaper.png";
import camButton1A from "./images/camera_buttons/170.png";
import camButton1B from "./images/camera_buttons/171.png";
import camButton1C from "./images/camera_buttons/177.png";
import camButton2A from "./images/camera_buttons/172.png";
import camButton2B from "./images/camera_buttons/165.png";
import camButton3 from "./images/camera_buttons/168.png";
import camButton4A from "./images/camera_buttons/169.png";
import camButton4B from "./images/camera_buttons/173.png";
import camButton5 from "./images/camera_buttons/174.png";
import camButton6 from "./images/camera_buttons/175.png";
import camButton7 from "./images/camera_buttons/176.png";
import powerOneBar from "./images/power/onebar.webp";
import powerTwoBar from "./images/power/twobar.webp";
import powerThreeBar from "./images/power/threebar.webp";
import powerFourBar from "./images/power/fourbar.webp";
import powerFiveBar from "./images/power/fivebar.webp";
import sanityOneBar from "./images/sanity/onebar.webp";
import sanityTwoBar from "./images/sanity/twobar.webp";
import sanityThreeBar from "./images/sanity/threebar.webp";
import sanityFourBar from "./images/sanity/fourbar.webp";
import sanityFiveBar from "./images/sanity/fivebar.webp";
import seamannOffice from "./night_location_images/night_1/seamann_office/stand_in.webp";
import cameraPullUp from "./images/office/camera_pullup.webp";
import seamannTopFloor from "./night_location_images/night_1/seamann_map/top_floor.webp";
import seamannBottomFloor from "./night_location_images/night_1/seamann_map/bottom_floor.webp";
import camDen1 from "./night_location_images/night_1/seamann_camera_locations/Den1.webp";
import camDen2 from "./night_location_images/night_1/seamann_camera_locations/Den2.webp";
import camTheater from "./night_location_images/night_1/seamann_camera_locations/Theater.webp";
import camMensaHallway from "./night_location_images/night_1/seamann_camera_locations/MensaHallway.webp";
import camMensaXCTables from "./night_location_images/night_1/seamann_camera_locations/MensaXCTables.webp";
import camMensaLines from "./night_location_images/night_1/seamann_camera_locations/MensaLines.webp";
import camMensaEntrance from "./night_location_images/night_1/seamann_camera_locations/MensaEntrance.webp";
import camMainStageTheater from "./night_location_images/night_1/seamann_camera_locations/MainStageTheater.webp";
import camBallroom from "./night_location_images/night_1/seamann_camera_locations/Ballroom.webp";
import camDen1Knight from "./night_location_images/night_1/seamann_camera_locations/Den1Knight.webp";
import camDen1KnightClosest from "./night_location_images/night_1/seamann_camera_locations/Den1KnightClosest.webp";
import camDen2Knight from "./night_location_images/night_1/seamann_camera_locations/Den2Knight.webp";
import camDen2KnightCloser from "./night_location_images/night_1/seamann_camera_locations/Den2KnightCloser.webp";
import camTheaterKnight from "./night_location_images/night_1/seamann_camera_locations/TheaterKnight.webp";
import camTheaterKnightCloser from "./night_location_images/night_1/seamann_camera_locations/TheaterKnightCloser.webp";
import camMainStageTheaterKnight from "./night_location_images/night_1/seamann_camera_locations/MainStageTheaterKnight.webp";
import camMainStageTheaterKnightCloser from "./night_location_images/night_1/seamann_camera_locations/MainStageTheaterKnightCloser.webp";
import camMensaHallwaysKnight from "./night_location_images/night_1/seamann_camera_locations/MensaHallwaysKnight.webp";
import camMensaHallwaysKnightCloser from "./night_location_images/night_1/seamann_camera_locations/MensaHallwaysKnightCloser.webp";
import camMensaHallwaysKnightClosest from "./night_location_images/night_1/seamann_camera_locations/MensaHallwaysKnightClosest.webp";
import camMensaXCTablesKnight from "./night_location_images/night_1/seamann_camera_locations/MensaXCTablesKnight.webp";
import camMensaXCTablesKnightClosest from "./night_location_images/night_1/seamann_camera_locations/MensaXCTablesKnightClosest.webp";
import camMensaLinesKnight from "./night_location_images/night_1/seamann_camera_locations/MensaLinesKnight.webp";
import camMensaEntranceKnight from "./night_location_images/night_1/seamann_camera_locations/MensaEntranceKnight.webp";
import camMensaEntranceKnightCloser from "./night_location_images/night_1/seamann_camera_locations/MensaEntranceKnightCloser.webp";
import camMensaEntranceKnightClosest from "./night_location_images/night_1/seamann_camera_locations/MensaEntranceKnightClosest.webp";
import camBallroomKnight from "./night_location_images/night_1/seamann_camera_locations/BallroomKnight.webp";
import camBallroomKnightCloser from "./night_location_images/night_1/seamann_camera_locations/BallroomKnightCloser.webp";
import camBallroomKnightClosest from "./night_location_images/night_1/seamann_camera_locations/BallroomKnightClosest.webp";

export const NewspaperImage = { id: "newspaper", src: newspaper } as const;
export const SeamannOfficeImage = { id: "seamannOffice", src: seamannOffice } as const;
export const CameraPullUpImage = { id: "cameraPullUp", src: cameraPullUp } as const;

// Meter art, one image per filled-bar count (1-5).
export const PowerBarImages = [
  { id: "powerOneBar", bars: 1, src: powerOneBar },
  { id: "powerTwoBar", bars: 2, src: powerTwoBar },
  { id: "powerThreeBar", bars: 3, src: powerThreeBar },
  { id: "powerFourBar", bars: 4, src: powerFourBar },
  { id: "powerFiveBar", bars: 5, src: powerFiveBar },
] as const;

export const SanityBarImages = [
  { id: "sanityOneBar", bars: 1, src: sanityOneBar },
  { id: "sanityTwoBar", bars: 2, src: sanityTwoBar },
  { id: "sanityThreeBar", bars: 3, src: sanityThreeBar },
  { id: "sanityFourBar", bars: 4, src: sanityFourBar },
  { id: "sanityFiveBar", bars: 5, src: sanityFiveBar },
] as const;

export const Images = {
  menuBackdrop: {
    folder: "images/menu",
    opacity: 0.8,
  },
} as const;

export const SeamannTopFloorImage = { id: "seamannTopFloor", src: seamannTopFloor } as const;
export const SeamannBottomFloorImage = { id: "seamannBottomFloor", src: seamannBottomFloor } as const;

// Source art is 31x25 pixels; every button shares the same size.
export const CameraButtonImages = [
  { id: "cameraButton1A", label: "1A", src: camButton1A },
  { id: "cameraButton1B", label: "1B", src: camButton1B },
  { id: "cameraButton1C", label: "1C", src: camButton1C },
  { id: "cameraButton2A", label: "2A", src: camButton2A },
  { id: "cameraButton2B", label: "2B", src: camButton2B },
  { id: "cameraButton3", label: "3", src: camButton3 },
  { id: "cameraButton4A", label: "4A", src: camButton4A },
  { id: "cameraButton4B", label: "4B", src: camButton4B },
  { id: "cameraButton5", label: "5", src: camButton5 },
  { id: "cameraButton6", label: "6", src: camButton6 },
  { id: "cameraButton7", label: "7", src: camButton7 },
] as const;

// Camera feeds by floor index (0 = Floor 1, 1 = Floor 2) and button label.
// Cameras without an asset yet are simply absent.
export const CameraViewImages = [
  { id: "cameraViewFloor1Cam1A", floor: 0, label: "1A", src: camDen1 },
  { id: "cameraViewFloor1Cam1B", floor: 0, label: "1B", src: camDen2 },
  { id: "cameraViewFloor1Cam1C", floor: 0, label: "1C", src: camTheater },
  { id: "cameraViewFloor1Cam4A", floor: 0, label: "4A", src: camMainStageTheater },
  { id: "cameraViewFloor2Cam1C", floor: 1, label: "1C", src: camMensaHallway },
  { id: "cameraViewFloor2Cam2B", floor: 1, label: "2B", src: camMensaXCTables },
  { id: "cameraViewFloor2Cam2A", floor: 1, label: "2A", src: camMensaLines },
  { id: "cameraViewFloor2Cam1B", floor: 1, label: "1B", src: camMensaEntrance },
  { id: "cameraViewFloor2Cam1A", floor: 1, label: "1A", src: camBallroom },
] as const;

export type KnightVariant = "knight" | "closer" | "closest";

// Knight versions of a camera feed. Not every camera has all three variants.
export const CameraKnightImages: ReadonlyArray<{
  id: string;
  floor: number;
  label: string;
  variant: KnightVariant;
  src: string;
}> = [
  { id: "cameraKnightFloor1Cam1AKnight", floor: 0, label: "1A", variant: "knight", src: camDen1Knight },
  { id: "cameraKnightFloor1Cam1AKnightClosest", floor: 0, label: "1A", variant: "closest", src: camDen1KnightClosest },
  { id: "cameraKnightFloor1Cam1BKnight", floor: 0, label: "1B", variant: "knight", src: camDen2Knight },
  { id: "cameraKnightFloor1Cam1BKnightCloser", floor: 0, label: "1B", variant: "closer", src: camDen2KnightCloser },
  { id: "cameraKnightFloor1Cam1CKnight", floor: 0, label: "1C", variant: "knight", src: camTheaterKnight },
  { id: "cameraKnightFloor1Cam1CKnightCloser", floor: 0, label: "1C", variant: "closer", src: camTheaterKnightCloser },
  { id: "cameraKnightFloor1Cam4AKnight", floor: 0, label: "4A", variant: "knight", src: camMainStageTheaterKnight },
  { id: "cameraKnightFloor1Cam4AKnightCloser", floor: 0, label: "4A", variant: "closer", src: camMainStageTheaterKnightCloser },
  { id: "cameraKnightFloor2Cam1CKnight", floor: 1, label: "1C", variant: "knight", src: camMensaHallwaysKnight },
  { id: "cameraKnightFloor2Cam1CKnightCloser", floor: 1, label: "1C", variant: "closer", src: camMensaHallwaysKnightCloser },
  { id: "cameraKnightFloor2Cam1CKnightClosest", floor: 1, label: "1C", variant: "closest", src: camMensaHallwaysKnightClosest },
  { id: "cameraKnightFloor2Cam2BKnight", floor: 1, label: "2B", variant: "knight", src: camMensaXCTablesKnight },
  { id: "cameraKnightFloor2Cam2BKnightClosest", floor: 1, label: "2B", variant: "closest", src: camMensaXCTablesKnightClosest },
  { id: "cameraKnightFloor2Cam2AKnight", floor: 1, label: "2A", variant: "knight", src: camMensaLinesKnight },
  { id: "cameraKnightFloor2Cam1BKnight", floor: 1, label: "1B", variant: "knight", src: camMensaEntranceKnight },
  { id: "cameraKnightFloor2Cam1BKnightCloser", floor: 1, label: "1B", variant: "closer", src: camMensaEntranceKnightCloser },
  { id: "cameraKnightFloor2Cam1BKnightClosest", floor: 1, label: "1B", variant: "closest", src: camMensaEntranceKnightClosest },
  { id: "cameraKnightFloor2Cam1AKnight", floor: 1, label: "1A", variant: "knight", src: camBallroomKnight },
  { id: "cameraKnightFloor2Cam1AKnightCloser", floor: 1, label: "1A", variant: "closer", src: camBallroomKnightCloser },
  { id: "cameraKnightFloor2Cam1AKnightClosest", floor: 1, label: "1A", variant: "closest", src: camBallroomKnightClosest },
];

const VARIANT_BY_VISIT: KnightVariant[] = ["knight", "closer", "closest"];

// The knight's nth appearance on a camera (1-based) uses the knight, closer and
// closest images in turn. A missing variant falls back to the previous one, and
// visits past the third keep the last variant.
export function knightImageId(floor: number, label: string, visit: number): string | null {
  const wanted = Math.min(Math.max(visit, 1), VARIANT_BY_VISIT.length) - 1;
  for (let i = wanted; i >= 0; i--) {
    const image = CameraKnightImages.find(
      (entry) => entry.floor === floor && entry.label === label && entry.variant === VARIANT_BY_VISIT[i],
    );
    if (image) return image.id;
  }
  return null;
}
