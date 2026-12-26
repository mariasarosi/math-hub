import { describe, expect, it } from "vitest";
import { sphere } from "@/lib/figures";

describe("sphere", () => {
  // A slice cut wrongly at the edge once covered half of the globe.
  it("never draws a tile much larger than its place on the globe", () => {
    for (let time = 0; time < 18; time += 0.25) {
      const { light, dark } = sphere(time);
      for (const tile of (light + dark).split("Z").filter(Boolean)) {
        const numbers = tile.match(/-?[\d.]+/g)!.map(Number);
        const xs = numbers.filter((_, i) => i % 2 === 0);
        const ys = numbers.filter((_, i) => i % 2 === 1);
        expect(Math.max(...xs) - Math.min(...xs)).toBeLessThan(40);
        expect(Math.max(...ys) - Math.min(...ys)).toBeLessThan(40);
      }
    }
  });
});
