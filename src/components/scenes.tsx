"use client";

import { useId } from "react";
import { cube, dune, focusFigure, focusPoints, timer } from "@/lib/figures";
import { useTime } from "./figures";

/* The small pictures of the landing page: soft light, one color, slow movement. */

/** Wider than the drawing itself: on a wide card more of the room shows, on a narrow card only the middle. */
const wideView = "-90 0 580 260";

const frame = { viewBox: "0 0 400 260", preserveAspectRatio: "xMidYMid slice", "aria-hidden": true } as const;

/** The colors of light and shadow, shared by all the pictures. Each picture needs its own ids. */
function Light({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}wall`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#f4e2d6" />
        <stop offset="1" stopColor="#c69a90" />
      </linearGradient>
      <linearGradient id={`${id}floor`} x1="0" y1="0" x2="0" y2="1">
        <stop stopColor="#d9b3a8" />
        <stop offset="1" stopColor="#f0dacd" />
      </linearGradient>
      <radialGradient id={`${id}ball`} cx="0.35" cy="0.28" r="0.8">
        <stop stopColor="#fff8f0" />
        <stop offset="0.45" stopColor="#e9c8bb" />
        <stop offset="1" stopColor="#8d5553" />
      </radialGradient>
      <linearGradient id={`${id}side`}>
        <stop stopColor="#f8e8dc" />
        <stop offset="0.5" stopColor="#deb9ad" />
        <stop offset="1" stopColor="#a06c67" />
      </linearGradient>
      <linearGradient id={`${id}dark`} x1="0" y1="0" x2="1" y2="1">
        <stop stopColor="#96565a" />
        <stop offset="1" stopColor="#542329" />
      </linearGradient>
      <filter id={`${id}blur`} x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="9" /></filter>
    </defs>
  );
}

function Room({ id, floor = 190 }: { id: string; floor?: number }) {
  return (
    <>
      <path d="M-90 0H490V260H-90Z" fill={`url(#${id}wall)`} />
      <path d={`M-90 ${floor}H490V260H-90Z`} fill={`url(#${id}floor)`} />
    </>
  );
}

const Shadow = ({ id, x, y, width }: { id: string; x: number; y: number; width: number }) => (
  <ellipse cx={x} cy={y} rx={width} ry="9" fill="#4a1d22" opacity="0.38" filter={`url(#${id}blur)`} />
);

const duneColors = [["#e8c9bc", "#d9aca0"], ["#dcb3a7", "#b98379"], ["#c4938a", "#935a58"], ["#a06a67", "#5d292f"]];

const note = { fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Hills made of sine waves, for the lessons. */
export function DunesScene({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const id = useId();
  return (
    <svg ref={svg} {...frame} viewBox="0 0 400 400" className={className}>
      <defs>
        <linearGradient id={`${id}sky`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d8aca1" /><stop offset="0.55" stopColor="#fbeee2" /></linearGradient>
        <radialGradient id={`${id}sun`}><stop stopColor="#fffaf3" /><stop offset="0.35" stopColor="#fff3e6" stopOpacity="0.75" /><stop offset="1" stopColor="#fff3e6" stopOpacity="0" /></radialGradient>
        {duneColors.map(([top, bottom], i) => (
          <linearGradient key={i} id={`${id}dune${i}`} x1="0" y1="0" x2="0.25" y2="1"><stop stopColor={top} /><stop offset="1" stopColor={bottom} /></linearGradient>
        ))}
      </defs>
      <path d="M0 0H400V400H0Z" fill={`url(#${id}sky)`} />
      <circle cx="262" cy="150" r="120" fill={`url(#${id}sun)`} />
      {duneColors.map((_, i) => <path key={i} d={dune(i, time)} fill={`url(#${id}dune${i})`} stroke="#fff3e8" strokeOpacity="0.45" />)}
      <g {...note} stroke="#6b3037">
        <text x="38" y="112" fontSize="31" transform="rotate(-6 38 112)" fill="#6b3037" stroke="none" className="font-hand">y = sin x</text>
        <path d="M92 128c-6 22-3 42 12 62M91 184c5 2 9 4 13 7 2-6 3-10 3-15" />
      </g>
    </svg>
  );
}

/** A clock whose dark slice gets smaller, for the tests. */
export function ClockScene({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const id = useId();
  const { slice, end } = timer(time);
  return (
    <svg ref={svg} {...frame} className={className}>
      <Light id={id} />
      <Room id={id} />
      <Shadow id={id} x={212} y={218} width={92} />
      <g transform="translate(200 122) scale(0.6) translate(-200 -200)">
        <circle cx="210" cy="203" r="160" fill="#9a6561" />
        <circle cx="200" cy="200" r="160" fill={`url(#${id}side)`} />
        <path d={slice} fill={`url(#${id}dark)`} />
        <circle cx="200" cy="200" r="34" fill={`url(#${id}ball)`} />
        <circle cx={end[0].toFixed(1)} cy={end[1].toFixed(1)} r="15" fill={`url(#${id}ball)`} />
      </g>
    </svg>
  );
}

/** Steps that go up, with a ball on the last one, for the progress. */
export function StepsScene({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const id = useId();
  const lift = 5 * Math.sin(time * 0.7);
  return (
    <svg ref={svg} {...frame} viewBox={wideView} className={className}>
      <Light id={id} />
      <Room id={id} floor={180} />
      <Shadow id={id} x={215} y={222} width={150} />
      {[36, 66, 98, 130].map((height, i) => {
        const x = 92 + i * 72;
        return (
          <g key={height}>
            <path d={`M${x - 32} ${218 - height}V218A32 9 0 0 0 ${x + 32} 218V${218 - height}Z`} fill={`url(#${id}${i === 3 ? "dark" : "side"})`} />
            <ellipse cx={x} cy={218 - height} rx="32" ry="9" fill={i === 3 ? "#ad7270" : "#fbeee3"} />
          </g>
        );
      })}
      <ellipse cx="308" cy="88" rx={16 - lift / 2} ry="4.5" fill="#4a1d22" opacity="0.4" />
      <circle cx="308" cy={61 - lift} r="21" fill={`url(#${id}ball)`} />
      <g {...note} stroke="#6b3037">
        <text x="150" y="62" fontSize="25" transform="rotate(-4 150 62)" fill="#6b3037" stroke="none" className="font-hand">ești aici</text>
        <path d="M242 50c12-7 24-7 36 1M269 42c4 3 7 6 10 10-5 1-9 2-14 4" />
      </g>
    </svg>
  );
}

/** A turning cube in front of a bright doorway, for the live class. */
export function CubeScene({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const id = useId();
  return (
    <svg ref={svg} {...frame} viewBox={wideView} className={className}>
      <Light id={id} />
      <Room id={id} floor={200} />
      <path d="M118 200V112A82 82 0 0 1 282 112V200Z" fill="#fff6ec" />
      <path d="M118 200V112A82 82 0 0 1 200 30A72 82 0 0 0 132 112V200Z" fill="#b98279" opacity="0.7" />
      <path d="M118 200H282L330 260H70Z" fill="#fff6ec" opacity="0.55" />
      <Shadow id={id} x={204} y={222} width={62} />
      <g transform="translate(200 144) scale(0.46) translate(-200 -200)">
        {cube(time).map(({ path, visible, light }, i) => visible && <path key={i} d={path} fill={`color-mix(in oklab, #fff1e4 ${Math.round(light * 100)}%, #6b3037)`} />)}
      </g>
    </svg>
  );
}

/** Rays that all meet in one bright point, for the assistant that finds the right place. */
export function FocusScene({ className }: { className?: string }) {
  const { svg, time } = useTime();
  const id = useId();
  return (
    <svg ref={svg} {...frame} className={className}>
      <Light id={id} />
      <radialGradient id={`${id}glow`}><stop stopColor="#fffaf2" /><stop offset="0.25" stopColor="#ffe9da" stopOpacity="0.8" /><stop offset="1" stopColor="#ffe9da" stopOpacity="0" /></radialGradient>
      <path d="M-90 0H490V260H-90Z" fill={`url(#${id}dark)`} />
      <g transform="translate(200 118) scale(0.72) translate(-200 -200)">
        <circle cx={focusFigure.focus[0]} cy={focusFigure.focus[1]} r="150" fill={`url(#${id}glow)`} opacity="0.75" />
        <path d={focusFigure.rays} fill="none" stroke="#ffe9da" strokeOpacity="0.4" />
        <path d={`${focusFigure.curve}V352Q200 400 20 352Z`} fill={`url(#${id}side)`} />
        <path d={focusFigure.curve} fill="none" stroke="#fff8f0" strokeWidth="2.5" />
        {focusPoints(time).map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="4" fill="#fff8f0" />)}
        <circle cx={focusFigure.focus[0]} cy={focusFigure.focus[1]} r="19" fill={`url(#${id}ball)`} />
      </g>
    </svg>
  );
}
