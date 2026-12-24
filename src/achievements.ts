import { friends, lamps } from "./layout.ts";

export const awards = {
  jolly: ["A Jolly Surprise", "Made Santa laugh."],
  melody: ["Christmas Melody", "Found Jingle Bells in the music box."],
  lamps: ["Lights Out", "Turned off every street lamp."],
  snowmen: ["Melting Away", "Knocked down every snowman."],
  star: ["A Starry Gift", "Uncovered the glowing star."],
  cups: ["Café Mishap", "Broke all three café cups."],
  cottages: ["Sleepy Village", "Turned off the lights in five cottages."],
} as const;
export type Award = keyof typeof awards;

// One instance per page. Reversible light switches and permanent discoveries
// have separate state, so relighting a street never revokes a badge.
export class Achievements {
  private earned = new Set<Award>();
  private dark = { lamp: new Set<number>(), cottage: new Set<number>() };
  private fallen = { cups: new Set<number>(), snowmen: new Set<number>() };
  private notify: (award: Award) => void;

  constructor(notify: (award: Award) => void = () => {}) {
    this.notify = notify;
  }

  get unlocked() {
    return [...this.earned];
  }

  private unlock(id: Award) {
    if (this.earned.has(id)) return;
    this.earned.add(id);
    this.notify(id);
  }

  light(kind: "lamp" | "cottage", id: number, on: boolean) {
    const off = this.dark[kind];
    if (on) off.delete(id);
    else off.add(id);
    if (kind === "lamp" && off.size === lamps.length) this.unlock("lamps");
    if (kind === "cottage" && off.size >= 5) this.unlock("cottages");
  }

  fell(kind: "cups" | "snowmen", id: number) {
    const group = this.fallen[kind];
    group.add(id);
    if (group.size === (kind === "cups" ? 3 : friends.length))
      this.unlock(kind);
  }

  starRevealed() {
    this.unlock("star");
  }
  laughed() {
    this.unlock("jolly");
  }
  selected(track: string) {
    if (track === "Jingle Bells") this.unlock("melody");
  }
}
