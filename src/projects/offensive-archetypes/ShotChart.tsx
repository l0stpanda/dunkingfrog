import { zoneStats, ZONES, type Level, type PlayerArchetype, type ZoneKey } from "./archetypes.ts";
import "./shotChart.css";

// Half a court seen from above, ten units to the foot, with the basket at the top.
const HOOP = { x: 250, y: 52.5 };
const INSIDE_ARC = "M30 0V142A237.5 237.5 0 0 0 470 142V0Z";
const RIM_AREA = `M210 0V${HOOP.y}A40 40 0 0 0 290 ${HOOP.y}V0Z`;

const SHAPES: Record<ZoneKey, { path: string; labels: [x: number, y: number][] }> = {
  above_break3: { path: "M0 142H500V370H0Z", labels: [[250, 340]] },
  corner3: { path: "M0 0H30V142H0ZM470 0H500V142H470Z", labels: [] },
  midrange: { path: INSIDE_ARC, labels: [[100, 110], [400, 110]] },
  paint_non_ra: { path: "M170 0H330V190H170Z", labels: [[250, 150]] },
  rim: { path: RIM_AREA, labels: [[250, 84]] },
};
// Painted back to front.
const ORDER: ZoneKey[] = ["above_break3", "corner3", "midrange", "paint_non_ra", "rim"];

const LEGEND: [Level, string][] = [
  [-2, "Well below average"],
  [-1, "Below"],
  [0, "Average"],
  [1, "Above"],
  [2, "Well above average"],
];

export const percent = (value: number) => `${Math.round(value * 100)}%`;
const levelClass = (level: Level) => `shot-level shot-level-${level ?? "none"}`;

export default function ShotChart({ player }: { player: PlayerArchetype }) {
  return (
    <figure>
      <svg viewBox="-46 0 592 370" role="img" aria-label="Field goal percentage by zone" className="w-full">
        {ORDER.map((zone) => {
          const { fg, averageFg, level } = zoneStats(player, zone);
          const { name } = ZONES.find((z) => z.key === zone)!;
          const text = level === null ? "–" : percent(fg);
          return (
            <g key={zone} className={levelClass(level)}>
              <title>
                {level === null
                  ? `${name}: too few shots`
                  : `${name}: ${percent(fg)}, average ${percent(averageFg)}`}
              </title>
              <path d={SHAPES[zone].path} />
              {SHAPES[zone].labels.map(([x, y]) => (
                <text key={x} x={x} y={y} textAnchor="middle">
                  {text}
                </text>
              ))}
              {/* The corners are too narrow for a label, so it sits beside them. */}
              {zone === "corner3" && (
                <g className="shot-outside">
                  <text x={-6} y={78} textAnchor="end">
                    {text}
                  </text>
                  <text x={506} y={78}>
                    {text}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        <g fill="none" className="shot-lines">
          <path d={INSIDE_ARC} />
          <path d={RIM_AREA} />
          <path d="M170 0V190H330V0M190 190A60 60 0 0 0 310 190" />
          <path d="M220 40H280" strokeWidth={4} />
          <circle cx={HOOP.x} cy={HOOP.y - 5} r={7.5} />
        </g>
      </svg>
      <figcaption className="mt-4 text-sm text-muted">
        <p>FG% in each zone, colored against the average for that zone</p>
        <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
          {LEGEND.map(([level, label]) => (
            <li key={label} className="flex items-center gap-1.5">
              <span aria-hidden className={`size-3 ${levelClass(level)}`} />
              {label}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
