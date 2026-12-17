import { Game } from "../engine/Game";
import { findScreen } from "./screens";
import { layoutEditor } from "../ui/layoutEditor";
import "../style.css";

const status = document.querySelector<HTMLParagraphElement>("#status");
if (!status) throw new Error("Missing preview status element.");

async function startPreview(status: HTMLParagraphElement): Promise<void> {
  const id = new URLSearchParams(location.search).get("screen") ?? location.hash.slice(1);
  const screen = findScreen(id);
  if (!screen) throw new Error(`Unknown gallery screen: "${id}". Open the screen gallery and select a screen.`);
  document.title = `Knightmare | ${screen.title}`;
  layoutEditor.enable();
  await new Game().start(screen.createState);
  status.hidden = true;
}

startPreview(status).catch((error: unknown) => {
  console.error("Could not start gallery preview:", error);
  status.setAttribute("role", "alert");
  status.textContent = `Could not load preview.\n${error instanceof Error ? error.message : String(error)}`;
});
