/**
 * Moving spore dead-end hazards with timed patrol patterns and player collision.
 */
const hazardManager = {
  invulnTimer: 0,

  /**
   * Initializes hazards for the current level.
   * @param {Array} hazardDefs
   */
  init(hazardDefs = []) {
    this.invulnTimer = 0;
    gameState.entities.hazards = hazardDefs.map((h) => ({
      ...h,
      x: h.baseX,
      y: h.baseY,
    }));
  },

  /**
   * Updates timed hazard movement and checks player collision.
   * @param {number} dt
   * @param {Player} player
   */
  update(dt, player) {
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    }

    for (const h of gameState.entities.hazards) {
      h.x = h.baseX + Math.sin(gameState.elapsedTime * h.speed + h.phase) * h.rangeX;
      h.y = h.baseY + Math.cos(gameState.elapsedTime * h.speed + h.phase) * h.rangeY;

      if (player && this.invulnTimer <= 0 && this.checkPlayerCollision(h, player)) {
        this.invulnTimer = 1.0;
        camera.shake(6, 0.25);
        gameState.movesRemaining = Math.max(0, gameState.movesRemaining - 1);
        player.vy = -260;
      }
    }
  },

  /**
   * Circle-vs-AABB collision check between a spore hazard and the player.
   */
  checkPlayerCollision(hazard, player) {
    const closestX = Math.max(player.x, Math.min(hazard.x, player.x + player.width));
    const closestY = Math.max(player.y, Math.min(hazard.y, player.y + player.height));
    const dx = hazard.x - closestX;
    const dy = hazard.y - closestY;
    return dx * dx + dy * dy < hazard.radius * hazard.radius;
  },

  /**
   * Renders moving spore dead-end hazards.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const h of gameState.entities.hazards) {
      const pulse = 0.75 + 0.25 * Math.sin(gameState.elapsedTime * 5 + h.phase);

      ctx.save();
      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius * 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 107, 74, ${(0.18 * pulse).toFixed(2)})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#ff6b4a";
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = "#ffd166";
      ctx.stroke();
      ctx.restore();
    }
  },
};
