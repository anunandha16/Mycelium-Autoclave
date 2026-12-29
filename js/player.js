/**
 * Playable fungal explorer character for Mycelium Autoclave.
 */
const PLAYER_ANIM_STATE = Object.freeze({
  IDLE: "IDLE",
  WALK: "WALK",
  JUMP: "JUMP",
});

class Player {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.width = 34;
    this.height = 48;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.onGround = true;
    this.animState = PLAYER_ANIM_STATE.IDLE;
    this.animTimer = 0;
  }

  /**
   * Updates player position, movement state, and animation timer.
   * @param {number} dt - Delta time in seconds.
   */
  update(dt) {
    this.animTimer += dt;

    // Horizontal movement input
    const moveLeft = inputManager.isLeftPressed();
    const moveRight = inputManager.isRightPressed();
    if (moveLeft && !moveRight) {
      this.vx = -GAME_CONFIG.PHYSICS.PLAYER_SPEED;
    } else if (moveRight && !moveLeft) {
      this.vx = GAME_CONFIG.PHYSICS.PLAYER_SPEED;
    } else {
      this.vx = 0;
    }

    // Jump input when grounded
    if (this.onGround && inputManager.isJumpPressed()) {
      this.vy = -GAME_CONFIG.PHYSICS.JUMP_FORCE;
      this.onGround = false;
    }

    // Apply gravity every frame; ground/platform checks re-establish onGround
    const prevBottom = this.y + this.height;
    this.vy += GAME_CONFIG.PHYSICS.GRAVITY * dt;
    this.onGround = false;

    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Platform collision detection
    platformManager.resolveCollisions(this, prevBottom);

    // Clamp to cavern floor (y = HEIGHT - 56)
    const floorY = GAME_CONFIG.CANVAS.HEIGHT - 56 - this.height;
    if (this.y >= floorY) {
      this.y = floorY;
      this.vy = 0;
      this.onGround = true;
    }

    // Clamp horizontally within screen bounds
    const maxX = GAME_CONFIG.CANVAS.WIDTH - this.width;
    if (this.x < 0) {
      this.x = 0;
      this.vx = 0;
    } else if (this.x > maxX) {
      this.x = maxX;
      this.vx = 0;
    }

    // Update facing direction
    if (this.vx > 5) {
      this.facing = 1;
    } else if (this.vx < -5) {
      this.facing = -1;
    }

    // Determine animation state
    if (!this.onGround) {
      this.animState = PLAYER_ANIM_STATE.JUMP;
    } else if (Math.abs(this.vx) > 10) {
      this.animState = PLAYER_ANIM_STATE.WALK;
    } else {
      this.animState = PLAYER_ANIM_STATE.IDLE;
    }
  }

  /**
   * Renders the fungal explorer sprite with state-driven animations.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    ctx.save();

    const centerX = this.x + this.width / 2;
    const baseY = this.y + this.height;
    ctx.translate(centerX, baseY);
    ctx.scale(this.facing, 1);

    // Animation offsets
    let bodyBob = 0;
    let leftLegAngle = 0;
    let rightLegAngle = 0;
    let armSwing = 0;

    if (this.animState === PLAYER_ANIM_STATE.IDLE) {
      bodyBob = Math.sin(this.animTimer * 3.2) * 1.5;
    } else if (this.animState === PLAYER_ANIM_STATE.WALK) {
      const stride = Math.sin(this.animTimer * 12);
      bodyBob = Math.abs(stride) * -2.5;
      leftLegAngle = stride * 0.45;
      rightLegAngle = -stride * 0.45;
      armSwing = -stride * 0.35;
    } else if (this.animState === PLAYER_ANIM_STATE.JUMP) {
      bodyBob = -2;
      leftLegAngle = -0.35;
      rightLegAngle = 0.25;
      armSwing = -0.5;
    }

    // Autoclave backpack tank
    ctx.fillStyle = "#2b4248";
    ctx.fillRect(-15, -38 + bodyBob, 8, 22);
    ctx.fillStyle = "#ff6b4a";
    ctx.fillRect(-13, -34 + bodyBob, 4, 6);

    // Legs
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#1f3338";

    ctx.save();
    ctx.translate(-5, -14 + bodyBob);
    ctx.rotate(leftLegAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 13);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(5, -14 + bodyBob);
    ctx.rotate(rightLegAngle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 13);
    ctx.stroke();
    ctx.restore();

    // Torso (protective bio-suit)
    ctx.fillStyle = "#3a6360";
    ctx.fillRect(-9, -36 + bodyBob, 18, 23);

    // Helmet & bioluminescent visor
    ctx.fillStyle = "#c8e6df";
    ctx.beginPath();
    ctx.arc(0, -42 + bodyBob, 10, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#2ee6a6";
    ctx.fillRect(1, -45 + bodyBob, 8, 6);

    // Front arm
    ctx.save();
    ctx.translate(4, -31 + bodyBob);
    ctx.rotate(armSwing);
    ctx.strokeStyle = "#4d7f7a";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(4, 12);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }
}
