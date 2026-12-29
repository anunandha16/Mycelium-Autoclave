/**
 * Sealed autoclave trays and sterilization progress system.
 */
const trayManager = {
  trays: [],

  /**
   * Initializes sealed autoclave trays linked to steam valves.
   */
  init() {
    this.trays = [
      { id: 0, x: 130, y: 242, width: 44, height: 18, valveId: 0, requiredPressure: 35, progress: 0, sterilized: false, failed: false, label: "T-1" },
      { id: 1, x: 420, y: 322, width: 44, height: 18, valveId: 1, requiredPressure: 45, progress: 0, sterilized: false, failed: false, label: "T-2" },
      { id: 2, x: 430, y: 167, width: 44, height: 18, valveId: 2, requiredPressure: 55, progress: 0, sterilized: false, failed: false, label: "T-3" },
      { id: 3, x: 670, y: 252, width: 44, height: 18, valveId: 3, requiredPressure: 65, progress: 0, sterilized: false, failed: false, label: "T-4" },
    ];
  },

  /**
   * Updates sterilization progress for each sealed tray.
   * Sterilization only progresses within the safe pressure band.
   * @param {number} dt
   */
  update(dt) {
    const inSafeBand = pressureSystem.status === "SAFE";

    for (const tray of this.trays) {
      if (tray.sterilized || tray.failed) {
        continue;
      }

      const valve = valveManager.valves.find((v) => v.id === tray.valveId);
      if (!valve || !valve.isOpen) {
        continue;
      }

      if (pressureSystem.status === "HIGH") {
        tray.failed = true;
        camera.shake(4, 0.2);
        continue;
      }

      if (inSafeBand && gameState.pressure >= tray.requiredPressure) {
        tray.progress = Math.min(100, tray.progress + 24 * dt);
        if (tray.progress >= 100) {
          tray.sterilized = true;
          gameState.score += 100;
          audioManager.playSterilizeChime();
          particleSystem.emit(tray.x + tray.width / 2, tray.y, "#9eff6e", 18);
        }
      }
    }
  },

  /**
   * Renders sealed autoclave trays and sterilization feedback.
   * @param {CanvasRenderingContext2D} ctx
   */
  render(ctx) {
    for (const tray of this.trays) {
      ctx.save();

      // Tray body
      ctx.fillStyle = "#122229";
      ctx.fillRect(tray.x, tray.y, tray.width, tray.height);
      ctx.lineWidth = 2;
      ctx.strokeStyle = tray.sterilized
        ? "#9eff6e"
        : tray.failed
        ? "#ff6b4a"
        : "#2ee6a6";
      ctx.strokeRect(tray.x, tray.y, tray.width, tray.height);

      // Progress bar inside tray
      const fillW = ((tray.width - 4) * tray.progress) / 100;
      if (fillW > 0) {
        ctx.fillStyle = tray.failed ? "#ff6b4a" : "#2ee6a6";
        ctx.fillRect(tray.x + 2, tray.y + 2, fillW, tray.height - 4);
      }

      // Status / feedback text
      ctx.font = "700 10px Consolas, monospace";
      ctx.textAlign = "center";
      if (tray.sterilized) {
        ctx.fillStyle = "#9eff6e";
        ctx.fillText("STERILIZED", tray.x + tray.width / 2, tray.y - 6);
      } else if (tray.failed) {
        ctx.fillStyle = "#ff6b4a";
        ctx.fillText("OVERPRESSURE", tray.x + tray.width / 2, tray.y - 6);
      } else {
        ctx.fillStyle = "#7fa09a";
        ctx.fillText(`${tray.label} >=${tray.requiredPressure}%`, tray.x + tray.width / 2, tray.y - 6);
      }

      ctx.restore();
    }
  },
};
