import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

const BOX_W = 700;
const BOX_H = 110;
const CORNER_R = 55; // = BOX_H / 2 → full pill shape

function perimeterPoint(t: number): { x: number; y: number } {
  const hw = BOX_W / 2;
  const hh = BOX_H / 2;
  const r = CORNER_R;

  // Arc length of one quarter-circle
  const qa = (Math.PI / 2) * r;
  // Horizontal and vertical straight segments
  const sw = BOX_W - 2 * r; // horizontal (between the two semicircles)
  const sh = BOX_H - 2 * r; // vertical = 0 for a full pill

  // Clockwise from top-center: topRight, trArc, rightStr, brArc, bottom, blArc, leftStr, tlArc, topLeft
  const S = [hw - r, qa, sh, qa, sw, qa, sh, qa, hw - r];
  const total = S.reduce((a, b) => a + b, 0);

  let d = (((t % 1) + 1) % 1) * total;

  // top-right: (0, -hh) → (hw-r, -hh)
  if (d < S[0]) return { x: d, y: -hh };
  d -= S[0];

  // TR arc: −π/2 → 0
  if (d < S[1]) {
    const a = -Math.PI / 2 + (d / S[1]) * (Math.PI / 2);
    return { x: hw - r + r * Math.cos(a), y: -hh + r + r * Math.sin(a) };
  }
  d -= S[1];

  // right straight (zero for pill): (hw, -hh+r) down
  if (d < S[2]) return { x: hw, y: -hh + r + d };
  d -= S[2];

  // BR arc: 0 → π/2
  if (d < S[3]) {
    const a = (d / S[3]) * (Math.PI / 2);
    return { x: hw - r + r * Math.cos(a), y: hh - r + r * Math.sin(a) };
  }
  d -= S[3];

  // bottom: (hw-r, hh) → (-hw+r, hh)
  if (d < S[4]) return { x: hw - r - d, y: hh };
  d -= S[4];

  // BL arc: π/2 → π
  if (d < S[5]) {
    const a = Math.PI / 2 + (d / S[5]) * (Math.PI / 2);
    return { x: -hw + r + r * Math.cos(a), y: hh - r + r * Math.sin(a) };
  }
  d -= S[5];

  // left straight (zero for pill): (-hw, hh-r) up
  if (d < S[6]) return { x: -hw, y: hh - r - d };
  d -= S[6];

  // TL arc: π → 3π/2
  if (d < S[7]) {
    const a = Math.PI + (d / S[7]) * (Math.PI / 2);
    return { x: -hw + r + r * Math.cos(a), y: -hh + r + r * Math.sin(a) };
  }
  d -= S[7];

  // top-left: (-hw+r, -hh) → (0, -hh)
  return { x: -hw + r + d, y: -hh };
}

export const PillBoxOrbitingGlows: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();

  // One complete orbit = one full loop (5 s × 30 fps = 150 frames)
  const orbitFrames = fps * 5;
  const t = (frame % orbitFrames) / orbitFrames;

  // Orb 1 (purple) and Orb 2 (blue) always 180° apart
  const p1 = perimeterPoint(t);
  const p2 = perimeterPoint(t + 0.5);

  const cx = width / 2;
  const cy = height / 2;

  const o1 = { x: cx + p1.x, y: cy + p1.y };
  const o2 = { x: cx + p2.x, y: cy + p2.y };

  // Background atmospheric glows: each brightens when its orb is nearest the top
  // (cosine of t oscillates so the two pulses are in opposition)
  const purpleBg = 0.30 + 0.13 * Math.cos(t * Math.PI * 2);
  const blueBg = 0.30 + 0.13 * Math.cos((t + 0.5) * Math.PI * 2);

  return (
    <div
      style={{
        width,
        height,
        background: "#06060d",
        overflow: "hidden",
        position: "relative",
      }}
    >
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", top: 0, left: 0 }}
      >
        <defs>
          {/* blur filters — generous filterRegion so glows aren't clipped */}
          <filter id="fx-xl" x="-150%" y="-150%" width="400%" height="400%">
            <feGaussianBlur stdDeviation="90" />
          </filter>
          <filter id="fx-lg" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="48" />
          </filter>
          <filter id="fx-md" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="22" />
          </filter>
          <filter id="fx-sm" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="10" />
          </filter>
          <filter id="fx-xs" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" />
          </filter>

          {/* subtle dot-grid texture */}
          <pattern
            id="dots"
            x="0"
            y="0"
            width="6"
            height="6"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="3" cy="3" r="0.65" fill="rgba(255,255,255,0.065)" />
          </pattern>

          {/* radial gradient for the pill box interior */}
          <radialGradient
            id="boxFill"
            cx="50%"
            cy="30%"
            r="70%"
            fx="50%"
            fy="10%"
          >
            <stop offset="0%" stopColor="#14142a" />
            <stop offset="100%" stopColor="#0a0a18" />
          </radialGradient>
        </defs>

        {/* ── 1. BACKGROUND ATMOSPHERIC HAZES ─────────────────────────── */}
        <ellipse
          cx={cx - 230}
          cy={cy}
          rx={600}
          ry={400}
          fill="#6d28d9"
          opacity={purpleBg}
          filter="url(#fx-xl)"
        />
        <ellipse
          cx={cx + 230}
          cy={cy}
          rx={600}
          ry={400}
          fill="#1e40af"
          opacity={blueBg}
          filter="url(#fx-xl)"
        />

        {/* ── 2. DOT-GRID TEXTURE OVERLAY ──────────────────────────────── */}
        <rect width={width} height={height} fill="url(#dots)" />

        {/* ── 3. LARGE ORB HALOS (distant glow behind the box) ─────────── */}
        <circle
          cx={o1.x}
          cy={o1.y}
          r={300}
          fill="#9333ea"
          opacity={0.20}
          filter="url(#fx-xl)"
        />
        <circle
          cx={o2.x}
          cy={o2.y}
          r={300}
          fill="#1d4ed8"
          opacity={0.20}
          filter="url(#fx-xl)"
        />

        {/* ── 4. BOX OUTER EDGE GLOW (ambient rim light) ───────────────── */}
        <rect
          x={cx - BOX_W / 2 - 3}
          y={cy - BOX_H / 2 - 3}
          width={BOX_W + 6}
          height={BOX_H + 6}
          rx={CORNER_R + 3}
          fill="none"
          stroke="rgba(255,255,255,0.13)"
          strokeWidth={5}
          filter="url(#fx-md)"
        />

        {/* ── 5. PILL BOX ──────────────────────────────────────────────── */}
        {/* dark fill */}
        <rect
          x={cx - BOX_W / 2}
          y={cy - BOX_H / 2}
          width={BOX_W}
          height={BOX_H}
          rx={CORNER_R}
          fill="url(#boxFill)"
        />
        {/* crisp border */}
        <rect
          x={cx - BOX_W / 2}
          y={cy - BOX_H / 2}
          width={BOX_W}
          height={BOX_H}
          rx={CORNER_R}
          fill="none"
          stroke="rgba(255,255,255,0.24)"
          strokeWidth={1.5}
        />

        {/* ── 6. ORB MEDIUM GLOW (illuminates the border) ──────────────── */}
        <circle
          cx={o1.x}
          cy={o1.y}
          r={95}
          fill="#c026d3"
          opacity={0.60}
          filter="url(#fx-md)"
        />
        <circle
          cx={o2.x}
          cy={o2.y}
          r={95}
          fill="#2563eb"
          opacity={0.60}
          filter="url(#fx-md)"
        />

        {/* ── 7. ORB TIGHT GLOW (concentrated hot-spot) ────────────────── */}
        <circle
          cx={o1.x}
          cy={o1.y}
          r={38}
          fill="#e879f9"
          opacity={0.90}
          filter="url(#fx-sm)"
        />
        <circle
          cx={o2.x}
          cy={o2.y}
          r={38}
          fill="#93c5fd"
          opacity={0.90}
          filter="url(#fx-sm)"
        />

        {/* ── 8. ORB BRIGHT CORE ───────────────────────────────────────── */}
        <circle
          cx={o1.x}
          cy={o1.y}
          r={11}
          fill="white"
          opacity={0.92}
          filter="url(#fx-xs)"
        />
        <circle
          cx={o2.x}
          cy={o2.y}
          r={11}
          fill="white"
          opacity={0.92}
          filter="url(#fx-xs)"
        />
        {/* pure white sparkle point */}
        <circle cx={o1.x} cy={o1.y} r={4} fill="white" opacity={1} />
        <circle cx={o2.x} cy={o2.y} r={4} fill="white" opacity={1} />
      </svg>
    </div>
  );
};
