import type { NightOneLocations } from "../assets/locations";

export type LevelId = (typeof NightOneLocations)[number]["id"];

export class LevelProgress {
  private unlocked: Record<LevelId, boolean> = {
    night1Seamann: true,
    night1Luther: false,
    night1Fac: false,
    night1Oldmain: false,
  };

  isUnlocked(level: LevelId): boolean {
    return this.unlocked[level];
  }

  unlock(level: LevelId): void {
    this.unlocked[level] = true;
  }
}
