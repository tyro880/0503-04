export const TILE_SIZE = 40;
export const MAP_WIDTH = 15;
export const MAP_HEIGHT = 13;

export const PLAYER_INITIAL_SPEED = 3;
export const PLAYER_INITIAL_BOMBS = 1;
export const PLAYER_INITIAL_RANGE = 2;
export const PLAYER_INITIAL_HP = 1;

export const BOMB_DELAY = 3000;
export const EXPLOSION_DURATION = 500;

export const TILE_TYPES = {
  EMPTY: 0,
  WALL: 1,
  BRICK: 2,
};

export const ITEM_TYPES = {
  SPEED: 'speed',
  BOMB: 'bomb',
  RANGE: 'range',
  PIERCE: 'pierce',
};

export const ITEM_COLORS = {
  [ITEM_TYPES.SPEED]: '#FF4444',
  [ITEM_TYPES.BOMB]: '#4488FF',
  [ITEM_TYPES.RANGE]: '#FFCC00',
  [ITEM_TYPES.PIERCE]: '#9932CC',
};

export const COLORS = {
  FLOOR: '#4CAF50',
  FLOOR_DARK: '#388E3C',
  WALL: '#607D8B',
  WALL_DARK: '#455A64',
  BRICK: '#8B4513',
  BRICK_DARK: '#654321',
  BOMB: '#1a1a1a',
  BOMB_FUSE: '#FF6600',
  EXPLOSION_CENTER: '#FFD700',
  EXPLOSION_MID: '#FF8C00',
  EXPLOSION_EDGE: '#FF4500',
  PLAYER_1: '#FF6B6B',
  PLAYER_2: '#4ECDC4',
  AI_1: '#FF9F43',
  AI_2: '#EE5A24',
};

export const GAME_OUTCOME = {
  ONGOING: 'ongoing',
  WIN: 'win',
  LOSE: 'lose',
  DRAW: 'draw',
};

export const SERVER_URL = 'http://localhost:3003';
