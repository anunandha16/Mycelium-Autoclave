/**
 * Keyboard and mouse input manager for Mycelium Autoclave.
 */
const inputManager = {
  /**
   * Initializes keyboard and mouse event listeners on the canvas and window.
   * @param {HTMLCanvasElement} canvas
   */
  init(canvas) {
    window.addEventListener("keydown", (e) => {
      const code = e.code;
      if (
        code === "Space" ||
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight"
      ) {
        e.preventDefault();
      }
      gameState.input.keys[code] = true;
    });

    window.addEventListener("keyup", (e) => {
      gameState.input.keys[e.code] = false;
    });

    window.addEventListener("blur", () => {
      gameState.input.keys = {};
      gameState.input.mouse.isDown = false;
    });

    canvas.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      gameState.input.mouse.x = (e.clientX - rect.left) * scaleX;
      gameState.input.mouse.y = (e.clientY - rect.top) * scaleY;
    });

    canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) {
        gameState.input.mouse.isDown = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        gameState.input.mouse.isDown = false;
      }
    });
  },

  isLeftPressed() {
    const k = gameState.input.keys;
    return Boolean(k.ArrowLeft || k.KeyA);
  },

  isRightPressed() {
    const k = gameState.input.keys;
    return Boolean(k.ArrowRight || k.KeyD);
  },

  isJumpPressed() {
    const k = gameState.input.keys;
    return Boolean(k.Space || k.ArrowUp || k.KeyW || gameState.input.mouse.isDown);
  },
};
