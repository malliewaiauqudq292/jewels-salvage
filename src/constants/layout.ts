import { Dimensions } from 'react-native';

import { BOARD_COLS, BOARD_ROWS } from './config';

const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

export { SCREEN_W, SCREEN_H };

export const HEADER_TOP_PAD = 44; // status-bar clearance (CLAUDE.md #6)
export const HEADER_BAR_H = 56;
export const HEADER_H = HEADER_TOP_PAD + HEADER_BAR_H; // 100

// Each value below is the block's height PLUS its top margin, so the board
// budget below matches the real flow exactly and can never overflow.
export const HUD_H = 70;
export const HINT_H = 20;
export const TRAY_H = 68;

// Floating controls sit absolutely at the bottom of GameScreen.
export const ACTION_BAR_BOTTOM = 118;
export const ACTION_BAR_H = 60;
export const SECONDARY_ROW_BOTTOM = 52;
export const SECONDARY_ROW_H = 50;
export const GAME_BOTTOM_INSET = ACTION_BAR_BOTTOM + ACTION_BAR_H + 10; // 188

const GAME_RESERVED_H =
  HEADER_H + HUD_H + HINT_H + TRAY_H + GAME_BOTTOM_INSET + 6; // +6 slack

// Board geometry — parent padding + border are part of the frame, so the
// cells can never stick out (CLAUDE.md #4 / #5).
export const BOARD_PAD = 8;
export const BOARD_BORDER = 2;
export const BOARD_FRAME = BOARD_PAD + BOARD_BORDER; // 10

const BOARD_MAX_W = Math.min(SCREEN_W - 32, 380);
// No generous floor here: the board must fit the space that is actually
// left, otherwise a short window pushes the cells past the rounded frame.
const BOARD_MAX_H = Math.max(180, SCREEN_H - GAME_RESERVED_H);
const BOARD_BOX = Math.min(BOARD_MAX_W, BOARD_MAX_H);

export const CELL = Math.max(
  30,
  Math.min(54, Math.floor((BOARD_BOX - 2 * BOARD_FRAME) / BOARD_COLS)),
);
export const CELL_GAP = 2;
export const CELL_FACE = CELL - 2 * CELL_GAP;

export const BOARD_W = CELL * BOARD_COLS + 2 * BOARD_FRAME;
export const BOARD_H = CELL * BOARD_ROWS + 2 * BOARD_FRAME;

export const CELL_SPRITE = Math.round(CELL_FACE * 0.68);
export const DIVER_SPRITE = Math.round(CELL_FACE * 0.58);
