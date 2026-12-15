/**
 * JewelsSalvage — tuning constants.
 * Pure values only: no react-native import here, so the pure-logic modules in
 * src/game can be unit-tested without a renderer. Screen geometry that needs
 * Dimensions lives in src/constants/layout.ts.
 */

// ---------------------------------------------------------------- loader ---
// 8000 ms exactly (CLAUDE-game-common 2.1 / CLAUDE.md #13). The capture agent
// needs 4-6 s of start-up overhead before its first frame; anything shorter
// races it and the Loader is never photographed.
export const LOADER_DURATION_MS = 8000;
// The progress-bar tween is decoupled from the transition timer: a `width`
// tween is JS-driven and repaints every frame, and a window that never idles
// wedges uiautomator.
export const LOADER_BAR_ANIM_MS = 1200;
export const LOADER_FADE_MS = 260;

// ----------------------------------------------------------------- board ---
export const BOARD_COLS = 6;
export const BOARD_ROWS = 6;
export const ENTRY_COL = 2;
export const ENTRY_ROW = 5;
export const ENTRY_INDEX = ENTRY_ROW * BOARD_COLS + ENTRY_COL; // 32

// --------------------------------------------------------------- oxygen ---
export const OXYGEN_MAX = 100;
export const SCAN_BASE = 4;
export const SCAN_PER_STEP = 2;
export const AIR_POCKET = 18;
export const SHAFT_PENALTY = 20;
export const OXYGEN_WARN = 40;
export const OXYGEN_CRITICAL = 20;

// -------------------------------------------------------------- scoring ---
export const MOONSTONE_PTS = 120;
export const MOONSTONE_PTS_BLIND = 150; // sonar assist OFF pays +25 %
export const FRAGMENT_PTS = 250;
export const ARTIFACT_BONUS = 1500;
export const ARTIFACT_OXYGEN_PTS = 5;
export const STREAK_X2_AT = 3;
export const STREAK_X3_AT = 5;
export const FRAGMENTS_PER_ARTIFACT = 4;

// ------------------------------------------------------------ generator ---
export const GEN_MAX_ATTEMPTS = 20;
export const SOLVABLE_TOUR_MAX = 92;

// --------------------------------------------------------------- timing ---
export const SCAN_ANIM_MS = 520;
export const SCAN_FLIP_MS = 100;
export const OXYGEN_TWEEN_MS = 320;
export const ASSEMBLE_MS = 700;
export const SCORE_COUNT_MS = 900;
export const RESULT_DELAY_MS = 1200;
export const SHAKE_MS = 260;

// Idle backstop — purely a capture contract, see useIdleCommit.
export const AUTO_SURFACE_MS = 26000;
export const ENGAGED_MS = 9000;
export const MIN_MS_FROM_MOUNT = 24000;
