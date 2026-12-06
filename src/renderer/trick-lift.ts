import { FOLK_VALLEY_CONFIG, type Discipline, type GameConfig, type RiderId } from '../engine';

/**
 * How high a trick leaves the ground, as a fraction of the scene's jump arc: 1 for a trick
 * launched off the ramp, 0 for a trick done on the ground. Presentation data only; the
 * engine has already decided the trick and its outcome (rule 4). Looked up by the rider's
 * discipline, with per-trick overrides, so a new discipline or trick is a line here, never a
 * special case on a rider's name.
 */
export interface LiftTable {
  /** Each discipline's lift for a trick with no override. */
  readonly discipline: { readonly [D in Discipline]: number };
  /** Overrides by discipline and trick id. */
  readonly trick?: { readonly [D in Discipline]?: { readonly [trickId: string]: number } };
}

export const TRICK_LIFT: LiftTable = {
  discipline: { bmx: 1, skate: 1, scooter: 1, flatland: 0 },
  trick: {
    // Flatland is ridden on flat ground; the cliffhanger has a small hop up onto the bike.
    flatland: { cliffhanger: 0.12 },
  },
};

/** A trick's lift for a rider, 0 to 1. */
export type TrickLift = (rider: RiderId, trickId: string) => number;

/** The lift lookup for a configuration's riders: each rider's discipline, then the table. */
export function trickLift(config: Pick<GameConfig, 'riders'>, table: LiftTable = TRICK_LIFT): TrickLift {
  const disciplines = new Map<string, Discipline>(config.riders.map((r) => [r.id, r.discipline]));
  return (rider, trickId) => {
    const discipline = disciplines.get(rider);
    if (discipline === undefined) return 1;
    const lift = table.trick?.[discipline]?.[trickId] ?? table.discipline[discipline];
    return Math.min(1, Math.max(0, lift));
  };
}

/** The lift of the shipped configuration's riders. */
export const SHIPPED_LIFT: TrickLift = trickLift(FOLK_VALLEY_CONFIG);
