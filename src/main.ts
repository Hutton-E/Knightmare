// src/main.ts
import { Game } from "./engine/Game";

const game = new Game();
game.start().catch((err) => console.error("Failed to start game:", err));
