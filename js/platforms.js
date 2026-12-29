/**
 * Solid platforms, fungal surfaces, and 4-sided AABB collision resolution.
 */
const platformManager = {
  /**
   * Initializes default platforms in gameState.entities.platforms.
   */
  initDefaultPlatforms() {
    gameState.entities.platforms = [
      { x: 150, y: 440, width: 160, height: 20, type: "fungal" },
      { x: 380, y: 360, width: 180, height: 22, type: "solid" },
      { x: 640, y: 290, width: 160, height: 20, type: "fungal" },
      { x: 410, y: 205, width: 140, height: 20, type: "solid" },
      { x: 110, y: 280, width: 130, height: 20, type: "fungal" },
    ];
  },

  /**
   * Checks AABB overlap between two rectangles.
   */
  intersects(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  },

  /**
   * Resolves horizontal collisions against solid platforms.
   * @param {Player} player
   */
  resolveHorizontal(player) {
    for (const plat of gameState.entities.platforms) {
      if (this.intersects(player, plat)) {
        if (player.vx > 0) {
          player.x = plat.x - player.width;
          player.vx = 0;
        } else if (player.vx < 0) {
          player.x = plat.x + plat.width;
          player.vx = 0;
        }
      }
    }
  },

  /**
   * Resolves vertical collisions (landing on top or hitting underside) against solid platforms.
   * @param {Player} player
   */
  resolveVertical(player) {
    for (const plat of gameState.entities.platforms) {
      if (this.intersects(player, plat)) {
        if (player.vy > 0) {
          player.y = plat.y - player.height;
          player.vy = 0;
          player.onGround = true;
        } else if (player.vy < 0) {
          player.y = plat.y + plat.height;
          player.vy = 0;
        }
      }
    }
  },

  /**
   * Enforces safe movement boundaries within the chamber.
   * @param {Player} player
   */
  resolveWorldBounds(player) {
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;
    const floorY = HEIGHT - 56 - player.height;

    if (player.x < 0) {
      player.x = 0;
      player.vx = 0;
    } else if (player.x + player.width > WIDTH) {
      player.x = WIDTH - player.width;
      player.vx = 0;
    }

    if (player.y < 0) {
      player.y = 0;
      player.vy = 0;
    } else if (player.y >= floorY) {
      player.y = floorY;
      player.vy = 0;
      player.onGround = true;
    }
  },

  /**
   * Renders solid and fungal surface platforms.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const plat of gameState.entities.platforms) {
      if (plat.type === "fungal") {
        ctx.fillStyle = "#16302b";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        ctx.fillStyle = "#9eff6e";
        ctx.fillRect(plat.x, plat.y, plat.width, 4);
      } else {
        ctx.fillStyle = "#1c2b33";
        ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
        ctx.fillStyle = "#2ee6a6";
        ctx.fillRect(plat.x, plat.y, plat.width, 3);
      }
    }
  },
};

