import { Fonts } from "../assets/fonts";
import { Button } from "./button";
import { Text } from "./text";

export function createBackButton(onBack: () => void): Button {
  return new Button(
    Text.menu.ui.back,
    76,
    75,
    `28px ${Fonts.fnaf.family}`,
    onBack,
    { width: 104, height: 50, centerY: 62 },
  );
}
