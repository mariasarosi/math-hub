/**
 * Draws the glowing sphere of the landing page on a canvas (components/glow-sphere.tsx).
 * Light adds up where lines cross ("lighter"), like real light does.
 */

/** One full turn takes a minute and a half. */
export const TURN_SECONDS = 90;

const TAU = 2 * Math.PI;
const ROSE = "233, 176, 163";
const CREAM = "255, 236, 222";
const MERIDIANS = 24;
const PARALLELS = 11;
const LEAN = 0.38;

type Place = { x: number; y: number; radius: number };
type Point = { x: number; y: number; depth: number };

/** A point of the sphere, as we see it. Depth goes from -1 (far side) to 1 (closest to us). */
function onSphere({ x, y, radius }: Place, longitude: number, latitude: number): Point {
  const ring = Math.cos(latitude);
  const [px, py, pz] = [ring * Math.sin(longitude), Math.sin(latitude), ring * Math.cos(longitude)];
  return {
    x: x + radius * px,
    y: y - radius * (py * Math.cos(LEAN) - pz * Math.sin(LEAN)),
    depth: py * Math.sin(LEAN) + pz * Math.cos(LEAN),
  };
}

/** The lines are sorted in groups by depth, so each group is drawn once, with its own brightness. */
const GROUPS = 8;

function drawGrid(context: CanvasRenderingContext2D, place: Place, turn: number) {
  const groups = Array.from({ length: GROUPS }, () => new Path2D());
  const addCurve = (points: Point[]) => {
    for (let i = 1; i < points.length; i++) {
      const [a, b] = [points[i - 1], points[i]];
      const group = groups[Math.min(GROUPS - 1, Math.floor((((a.depth + b.depth) / 2 + 1) / 2) * GROUPS))];
      group.moveTo(a.x, a.y);
      group.lineTo(b.x, b.y);
    }
  };
  for (let i = 0; i < MERIDIANS; i++) {
    addCurve(Array.from({ length: 49 }, (_, j) => onSphere(place, turn + (i * TAU) / MERIDIANS, -Math.PI / 2 + (j * Math.PI) / 48)));
  }
  for (let i = 1; i <= PARALLELS; i++) {
    addCurve(Array.from({ length: 97 }, (_, j) => onSphere(place, (j * TAU) / 96, -Math.PI / 2 + (i * Math.PI) / (PARALLELS + 1))));
  }
  groups.forEach((group, i) => {
    const near = i / (GROUPS - 1);
    context.lineWidth = 5;
    context.strokeStyle = `rgba(${ROSE}, ${0.01 + 0.035 * near})`;
    context.stroke(group);
    context.lineWidth = 0.9;
    context.strokeStyle = `rgba(${CREAM}, ${0.07 + 0.36 * near * near})`;
    context.stroke(group);
  });
}

/** Six see-through slices, brighter towards the edge, like petals or thin glass. */
function drawPetals(context: CanvasRenderingContext2D, place: Place, turn: number) {
  const glass = context.createRadialGradient(place.x, place.y, place.radius * 0.1, place.x, place.y, place.radius);
  glass.addColorStop(0, `rgba(${ROSE}, 0.05)`);
  glass.addColorStop(0.7, `rgba(${ROSE}, 0.16)`);
  glass.addColorStop(1, `rgba(${CREAM}, 0.42)`);
  context.fillStyle = glass;
  for (let i = 0; i < 6; i++) {
    const start = turn + (i * TAU) / 6;
    const side = (longitude: number) => Array.from({ length: 49 }, (_, j) => onSphere(place, longitude, -Math.PI / 2 + (j * Math.PI) / 48));
    const outline = [...side(start), ...side(start + TAU / 12).reverse()];
    context.beginPath();
    outline.forEach(({ x, y }) => context.lineTo(x, y));
    context.fill();
  }
}

/** Small lights where the lines cross. */
function drawLights(context: CanvasRenderingContext2D, place: Place, turn: number, time: number) {
  for (let i = 0; i < MERIDIANS; i++) {
    for (let j = 2; j < PARALLELS; j++) {
      const point = onSphere(place, turn + (i * TAU) / MERIDIANS, -Math.PI / 2 + (j * Math.PI) / (PARALLELS + 1));
      if (point.depth < 0.05) continue;
      const twinkle = 0.5 + 0.5 * Math.sin(time * 0.6 + i * 2.4 + j * 5.1);
      context.fillStyle = `rgba(${CREAM}, ${point.depth * (0.2 + 0.7 * twinkle)})`;
      context.beginPath();
      context.arc(point.x, point.y, 0.8 + 1.1 * twinkle, 0, TAU);
      context.fill();
    }
  }
}

/** Bundles of thin lines around the sphere. Together they look like a ribbon of light. */
function drawRibbons(context: CanvasRenderingContext2D, place: Place, time: number, inFront: boolean) {
  const LINES = 26;
  for (const [tilt, width, phase] of [[-0.42, 1.62, 0], [0.5, 1.45, 2.1]]) {
    for (let i = 0; i < LINES; i++) {
      const spread = i / (LINES - 1) - 0.5;
      context.beginPath();
      let drawing = false;
      let before = { x: 0, y: 0 };
      for (let j = 0; j <= 120; j++) {
        const angle = (j * TAU) / 120;
        const wave = Math.sin(angle * 2 + phase + time * 0.12) * 0.16;
        const long = place.radius * (width + spread * 0.34 * Math.cos(angle + phase + time * 0.08));
        const short = place.radius * (0.36 + wave + spread * 0.42 * Math.sin(angle * 1.5 + phase));
        const [px, py] = [long * Math.cos(angle), short * Math.sin(angle)];
        const x = place.x + px * Math.cos(tilt) - py * Math.sin(tilt);
        const y = place.y + px * Math.sin(tilt) + py * Math.cos(tilt);
        // Half of the loop passes behind the sphere, the other half in front of it.
        if (j > 0 && Math.sin(angle - TAU / 240) > 0 === inFront) {
          if (!drawing) context.moveTo(before.x, before.y);
          context.lineTo(x, y);
          drawing = true;
        } else {
          drawing = false;
        }
        before = { x, y };
      }
      const edge = Math.abs(spread) > 0.46;
      context.lineWidth = edge ? 1.3 : 0.7;
      context.strokeStyle = `rgba(${edge ? CREAM : ROSE}, ${(edge ? 0.42 : 0.14) * (inFront ? 0.7 : 1)})`;
      context.stroke();
    }
  }
}

function drawDust(context: CanvasRenderingContext2D, place: Place, time: number) {
  for (let i = 0; i < 46; i++) {
    // The golden angle spreads the points evenly, without any visible pattern.
    const angle = i * 2.39996 + time * 0.006;
    const distance = place.radius * (1.08 + 0.85 * Math.sqrt(((i * 7) % 46) / 46));
    const shine = 0.5 + 0.5 * Math.sin(time * 0.5 + i * 1.7);
    context.fillStyle = `rgba(${CREAM}, ${0.12 + 0.5 * shine})`;
    context.beginPath();
    context.arc(place.x + distance * Math.cos(angle), place.y + distance * Math.sin(angle) * 0.85, 0.6 + (i % 4) * 0.4, 0, TAU);
    context.fill();
  }
}

export function drawGlowSphere(context: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const radius = Math.min(width, height) * 0.31;
  const place: Place = { x: width / 2, y: height / 2, radius };
  const turn = (time * TAU) / TURN_SECONDS;

  context.clearRect(0, 0, width, height);
  context.globalCompositeOperation = "lighter";

  const halo = context.createRadialGradient(place.x, place.y, radius * 0.6, place.x, place.y, radius * 1.6);
  halo.addColorStop(0, `rgba(${ROSE}, 0.2)`);
  halo.addColorStop(0.3, `rgba(${ROSE}, 0.16)`);
  halo.addColorStop(1, `rgba(${ROSE}, 0)`);
  context.fillStyle = halo;
  context.fillRect(0, 0, width, height);

  drawRibbons(context, place, time, false);
  drawPetals(context, place, turn);
  drawGrid(context, place, turn);
  drawLights(context, place, turn, time);

  context.beginPath();
  context.arc(place.x, place.y, radius, 0, TAU);
  for (const [line, light] of [[14, 0.05], [5, 0.14], [1.4, 0.75]]) {
    context.lineWidth = line;
    context.strokeStyle = `rgba(${CREAM}, ${light})`;
    context.stroke();
  }
  drawRibbons(context, place, time, true);
  drawDust(context, place, time);
}
