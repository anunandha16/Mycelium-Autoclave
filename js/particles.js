/**
 * Particle effects system for steam bursts and bioluminescent spore sparks.
 */
const particleSystem = {
  /**
   * Spawns a burst of particles at (x, y).
   * @param {number} x
   * @param {number} y
   * @param {string} color
   * @param {number} count
   */
  emit(x, y, color = "#9eff6e", count = 12) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 35 + Math.random() * 95;
      gameState.entities.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 20,
        radius: 2 + Math.random() * 2.5,
        life: 0.4 + Math.random() * 0.35,
        maxLife: 0.75,
        color,
      });
    }
  },

  /**
   * Updates all active particles.
   * @param {number} dt
   */
  update(dt) {
    const list = gameState.entities.particles;
    for (let i = list.length - 1; i >= 0; i--) {
      const p = list[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) {
        list.splice(i, 1);
      }
    }
  },

  /**
   * Renders all active particles.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const p of gameState.entities.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  },
};
