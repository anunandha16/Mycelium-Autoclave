/**
 * Subterranean fungal grove environment and visual atmosphere for Mycelium Autoclave.
 */
const world = {
  motes: [],
  mushrooms: [
    { x: 95, y: 540, stemH: 72, capR: 34, color: "#2ee6a6", phase: 0.2 },
    { x: 210, y: 548, stemH: 48, capR: 22, color: "#9eff6e", phase: 1.4 },
    { x: 745, y: 542, stemH: 64, capR: 30, color: "#2ee6a6", phase: 2.6 },
    { x: 865, y: 536, stemH: 82, capR: 38, color: "#5ef2d6", phase: 0.9 },
  ],
  roots: [
    { x: 70, len: 95, sway: 0.8 },
    { x: 185, len: 65, sway: 1.2 },
    { x: 340, len: 110, sway: 0.6 },
    { x: 580, len: 80, sway: 1.0 },
    { x: 790, len: 105, sway: 0.7 },
    { x: 900, len: 70, sway: 1.3 },
  ],

  /**
   * Initializes ambient floating spore motes.
   */
  init() {
    this.motes = [];
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;
    for (let i = 0; i < 36; i++) {
      this.motes.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        r: 1.2 + Math.random() * 2.2,
        vy: 10 + Math.random() * 18,
        drift: 0.5 + Math.random() * 1.5,
        phase: Math.random() * Math.PI * 2,
      });
    }
  },

  /**
   * Updates ambient world animations.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;
    for (const mote of this.motes) {
      mote.y -= mote.vy * dt;
      mote.x += Math.sin(gameState.elapsedTime * mote.drift + mote.phase) * 12 * dt;
      if (mote.y < -10) {
        mote.y = HEIGHT + 10;
        mote.x = Math.random() * WIDTH;
      }
    }
  },

  /**
   * Renders the underground cavern background and distant rock strata.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderBackground(ctx) {
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;
    const isLevel2 = gameState.currentLevel === 2;
    const grad = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    if (isLevel2) {
      grad.addColorStop(0, "#0b060a");
      grad.addColorStop(0.55, "#190d14");
      grad.addColorStop(1, "#261419");
    } else {
      grad.addColorStop(0, "#05090c");
      grad.addColorStop(0.55, "#0b161c");
      grad.addColorStop(1, "#102127");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    // Distant cavern arch silhouettes
    ctx.fillStyle = "rgba(8, 16, 20, 0.75)";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(WIDTH, 0);
    ctx.lineTo(WIDTH, 110);
    ctx.quadraticCurveTo(WIDTH * 0.75, 45, WIDTH * 0.5, 95);
    ctx.quadraticCurveTo(WIDTH * 0.25, 40, 0, 115);
    ctx.closePath();
    ctx.fill();
  },

  /**
   * Renders hanging ceiling roots and creeping mycelium tendrils.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderRoots(ctx) {
    ctx.strokeStyle = "#1c3330";
    ctx.lineWidth = 3;
    for (const root of this.roots) {
      const swayOffset = Math.sin(gameState.elapsedTime * root.sway) * 6;
      ctx.beginPath();
      ctx.moveTo(root.x, 0);
      ctx.quadraticCurveTo(
        root.x + swayOffset * 0.5,
        root.len * 0.5,
        root.x + swayOffset,
        root.len
      );
      ctx.stroke();
    }
  },

  /**
   * Renders bioluminescent mushrooms and organic floor moss.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderFungalStructures(ctx) {
    const { WIDTH, HEIGHT } = GAME_CONFIG.CANVAS;

    // Organic cavern floor
    ctx.fillStyle = "#0e1d1e";
    ctx.fillRect(0, HEIGHT - 56, WIDTH, 56);
    ctx.fillStyle = "rgba(46, 230, 166, 0.16)";
    ctx.fillRect(0, HEIGHT - 56, WIDTH, 3);

    for (const m of this.mushrooms) {
      const pulse = 0.65 + 0.35 * Math.sin(gameState.elapsedTime * 2.2 + m.phase);

      // Bioluminescent aura
      const glow = ctx.createRadialGradient(
        m.x,
        m.y - m.stemH,
        4,
        m.x,
        m.y - m.stemH,
        m.capR * 2.1
      );
      glow.addColorStop(0, `rgba(46, 230, 166, ${(0.28 * pulse).toFixed(2)})`);
      glow.addColorStop(1, "rgba(46, 230, 166, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(m.x, m.y - m.stemH, m.capR * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Stem
      ctx.fillStyle = "#8ab8ad";
      ctx.fillRect(m.x - 5, m.y - m.stemH, 10, m.stemH);

      // Cap
      ctx.fillStyle = m.color;
      ctx.beginPath();
      ctx.arc(m.x, m.y - m.stemH, m.capR, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
    }
  },

  /**
   * Renders floating ambient spore motes.
   * @param {CanvasRenderingContext2D} ctx
   */
  renderMotes(ctx) {
    for (const mote of this.motes) {
      const alpha = 0.35 + 0.35 * Math.sin(gameState.elapsedTime * 2 + mote.phase);
      ctx.fillStyle = `rgba(158, 255, 110, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.r, 0, Math.PI * 2);
      ctx.fill();
    }
  },

  /**
   * Renders the complete subterranean fungal grove environment.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    this.renderBackground(ctx);
    this.renderRoots(ctx);
    this.renderFungalStructures(ctx);
    this.renderMotes(ctx);
  },
};
