// Pure rating logic (no database), so pages, cards and client components can all use it.
//
// Every player has six stats from 0 to 99, stored in the same order:
//   outfield players:  PAC  SHO  PAS  DRI  DEF  PHY
//   goalkeepers:       DIV  HAN  KIC  REF  SPD  POS

export const OUTFIELD_LABELS = ["PAC", "SHO", "PAS", "DRI", "DEF", "PHY"];
export const KEEPER_LABELS = ["DIV", "HAN", "KIC", "REF", "SPD", "POS"];
export const OUTFIELD_NAMES = ["Pace", "Shooting", "Passing", "Dribbling", "Defending", "Physical"];
export const KEEPER_NAMES = ["Diving", "Handling", "Kicking", "Reflexes", "Speed", "Positioning"];

export const DEFAULT_STAT = 50;

// How much each stat counts towards the overall rating, by position (each row adds up to 1)
const WEIGHTS = {
  Forward:    [0.22, 0.33, 0.10, 0.20, 0.05, 0.10],
  Midfielder: [0.10, 0.12, 0.28, 0.22, 0.15, 0.13],
  Defender:   [0.13, 0.04, 0.10, 0.08, 0.42, 0.23],
  Goalkeeper: [0.24, 0.22, 0.10, 0.26, 0.04, 0.14],
};

export function isKeeper(position) {
  return position === "Goalkeeper";
}
export function statLabels(position) {
  return isKeeper(position) ? KEEPER_LABELS : OUTFIELD_LABELS;
}
export function statNames(position) {
  return isKeeper(position) ? KEEPER_NAMES : OUTFIELD_NAMES;
}

// A whole number from 0 to 99. Anything that is not a number becomes the fallback.
export function clampStat(value, fallback = DEFAULT_STAT) {
  const n = Math.round(Number(value));
  if (!Number.isFinite(n)) return fallback;
  return Math.min(99, Math.max(0, n));
}

// The overall rating (0 to 99) from the six stats and the player's position
export function overallOf(position, stats) {
  const w = WEIGHTS[position] ?? WEIGHTS.Midfielder;
  const sum = w.reduce((total, weight, i) => total + weight * clampStat(stats[i]), 0);
  return clampStat(sum);
}

// Card tiers by overall rating
export const TIERS = [
  { key: "lion", min: 85, label: "Lion" },
  { key: "gold", min: 75, label: "Gold" },
  { key: "silver", min: 60, label: "Silver" },
  { key: "bronze", min: 0, label: "Bronze" },
];
export function tierOf(overall) {
  return (TIERS.find((t) => overall >= t.min) ?? TIERS[TIERS.length - 1]).key;
}
export function tierLabel(key) {
  return TIERS.find((t) => t.key === key)?.label ?? "Bronze";
}
