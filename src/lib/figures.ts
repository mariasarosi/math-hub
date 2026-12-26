/**
 * The geometry behind the moving figures (components/figures.tsx).
 * Each function gets the time in seconds and returns SVG paths for a 400 x 400 square.
 */

type Point = [x: number, y: number];
type Point3 = [x: number, y: number, z: number];

const TAU = 2 * Math.PI;
const CENTER = 200;

const line = (points: Point[]) => points.map(([x, y], i) => `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join("");
const polygon = (points: Point[]) => `${line(points)}Z`;
const range = (count: number) => Array.from({ length: count }, (_, i) => i);

/** Leans a point towards the viewer, so the figure is seen a little from above. */
function lean([x, y, z]: Point3, angle: number): Point3 {
  return [x, y * Math.cos(angle) - z * Math.sin(angle), y * Math.sin(angle) + z * Math.cos(angle)];
}

/* ---------------------------------- Sphere --------------------------------- */

const RADIUS = 175;
const MERIDIANS = 12;

function onSphere(longitude: number, latitude: number): Point3 {
  const ring = Math.cos(latitude);
  return lean([ring * Math.sin(longitude), Math.sin(latitude), ring * Math.cos(longitude)], 0.42);
}

const project = ([x, y]: Point3): Point => [CENTER + RADIUS * x, CENTER - RADIUS * y];

/** A turning globe. Lines on the far side come back separately, to be drawn fainter. */
export function sphere(time: number) {
  const turn = time * 0.35;
  const curves = [
    ...range(MERIDIANS).map((i) => range(37).map((j) => onSphere(turn + (i * TAU) / MERIDIANS, -Math.PI / 2 + (j * Math.PI) / 36))),
    ...range(5).map((i) => range(73).map((j) => onSphere((j * TAU) / 72, ((i - 2) * Math.PI) / 6))),
  ];
  let front = "";
  let back = "";
  for (const curve of curves) {
    for (let i = 1; i < curve.length; i++) {
      const piece = line([project(curve[i - 1]), project(curve[i])]);
      if (curve[i - 1][2] + curve[i][2] > 0) front += piece;
      else back += piece;
    }
  }

  // Slices between two meridians, made of small tiles. A tile that crosses the edge
  // of the globe is cut there; a tile on the far side is left out.
  const cut = (point: Point3): Point => {
    if (point[2] >= 0) return project(point);
    const length = Math.hypot(point[0], point[1]);
    return project([point[0] / length, point[1] / length, 0]);
  };
  const step = Math.PI / 36;
  const slice = (index: number) =>
    range(3 * 36)
      .map((tile) => {
        const longitude = turn + (index * TAU) / MERIDIANS + (tile % 3) * 2 * step;
        const latitude = -Math.PI / 2 + Math.floor(tile / 3) * step;
        const corners = [
          onSphere(longitude, latitude),
          onSphere(longitude + 2 * step, latitude),
          onSphere(longitude + 2 * step, latitude + step),
          onSphere(longitude, latitude + step),
        ];
        return corners.some((corner) => corner[2] > 0) ? polygon(corners.map(cut)) : "";
      })
      .join("");
  return { front, back, light: slice(0) + slice(6), dark: slice(3) + slice(9) };
}

/* ------------------------------- Sine from a circle ------------------------------ */

export function sine(time: number) {
  const angle = (time * 0.8) % TAU;
  const r = 78;
  const circle: Point = [92, CENTER];
  const start = 196;
  const tip: Point = [circle[0] + r * Math.cos(angle), CENTER - r * Math.sin(angle)];
  const wave = range(97).map((i): Point => [start + i * 2, CENTER - r * Math.sin(angle - i * 0.075)]);
  return {
    radius: line([circle, tip]),
    triangle: polygon([circle, tip, [tip[0], CENTER]]),
    link: line([tip, [start, tip[1]]]),
    wave: line(wave),
    tip,
    degrees: Math.floor((angle * 360) / TAU),
    value: Math.sin(angle),
  };
}

/* ------------------------------------ Timer ------------------------------------ */

/** The slice of time left. A whole turn takes 24 seconds. */
export function timer(time: number) {
  const left = 1 - ((time / 24 + 0.2) % 1);
  const angle = left * TAU;
  const end: Point = [CENTER + 150 * Math.sin(angle), CENTER - 150 * Math.cos(angle)];
  const seconds = Math.ceil(left * 45 * 60);
  return {
    slice: `M200 200V50A150 150 0 ${angle > Math.PI ? 1 : 0} 1 ${end[0].toFixed(1)} ${end[1].toFixed(1)}Z`,
    end,
    label: `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`,
  };
}

export const timerMarks = range(12)
  .map((i) => (i * TAU) / 12)
  .map((a) => line([[CENTER + 168 * Math.sin(a), CENTER - 168 * Math.cos(a)], [CENTER + 182 * Math.sin(a), CENTER - 182 * Math.cos(a)]]))
  .join("");

/* ------------------------------ Spiral of Theodorus ----------------------------- */

export const SPIRAL_STEPS = 16;

/** Right triangles, each built on the one before: their long sides are √2, √3, √4... */
export const spiralTriangles = (() => {
  let angle = -0.9;
  return range(SPIRAL_STEPS).map((i) => {
    const n = i + 1;
    const at = (length: number, a: number): Point => [CENTER + 8 + 43 * length * Math.cos(a), CENTER + 14 - 43 * length * Math.sin(a)];
    const next = angle + Math.atan(1 / Math.sqrt(n));
    const path = polygon([at(0, 0), at(Math.sqrt(n), angle), at(Math.sqrt(n + 1), next)]);
    angle = next;
    return path;
  });
})();

/** How many triangles are visible: one more every 0.6 s, a pause, then again. */
export const spiralCount = (time: number) => Math.min(SPIRAL_STEPS, 1 + (Math.floor(time / 0.6 + 9) % (SPIRAL_STEPS + 6)));

/* ------------------------------------- Cube ------------------------------------- */

const faces: Point3[][] = ([[0, 1, 2], [1, 2, 0], [2, 0, 1]] as const).flatMap(([a, b, c]) =>
  [1, -1].map((side) =>
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
      const point: Point3 = [0, 0, 0];
      point[a] = side;
      point[b] = u;
      point[c] = v;
      return point;
    }),
  ),
);

/** A turning cube: for each of its six faces, the path and whether we see it from outside. */
export function cube(time: number) {
  const turn = time * 0.45 + 0.5;
  return faces.map((face) => {
    const points = face.map(([x, y, z]) =>
      lean([x * Math.cos(turn) + z * Math.sin(turn), y, z * Math.cos(turn) - x * Math.sin(turn)], 0.55),
    );
    return {
      path: polygon(points.map(([x, y]) => [CENTER + 104 * x, CENTER - 104 * y])),
      visible: points.reduce((sum, point) => sum + point[2], 0) > 0,
    };
  });
}

/* ------------------------------- Parabola and focus ------------------------------ */

const FOCUS: Point = [CENTER, 250];
const VERTEX_Y = 340;
const curveY = (x: number) => VERTEX_Y - (x - CENTER) ** 2 / (4 * (VERTEX_Y - FOCUS[1]));
const rays = [-150, -105, -60, 60, 105, 150].map((offset) => CENTER + offset);

export const focusFigure = {
  focus: FOCUS,
  curve: line(range(73).map((i): Point => [20 + i * 5, curveY(20 + i * 5)])),
  rays: rays.map((x) => line([[x, 30], [x, curveY(x)], FOCUS])).join(""),
};

/** Points that fall straight down, bounce off the parabola and all meet in the focus. */
export function focusPoints(time: number): Point[] {
  return rays.flatMap((x) => {
    const down = curveY(x) - 30;
    const back = Math.hypot(x - FOCUS[0], curveY(x) - FOCUS[1]);
    return [0, 0.5].map((delay): Point => {
      const walked = ((time * 0.22 + delay) % 1) * (down + back);
      if (walked < down) return [x, 30 + walked];
      const part = (walked - down) / back;
      return [x + (FOCUS[0] - x) * part, curveY(x) + (FOCUS[1] - curveY(x)) * part];
    });
  });
}
