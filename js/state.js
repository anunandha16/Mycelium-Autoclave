/**
 * Global game state enum and mutable state container.
 */
const GAME_STATE = Object.freeze({
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  LEVEL_COMPLETE: "LEVEL_COMPLETE",
  WIN: "WIN",
  GAME_OVER: "GAME_OVER",
});

const gameState = {
  mode: GAME_STATE.PLAYING,
  currentLevel: GAME_CONFIG.LEVELS.INITIAL,
  score: 0,
  movesRemaining: 8,
  maxMoves: 8,
  pressure: GAME_CONFIG.AUTOCLAVE.INITIAL_PRESSURE,
  elapsedTime: 0,
  fps: GAME_CONFIG.TIMING.TARGET_FPS,
  frameCount: 0,
  isRunning: false,
  entities: {
    player: null,
    spores: [],
    platforms: [],
    hazards: [],
    particles: [],
  },
  input: {
    keys: {},
    mouse: {
      x: 0,
      y: 0,
      isDown: false,
    },
  },
};

/**
 * Resets the global game state to initial values for a fresh run.
 */
function resetGameState() {
  gameState.mode = GAME_STATE.PLAYING;
  gameState.currentLevel = GAME_CONFIG.LEVELS.INITIAL;
  gameState.score = 0;
  gameState.movesRemaining = gameState.maxMoves;
  gameState.pressure = GAME_CONFIG.AUTOCLAVE.INITIAL_PRESSURE;
  gameState.elapsedTime = 0;
  gameState.frameCount = 0;
  gameState.entities.player = null;
  gameState.entities.spores = [];
  gameState.entities.platforms = [];
  gameState.entities.hazards = [];
  gameState.entities.particles = [];
}
