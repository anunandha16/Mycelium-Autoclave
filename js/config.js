/**
 * Global game configuration for Mycelium Autoclave.
 */
const GAME_CONFIG = {
  CANVAS: {
    WIDTH: 960,
    HEIGHT: 600,
    BG_COLOR: "#0b1318",
    GRID_SIZE: 32,
  },
  TIMING: {
    TARGET_FPS: 60,
    MAX_DELTA_SEC: 0.05,
  },
  PHYSICS: {
    GRAVITY: 1400,
    FRICTION: 0.85,
    PLAYER_SPEED: 320,
    JUMP_FORCE: 560,
  },
  PALETTE: {
    CHAMBER_BORDER: "#2ee6a6",
    GRID_LINE: "rgba(46, 230, 166, 0.08)",
    SPORE_GLOW: "#9eff6e",
    HEAT_CORE: "#ff6b4a",
    TEXT_PRIMARY: "#e6f4f1",
    TEXT_MUTED: "#7fa09a",
  },
  LEVELS: {
    TOTAL: 2,
    INITIAL: 1,
  },
  AUTOCLAVE: {
    MAX_PRESSURE: 100,
    INITIAL_PRESSURE: 100,
    PRESSURE_DECAY_PER_SEC: 1.5,
  },
};
