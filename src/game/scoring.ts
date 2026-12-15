import {
  ARTIFACT_BONUS,
  ARTIFACT_OXYGEN_PTS,
  FRAGMENT_PTS,
  MOONSTONE_PTS,
  MOONSTONE_PTS_BLIND,
  STREAK_X2_AT,
  STREAK_X3_AT,
} from '../constants/config';

/** Consecutive valuable finds raise moonstone value; silt or a shaft kills it. */
export function streakMultiplier(streak: number): number {
  if (streak >= STREAK_X3_AT) {
    return 3;
  }
  if (streak >= STREAK_X2_AT) {
    return 2;
  }
  return 1;
}

export function moonstoneBase(assistOn: boolean): number {
  return assistOn ? MOONSTONE_PTS : MOONSTONE_PTS_BLIND;
}

/** `streak` is the streak AFTER this find has been counted. */
export function moonstonePoints(streak: number, assistOn: boolean): number {
  return moonstoneBase(assistOn) * streakMultiplier(streak);
}

export function fragmentPoints(): number {
  return FRAGMENT_PTS;
}

export function artifactPoints(oxygenLeft: number): number {
  return ARTIFACT_BONUS + Math.max(0, Math.round(oxygenLeft)) * ARTIFACT_OXYGEN_PTS;
}

/** Share of scans that actually produced a moonstone or a fragment. */
export function scanEfficiency(valuableFinds: number, scans: number): number {
  if (scans <= 0) {
    return 0;
  }
  return Math.round((valuableFinds / scans) * 100);
}
