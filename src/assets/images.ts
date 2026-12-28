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
