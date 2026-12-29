import type { GameContext } from "../engine/GameContext";
import type { GameState } from "../engine/GameState";
import { LevelSelectState } from "../states/LevelSelectState";
import { MenuState } from "../states/MenuState";
import { NewspaperState } from "../states/NewspaperState";
import { OptionsState } from "../states/OptionsState";
import { PlaceholderState } from "../states/PlaceholderState";
import { SaveSelectState } from "../states/SaveSelectState";
import { SeamannOfficeState } from "../states/SeamannOfficeState";
import { WarningState } from "../states/WarningState";

interface Screen {
  id: string;
  title: string;
  description: string;
  createState: (context: GameContext) => GameState;
}

function createOffice(context: GameContext): SeamannOfficeState {
  return new SeamannOfficeState(
    context,
    () => context.changeState(new LevelSelectState(context)),
  );
}

export const screens: readonly Screen[] = [
  {
    id: "warning",
    title: "Warning",
    description: "Opening warning and fade-in. Press Space to continue to the menu.",
    createState: (context) => new WarningState(context),
  },
  {
    id: "menu",
    title: "Main menu",
    description: "Animated backdrop, menu navigation, music, and static effects.",
    createState: (context) => new MenuState(context),
  },
  {
    id: "options",
    title: "Options",
    description: "Sound sliders and settings tabs. Volume changes persist in this browser.",
    createState: (context) => new OptionsState(context),
  },
  {
    id: "save-select",
    title: "Save selection",
    description: "Three placeholder save slots. Select a slot to open level selection.",
    createState: (context) => new SaveSelectState(context),
  },
  {
    id: "level-select",
    title: "Level selection",
    description: "Night tabs, locked locations, and panning previews. Seamann on Night 1 is unlocked.",
    createState: (context) => new LevelSelectState(context),
  },
  {
    id: "newspaper",
    title: "Newspaper",
    description: "Fade and zoom intro. After five seconds, press a key or click the prompt to enter the office.",
    createState: (context) => new NewspaperState(
      context,
      () => context.changeState(createOffice(context)),
    ),
  },
  {
    id: "seamann-office",
    title: "Seamann office",
    description: "Mouse panning and camera toggle. Enter the bottom bar downward to raise or lower the camera. When raised, the top and bottom floor maps show on the right half. Press E to edit the layout: drag to move, drag a corner to resize, Delete removes the selected element (press again to restore), Z undoes and Y redoes any edit (move, resize, delete, reset), S to save the layout for production, C to copy the values. Every office element (power and sanity meters, camera bar, back button) can be moved and resized this way, as can the camera buttons (1A-7), which highlight on hover and stay lit once selected. Camera view elements show once the camera is raised.",
    createState: createOffice,
  },
  {
    id: "placeholder",
    title: "Coming soon",
    description: "Shared placeholder screen with Back and Escape navigation.",
    createState: (context) => new PlaceholderState(context, "PLACEHOLDER"),
  },
];

export function findScreen(id: string): Screen | undefined {
  return screens.find((screen) => screen.id === id);
}
