/**
 * Platform definitions, collision resolution, and rendering for Mycelium Autoclave.
 */
const platformManager = {
  /**
   * Initializes default platforms in gameState.entities.platforms.
   */
  initDefaultPlatforms() {
    gameState.entities.platforms = [
      { x: 160, y: 440, width: 150, height: 18 },
      { x: 390, y: 360, width: 170, height: 18 },
      { x: 640, y: 290, width: 150, height: 18 },
      { x: 420, y: 210, width: 130, height: 18 },
    ];
  },

  /**
   * Resolves downward landing collisions between player and platforms.
   * @param {Player} player
   * @param {number} prevBottom - Player's bottom Y before this frame's vertical step.
   */
  resolveCollisions(player, prevBottom) {
    if (player.vy < 0) {
      return;
    }

    const currBottom = player.y + player.height;
    for (const plat of gameState.entities.platforms) {
      const withinX =
        player.x + player.width > plat.x + 4 && player.x < plat.x + plat.width - 4;
      const crossedTop = prevBottom <= plat.y + 4 && currBottom >= plat.y;

      if (withinX && crossedTop) {
        player.y = plat.y - player.height;
        player.vy = 0;
        player.onGround = true;
        return;
      }
    }
  },

  /**
   * Renders all platforms with bioluminescent fungal trim.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const plat of gameState.entities.platforms) {
      ctx.fillStyle = "#172d32";
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);

      ctx.fillStyle = "#2ee6a6";
      ctx.fillRect(plat.x, plat.y, plat.width, 3);
    }
  },
};
