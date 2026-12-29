/**
 * Single-screen camera system for Mycelium Autoclave.
 * Supports viewport bounds and subtle screen-shake effects.
 */
const camera = {
  x: 0,
  y: 0,
  width: GAME_CONFIG.CANVAS.WIDTH,
  height: GAME_CONFIG.CANVAS.HEIGHT,
  shakeIntensity: 0,
  shakeDuration: 0,
  shakeTimer: 0,
  offsetX: 0,
  offsetY: 0,

  /**
   * Triggers a temporary screen shake effect.
   * @param {number} intensity - Maximum pixel offset.
   * @param {number} duration - Duration in seconds.
   */
  shake(intensity, duration) {
    this.shakeIntensity = intensity;
    this.shakeDuration = duration;
    this.shakeTimer = duration;
  },

  /**
   * Updates camera state and screen shake offsets.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      const progress = this.shakeDuration > 0 ? this.shakeTimer / this.shakeDuration : 0;
      const currentIntensity = this.shakeIntensity * progress;
      this.offsetX = (Math.random() * 2 - 1) * currentIntensity;
      this.offsetY = (Math.random() * 2 - 1) * currentIntensity;
    } else {
      this.offsetX = 0;
      this.offsetY = 0;
    }
  },

  /**
   * Applies camera transform to the 2D rendering context.
   * @param {CanvasRenderingContext2D} ctx
   */
  apply(ctx) {
    ctx.save();
    ctx.translate(Math.round(this.offsetX - this.x), Math.round(this.offsetY - this.y));
  },

  /**
   * Restores the 2D rendering context after camera transform.
   * @param {CanvasRenderingContext2D} ctx
   */
  reset(ctx) {
    ctx.restore();
  },
};
