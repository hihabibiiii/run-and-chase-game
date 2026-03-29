/**
 * Run & Chase Game - Complete Game Engine with Robust Game Loop
 * A production-level side-scrolling endless runner game
 * with customizable assets and modern UI
 */

// ==================== CONFIGURATION ====================
const CONFIG = {
  CANVAS_WIDTH: 0,
  CANVAS_HEIGHT: 0,
  GROUND_Y: 0,
  GRAVITY: 0.6,
  JUMP_STRENGTH: -12,
  RUNNER_WIDTH: 50,
  RUNNER_HEIGHT: 70,
  CHASER_WIDTH: 55,
  CHASER_HEIGHT: 75,
  OBSTACLE_WIDTH: 45,
  OBSTACLE_HEIGHT: 60,
  INITIAL_RUNNER_SPEED: 6,
  INITIAL_OBSTACLE_SPEED: 5,
  INITIAL_CHASER_SPEED: 4,
  OBSTACLE_SPAWN_RATE: 0.015,
  MAX_SPAWN_RATE: 0.045,
  DIFFICULTY_INCREASE_RATE: 0.0002,
};

// ==================== GLOBAL GAME STATE FLAGS ====================
let gameRunning = false; // TRUE = game loop is active
let gameOver = false; // TRUE = collision detected, game ended
let gamePaused = false; // TRUE = game is paused
let gameLoopId = null; // Store the animation frame ID

// ==================== GAME ENGINE ====================
class GameEngine {
  constructor() {
    this.score = 0;
    this.highScore = this.loadHighScore();
    this.elapsedTime = 0;
    this.gameStartTime = 0;
    this.lastObstacleX = CONFIG.CANVAS_WIDTH;
    this.minGap = 250;
    this.maxGap = 400;
    this.nextGap = this.getRandomGap();
    this.canvas = document.getElementById("gameCanvas");
    this.ctx = this.canvas.getContext("2d");

    this.runner = null;
    this.chaser = null;
    this.obstacles = [];
    this.coin = null;
    this.coinImage = null;
    this.spawnRate = CONFIG.OBSTACLE_SPAWN_RATE;
    this.lastObstacleX = CONFIG.CANVAS_WIDTH;
    this.nextGap = this.getRandomGap();
    this.assets = {
      runnerImage: null,
      chaserImage: null,
      obstacleImages: [],
      hitSound: null,
      jumpSound: null,
    };

    this.inputState = {
      spacePressed: false,
      touchPressed: false,
    };

    this.setupEventListeners();
    this.resizeCanvas();

    console.log("GameEngine initialized");
  }
  getRandomGap() {
    return Math.random() * (this.maxGap - this.minGap) + this.minGap;
  }
  setupEventListeners() {
    window.addEventListener("resize", () => this.resizeCanvas());
    document.addEventListener("keydown", (e) => this.handleKeyDown(e));
    document.addEventListener("keyup", (e) => this.handleKeyUp(e));
    document.addEventListener("touchstart", () => this.handleTouchStart());
    document.addEventListener("touchend", () => this.handleTouchEnd());

    document
      .getElementById("pauseButton")
      .addEventListener("click", () => this.togglePause());
    document
      .getElementById("resumeButton")
      .addEventListener("click", () => this.togglePause());
    document
      .getElementById("restartButton")
      .addEventListener("click", () => this.restartGame());
    document
      .getElementById("menuButton")
      .addEventListener("click", () => this.backToMenu());
  }

  resizeCanvas() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight - 80; // Account for HUD

    CONFIG.CANVAS_WIDTH = this.canvas.width;
    CONFIG.CANVAS_HEIGHT = this.canvas.height;
    CONFIG.GROUND_Y = this.canvas.height - 100;
  }

  handleKeyDown(e) {
    if (e.code === "Space") {
      e.preventDefault();
      if (gameRunning && !gameOver && !gamePaused) {
        if (!this.inputState.spacePressed) {
          this.inputState.spacePressed = true;
          this.runner.jump();
        }
      } else if (gamePaused) {
        this.togglePause();
      }
    }
  }

  handleKeyUp(e) {
    if (e.code === "Space") {
      this.inputState.spacePressed = false;
    }
  }

  handleTouchStart() {
    if (gameRunning && !gameOver && !gamePaused) {
      this.inputState.touchPressed = true;
      this.runner.jump();
    } else if (gamePaused) {
      this.togglePause();
    }
  }

  handleTouchEnd() {
    this.inputState.touchPressed = false;
  }

  togglePause() {
    gamePaused = !gamePaused;
    if (gamePaused) {
      document.getElementById("pauseModal").style.display = "flex";
      console.log("Game Paused");
    } else {
      document.getElementById("pauseModal").style.display = "none";
      console.log("Game Resumed");
    }
  }

  // ==================== ASSET LOADING ====================
  loadAssets(assetData) {
    console.log("Loading assets...");
    return new Promise((resolve) => {
      const promises = [];

      // Load runner image
      if (assetData.runnerImage) {
        promises.push(
          this.loadImage(assetData.runnerImage).then((img) => {
            this.assets.runnerImage = img;
            console.log("Runner image loaded");
          }),
        );
      }

      // Load chaser image
      if (assetData.chaserImage) {
        promises.push(
          this.loadImage(assetData.chaserImage).then((img) => {
            this.assets.chaserImage = img;
            console.log("Chaser image loaded");
          }),
        );
      }

      // Load obstacle images
      if (assetData.obstacleImages && assetData.obstacleImages.length > 0) {
        const obstaclePromises = assetData.obstacleImages.map((file) =>
          this.loadImage(file).then((img) => {
            this.assets.obstacleImages.push(img);
          }),
        );
        promises.push(Promise.all(obstaclePromises));
        console.log("Obstacle images loading...");
      }

      if (assetData.coinImage) {
        promises.push(
          this.loadImage(assetData.coinImage).then((img) => {
            this.coinImage = img;
            console.log("Coin image loaded");
          }),
        );
      }

      // Load hit sound
      if (assetData.hitSound) {
        try {
          this.assets.hitSound = new Audio(
            URL.createObjectURL(assetData.hitSound),
          );
          this.assets.hitSound.volume = 0.5;
          console.log("Hit sound loaded");
        } catch (e) {
          console.warn("Could not load sound:", e);
        }
      }

      if (assetData.jumpSound) {
        try {
          this.assets.jumpSound = new Audio(
            URL.createObjectURL(assetData.jumpSound),
          );
          this.assets.jumpSound.volume = 0.5;
          console.log("Jump sound loaded");
        } catch (e) {
          console.warn("Could not load jump sound:", e);
        }
      }

      // Create default assets if none provided
      Promise.all(promises).then(() => {
        this.createDefaultAssets();
        console.log("All assets loaded");
        resolve();
      });
    });
  }

  loadImage(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = e.target.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  createDefaultAssets() {
    // Default runner
    if (!this.assets.runnerImage) {
      this.assets.runnerImage = this.createCanvasImage(50, 70, (ctx) => {
        ctx.fillStyle = "#00d4ff";
        ctx.fillRect(0, 0, 50, 70);
        ctx.fillStyle = "#000";
        ctx.fillRect(15, 5, 20, 15);
        ctx.fillRect(5, 25, 15, 20);
        ctx.fillRect(30, 25, 15, 20);
      });
      console.log("Created default runner image");
    }

    // Default chaser
    if (!this.assets.chaserImage) {
      this.assets.chaserImage = this.createCanvasImage(55, 75, (ctx) => {
        ctx.fillStyle = "#ff006e";
        ctx.fillRect(0, 0, 55, 75);
        ctx.fillStyle = "#000";
        ctx.fillRect(15, 5, 25, 20);
        ctx.beginPath();
        ctx.arc(22, 12, 3, 0, Math.PI * 2);
        ctx.arc(38, 12, 3, 0, Math.PI * 2);
        ctx.fill();
      });
      console.log("Created default chaser image");
    }

    // Default obstacles
    if (this.assets.obstacleImages.length === 0) {
      const obstacleColors = ["#8338ec", "#ff99d8", "#ffbe0b"];
      obstacleColors.forEach((color) => {
        this.assets.obstacleImages.push(
          this.createCanvasImage(45, 60, (ctx) => {
            ctx.fillStyle = color;
            ctx.fillRect(0, 0, 45, 60);
            ctx.fillStyle = "rgba(255,255,255,0.2)";
            ctx.fillRect(5, 5, 35, 50);
          }),
        );
      });
      console.log("Created default obstacle images");
    }
  }

  createCanvasImage(width, height, drawFn) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    drawFn(ctx);
    const img = new Image();
    img.src = canvas.toDataURL();
    return img;
  }

  // ==================== GAME INITIALIZATION ====================
  initGame() {
    console.log("=== GAME INITIALIZATION START ===");

    // Reset global flags
    gameRunning = false;
    gameOver = false;
    gamePaused = false;

    // Stop any existing game loop
    if (gameLoopId) {
      cancelAnimationFrame(gameLoopId);
      gameLoopId = null;
      console.log("Cancelled previous game loop");
    }

    // Create game entities
    this.runner = new Runner(
      CONFIG.CANVAS_WIDTH / 3,
      CONFIG.GROUND_Y,
      this.assets.runnerImage,
    );

    this.chaser = new Chaser(50, CONFIG.GROUND_Y, this.assets.chaserImage);

    this.obstacles = [];
    this.coin = null;
    this.spawnRate = CONFIG.OBSTACLE_SPAWN_RATE;
    this.score = 0;
    // 🔥 VERY IMPORTANT RESET
    this.lastObstacleX = CONFIG.CANVAS_WIDTH;
    this.nextGap = this.getRandomGap();

    // first obstacle force spawn
    this.spawnObstacle();
    this.spawnCoin();
    this.elapsedTime = 0;
    this.gameStartTime = performance.now();

    // Show game wrapper, hide upload panel
    document.getElementById("uploadPanel").style.display = "none";
    document.getElementById("gameWrapper").style.display = "flex";
    document.getElementById("gameOverModal").style.display = "none";
    document.getElementById("pauseModal").style.display = "none";

    console.log("Game entities created");
    console.log("Starting continuous game loop...");

    // START THE GAME LOOP
    gameRunning = true;
    this.startGameLoop();

    console.log("=== GAME INITIALIZATION COMPLETE ===");
  }

  // ==================== MAIN GAME LOOP (ROBUST & CONTINUOUS) ====================
  startGameLoop() {
    const gameLoop = (timestamp) => {
      // Safety check: prevent multiple loops
      if (!gameRunning || gameOver) {
        console.log(
          "Game loop stopped - gameRunning:",
          gameRunning,
          "gameOver:",
          gameOver,
        );
        return;
      }

      console.log("🎮 Game Loop Running - Score:", this.score);

      // Only update if not paused
      if (!gamePaused) {
        this.updateGame(timestamp);
      }

      // Always render (shows pause state)
      this.renderGame();

      // Continue loop
      gameLoopId = requestAnimationFrame(gameLoop);
    };

    // Start the loop - ONLY CALLED ONCE
    gameLoopId = requestAnimationFrame(gameLoop);
    console.log("requestAnimationFrame initiated - Game Loop Started");
  }

  // ==================== UPDATE GAME STATE ====================
  updateGame(timestamp) {
    if (this.obstacles.length === 0) {
    this.lastObstacleX = 0;
}
    if (!this.gameStartTime) {
      this.gameStartTime = timestamp;
    }
    if (this.lastObstacleX < CONFIG.CANVAS_WIDTH - this.nextGap) {
      this.spawnObstacle();
      this.nextGap = this.getRandomGap();
    }
    this.elapsedTime = timestamp - this.gameStartTime;

    // Update runner position (gravity, jump)
    this.runner.update();

    // Move chaser forward (AI)
    this.chaser.update(this.runner, this.elapsedTime);

    // Spawn new obstacles

    // Move obstacles and remove off-screen ones
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
      this.obstacles[i].update();
      if (this.obstacles.length > 0) {
        this.lastObstacleX = this.obstacles[this.obstacles.length - 1].x;
      }
      // Remove obstacle if off-screen and add score
      if (this.obstacles[i].x + this.obstacles[i].width < 0) {
        this.obstacles.splice(i, 1);
        this.score += 10;
        console.log("Obstacle dodged! Score:", this.score);
      }
    }

    if (this.coin) {
      this.coin.update();

      if (this.coin.x + this.coin.width < 0) {
        this.spawnCoin();
      }

      if (!this.coin.collected && this.isColliding(this.runner, this.coin)) {
        this.coin.collected = true;
        this.score += 20;
        console.log("💰 Coin collected!");
        this.spawnCoin();
      }
    }

    // Increase difficulty over time
    this.increaseDifficulty();

    // Check collisions - STOPS GAME LOOP ON COLLISION
    this.checkCollisions();

    // Update HUD
    this.updateHUD();
  }

  // ==================== RENDER GAME STATE ====================
  renderGame() {
    // Clear canvas completely
    this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // Draw semi-transparent background
    this.ctx.fillStyle = "rgba(10, 14, 39, 0.2)";
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // Draw background gradient
    this.drawBackground();

    // Draw ground line
    this.drawGround();

    // Draw all game entities
    if (this.runner) this.runner.draw(this.ctx);
    if (this.chaser) this.chaser.draw(this.ctx);
    this.obstacles.forEach((obstacle) => obstacle.draw(this.ctx));
    if (this.coin && !this.coin.collected) {
      this.coin.draw(this.ctx);
    }

    // Draw score if game over
    if (gameOver) {
      this.drawGameOverText();
    }

    // Draw pause indicator if paused
    if (gamePaused) {
      this.drawPauseOverlay();
    }
  }

  spawnObstacle() {
    const randomImage =
      this.assets.obstacleImages[
        Math.floor(Math.random() * this.assets.obstacleImages.length)
      ];
    const y = CONFIG.GROUND_Y + Math.random() * 20 - 10;
    const obstacle = new Obstacle(
      CONFIG.CANVAS_WIDTH,
      y,
      CONFIG.OBSTACLE_SPEED || 5,
      randomImage,
    );
    this.obstacles.push(obstacle);
  }

  spawnCoin() {
    const x = CONFIG.CANVAS_WIDTH + 200;
    const y = CONFIG.GROUND_Y - 150;

    this.coin = new Coin(
      x,
      y,
      this.coinImage ||
        this.createCanvasImage(40, 40, (ctx) => {
          ctx.fillStyle = "gold";
          ctx.beginPath();
          ctx.arc(20, 20, 20, 0, Math.PI * 2);
          ctx.fill();
        }),
    );
  }

  increaseDifficulty() {
    const speedMultiplier = 1 + (this.elapsedTime / 20000) * 0.5; // Speed increases over time

    this.runner.speed = Math.min(
      CONFIG.INITIAL_RUNNER_SPEED * speedMultiplier,
      10,
    );
    this.chaser.speed = Math.min(
      CONFIG.INITIAL_CHASER_SPEED * speedMultiplier,
      CONFIG.INITIAL_RUNNER_SPEED * speedMultiplier - 0.5,
    );

    this.obstacles.forEach((obstacle) => {
      obstacle.speed = Math.min(
        CONFIG.INITIAL_OBSTACLE_SPEED * speedMultiplier,
        9,
      );
    });

    this.spawnRate = Math.min(
      CONFIG.OBSTACLE_SPAWN_RATE + (this.elapsedTime / 10000) * 0.01,
      CONFIG.MAX_SPAWN_RATE,
    );

    CONFIG.OBSTACLE_SPEED =
      this.obstacles.length > 0 ? this.obstacles[0].speed : 5;
  }

  // ==================== COLLISION DETECTION & GAME OVER ====================
  checkCollisions() {
    // Check runner vs obstacles
    for (const obstacle of this.obstacles) {
      if (this.isColliding(this.runner, obstacle)) {
        console.log("💥 COLLISION: Runner hit obstacle!");
        this.triggerGameOver("Crashed into obstacle!");
        return;
      }
    }

    // Check runner vs chaser
    if (this.isColliding(this.runner, this.chaser)) {
      console.log("💥 COLLISION: Caught by chaser!");
      this.triggerGameOver("Caught by the chaser!");
      return;
    }
  }

  isColliding(obj1, obj2) {
    return (
      obj1.x < obj2.x + obj2.width &&
      obj1.x + obj1.width > obj2.x &&
      obj1.y < obj2.y + obj2.height &&
      obj1.y + obj1.height > obj2.y
    );
  }

  // ==================== GAME OVER HANDLER ====================
  triggerGameOver(reason) {
    // STOP THE GAME LOOP IMMEDIATELY
    gameRunning = false;
    gameOver = true;

    console.log("=== GAME OVER ===");
    console.log("Reason:", reason);
    console.log("Final Score:", Math.floor(this.score));

    // Play hit sound
    if (this.assets.hitSound) {
      try {
        this.assets.hitSound.currentTime = 0;
        this.assets.hitSound
          .play()
          .catch((e) => console.warn("Sound error:", e));
      } catch (e) {
        console.warn("Sound playback error:", e);
      }
    }

    // Update high score
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.saveHighScore();
      console.log("🏆 NEW HIGH SCORE:", Math.floor(this.highScore));
    }

    // Show game over modal
    setTimeout(() => {
      document.getElementById("finalScore").textContent = Math.floor(
        this.score,
      );
      document.getElementById("finalHighScore").textContent = Math.floor(
        this.highScore,
      );
      document.getElementById("gameOverModal").style.display = "flex";
    }, 100);
  }

  // ==================== GAME RESTART & MENU ====================
  restartGame() {
    console.log("Restarting game...");
    document.getElementById("gameOverModal").style.display = "none";
    this.initGame(); // This will start a fresh game loop
  }

  backToMenu() {
    console.log("Returning to menu...");

    // STOP THE GAME LOOP
    gameRunning = false;
    gameOver = false;
    gamePaused = false;

    if (gameLoopId) {
      cancelAnimationFrame(gameLoopId);
      gameLoopId = null;
      console.log("Cancelled game loop");
    }

    // Hide game, show upload panel
    document.getElementById("gameWrapper").style.display = "none";
    document.getElementById("uploadPanel").style.display = "flex";
    this.resetUploadPanel();

    console.log("Menu displayed");
  }

  resetUploadPanel() {
    document.getElementById("runnerInput").value = "";
    document.getElementById("chaserInput").value = "";
    document.getElementById("coinInput").value = "";
    document.getElementById("obstacleInput").value = "";
    document.getElementById("soundInput").value = "";
    document.getElementById("jumpSoundInput").value = "";

    document.getElementById("runnerStatus").textContent = "Not selected";
    document.getElementById("chaserStatus").textContent = "Not selected";
    document.getElementById("coinStatus").textContent = "Not selected";
    document.getElementById("obstacleStatus").textContent = "Not selected";
    document.getElementById("soundStatus").textContent = "Not selected";
    document.getElementById("jumpSoundStatus").textContent = "Not selected";

    document.querySelectorAll(".upload-status").forEach((el) => {
      el.classList.remove("selected", "error");
    });

    document.getElementById("startButton").disabled = false;
    document.getElementById("startButton").textContent = "START GAME";
  }

  // ==================== HUD UPDATE ====================
  updateHUD() {
    document.getElementById("scoreValue").textContent = Math.floor(this.score);
  }

  // ==================== HIGH SCORE ====================
  loadHighScore() {
    const saved = localStorage.getItem("chainGameHighScore");
    return saved ? parseInt(saved, 10) : 0;
  }

  saveHighScore() {
    localStorage.setItem("chainGameHighScore", Math.floor(this.highScore));
    document.getElementById("highScoreValue").textContent = Math.floor(
      this.highScore,
    );
  }

  // ==================== RENDERING SYSTEM ====================
  renderGame() {
    // Clear canvas completely
    this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // Draw semi-transparent background
    this.ctx.fillStyle = "rgba(10, 14, 39, 0.2)";
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // Draw background gradient
    this.drawBackground();

    // Draw ground line
    this.drawGround();

    // Draw all game entities
    if (this.runner) this.runner.draw(this.ctx);
    if (this.chaser) this.chaser.draw(this.ctx);
    this.obstacles.forEach((obstacle) => obstacle.draw(this.ctx));
    if (this.coin && !this.coin.collected) {
      this.coin.draw(this.ctx);
    }

    // Draw score if game over
    if (gameOver) {
      this.drawGameOverText();
    }

    // Draw pause indicator if paused
    if (gamePaused) {
      this.drawPauseOverlay();
    }
  }

  drawBackground() {
    const gradient = this.ctx.createLinearGradient(
      0,
      0,
      0,
      CONFIG.CANVAS_HEIGHT,
    );
    gradient.addColorStop(0, "rgba(10, 14, 39, 0)");
    gradient.addColorStop(1, "rgba(16, 33, 62, 0.3)");
    this.ctx.fillStyle = gradient;
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
  }

  drawGround() {
    this.ctx.strokeStyle = "rgba(0, 212, 255, 0.3)";
    this.ctx.lineWidth = 2;
    this.ctx.beginPath();
    this.ctx.moveTo(0, CONFIG.GROUND_Y + CONFIG.RUNNER_HEIGHT);
    this.ctx.lineTo(
      CONFIG.CANVAS_WIDTH,
      CONFIG.GROUND_Y + CONFIG.RUNNER_HEIGHT,
    );
    this.ctx.stroke();

    // Draw ground pattern
    this.ctx.strokeStyle = "rgba(0, 212, 255, 0.1)";
    this.ctx.lineWidth = 1;
    for (let i = 0; i < CONFIG.CANVAS_WIDTH; i += 50) {
      this.ctx.beginPath();
      this.ctx.moveTo(i, CONFIG.GROUND_Y + CONFIG.RUNNER_HEIGHT);
      this.ctx.lineTo(i + 30, CONFIG.GROUND_Y + CONFIG.RUNNER_HEIGHT + 10);
      this.ctx.stroke();
    }
  }

  drawGameOverText() {
    this.ctx.fillStyle = "rgba(255, 0, 110, 0.9)";
    this.ctx.font = "bold 60px Arial";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(
      "GAME OVER",
      CONFIG.CANVAS_WIDTH / 2,
      CONFIG.CANVAS_HEIGHT / 2,
    );
  }

  drawPauseOverlay() {
    this.ctx.fillStyle = "rgba(0, 0, 0, 0.5)";
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    this.ctx.fillStyle = "rgba(0, 212, 255, 0.9)";
    this.ctx.font = "bold 48px Arial";
    this.ctx.textAlign = "center";
    this.ctx.textBaseline = "middle";
    this.ctx.fillText(
      "⏸ PAUSED",
      CONFIG.CANVAS_WIDTH / 2,
      CONFIG.CANVAS_HEIGHT / 2,
    );
  }

  // ==================== DIFFICULTY SCALING ====================
  increaseDifficulty() {
    const speedMultiplier = 1 + (this.elapsedTime / 20000) * 0.5;

    this.runner.speed = Math.min(
      CONFIG.INITIAL_RUNNER_SPEED * speedMultiplier,
      10,
    );
    this.chaser.speed = Math.min(
      CONFIG.INITIAL_CHASER_SPEED * speedMultiplier,
      CONFIG.INITIAL_RUNNER_SPEED * speedMultiplier - 0.5,
    );

    this.obstacles.forEach((obstacle) => {
      obstacle.speed = Math.min(
        CONFIG.INITIAL_OBSTACLE_SPEED * speedMultiplier,
        9,
      );
    });

    this.spawnRate = Math.min(
      CONFIG.OBSTACLE_SPAWN_RATE + (this.elapsedTime / 10000) * 0.01,
      CONFIG.MAX_SPAWN_RATE,
    );

    CONFIG.OBSTACLE_SPEED =
      this.obstacles.length > 0 ? this.obstacles[0].speed : 5;
  }

  // ==================== OBSTACLE SPAWNING ====================
  spawnObstacle() {
    const randomImage =
      this.assets.obstacleImages[
        Math.floor(Math.random() * this.assets.obstacleImages.length)
      ];
    const y = CONFIG.GROUND_Y + Math.random() * 20 - 10;
    const obstacle = new Obstacle(
      CONFIG.CANVAS_WIDTH,
      y,
      CONFIG.OBSTACLE_SPEED || 5,
      randomImage,
    );
    this.obstacles.push(obstacle);
  }
}

// ==================== GAME ENTITY CLASSES ====================
class GameEntity {
  constructor(x, y, width, height, image) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    this.image = image;
  }

  draw(ctx) {
    if (this.image) {
      ctx.drawImage(this.image, this.x, this.y, this.width, this.height);
    }
  }
}

class Runner extends GameEntity {
  constructor(x, y, image) {
    super(x, y, CONFIG.RUNNER_WIDTH, CONFIG.RUNNER_HEIGHT, image);
    this.velocityY = 0;
    this.isJumping = false;
    this.speed = CONFIG.INITIAL_RUNNER_SPEED;
  }

  update() {
    // Apply gravity
    this.velocityY += CONFIG.GRAVITY;
    this.y += this.velocityY;

    // Keep on ground
    if (this.y >= CONFIG.GROUND_Y) {
      this.y = CONFIG.GROUND_Y;
      this.velocityY = 0;
      this.isJumping = false;
    }

    // Move forward (auto-run)
    this.x = CONFIG.CANVAS_WIDTH / 3;

    // Keep in bounds
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CONFIG.CANVAS_WIDTH) {
      this.x = CONFIG.CANVAS_WIDTH - this.width;
    }
  }

  jump() {
    if (!this.isJumping && this.y >= CONFIG.GROUND_Y) {
      this.velocityY = CONFIG.JUMP_STRENGTH;
      this.isJumping = true;

      // Play jump sound only on valid jump trigger.
      if (window.gameEngine?.assets?.jumpSound) {
        try {
          const sound = window.gameEngine.assets.jumpSound;
          sound.currentTime = 0;
          sound.play().catch(() => {});
        } catch (e) {}
      }
    }
  }

  draw(ctx) {
    // Draw glow effect
    ctx.shadowColor = "rgba(0, 212, 255, 0.6)";
    ctx.shadowBlur = 15;
    super.draw(ctx);
    ctx.shadowBlur = 0;
  }
}

class Chaser extends GameEntity {
  constructor(x, y, image) {
    super(x, y, CONFIG.CHASER_WIDTH, CONFIG.CHASER_HEIGHT, image);
    this.speed = CONFIG.INITIAL_CHASER_SPEED;
  }

  update(runner, elapsedTime) {
    // Follow the runner smoothly
    // Chaser always behind runner
    this.x = runner.x - 80;

    // Smooth vertical following
    const targetY = runner.y;
    const dy = targetY - this.y;
    this.y += dy * (this.speed / CONFIG.INITIAL_RUNNER_SPEED) * 0.02;

    // Keep on ground
    if (this.y >= CONFIG.GROUND_Y) {
      this.y = CONFIG.GROUND_Y;
    }

    // Boundary check
    if (this.x < 0) this.x = 0;
    if (this.x + this.width > CONFIG.CANVAS_WIDTH) {
      this.x = CONFIG.CANVAS_WIDTH - this.width;
    }
  }

  draw(ctx) {
    // Draw menacing glow effect
    ctx.shadowColor = "rgba(255, 0, 110, 0.6)";
    ctx.shadowBlur = 15;
    super.draw(ctx);
    ctx.shadowBlur = 0;

    // Draw warning aura
    ctx.strokeStyle = "rgba(255, 0, 110, 0.3)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(
      this.x + this.width / 2,
      this.y + this.height / 2,
      this.width + 5,
      0,
      Math.PI * 2,
    );
    ctx.stroke();
  }
}

class Obstacle extends GameEntity {
  constructor(x, y, speed, image) {
    super(x, y, CONFIG.OBSTACLE_WIDTH, CONFIG.OBSTACLE_HEIGHT, image);
    this.speed = speed;
  }

  update() {
    this.x -= this.speed;
  }

  draw(ctx) {
    // Draw glow effect
    ctx.shadowColor = "rgba(131, 56, 236, 0.5)";
    ctx.shadowBlur = 10;
    super.draw(ctx);
    ctx.shadowBlur = 0;
  }
}

class Coin extends GameEntity {
  constructor(x, y, image) {
    super(x, y, 40, 40, image);
    this.collected = false;
  }

  update() {
    this.x -= CONFIG.OBSTACLE_SPEED || 5;
  }
}

// ==================== UI CONTROLS ====================
class UIController {
  constructor(engine) {
    this.engine = engine;
    this.setupUploadListeners();
  }

  setupUploadListeners() {
    document.getElementById("runnerInput").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("runnerStatus").textContent =
          e.target.files[0].name;
        document.getElementById("runnerStatus").classList.add("selected");
        this.updateStartButton();
      }
    });

    document.getElementById("chaserInput").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("chaserStatus").textContent =
          e.target.files[0].name;
        document.getElementById("chaserStatus").classList.add("selected");
        this.updateStartButton();
      }
    });

    document.getElementById("coinInput").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("coinStatus").textContent =
          e.target.files[0].name;
        document.getElementById("coinStatus").classList.add("selected");
        this.updateStartButton();
      }
    });

    document.getElementById("obstacleInput").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("obstacleStatus").textContent =
          `${e.target.files.length} file(s)`;
        document.getElementById("obstacleStatus").classList.add("selected");
        this.updateStartButton();
      }
    });

    document.getElementById("soundInput").addEventListener("change", (e) => {
      if (e.target.files.length > 0) {
        document.getElementById("soundStatus").textContent =
          e.target.files[0].name;
        document.getElementById("soundStatus").classList.add("selected");
        this.updateStartButton();
      }
    });

    document
      .getElementById("jumpSoundInput")
      .addEventListener("change", (e) => {
        if (e.target.files.length > 0) {
          document.getElementById("jumpSoundStatus").textContent =
            e.target.files[0].name;
          document
            .getElementById("jumpSoundStatus")
            .classList.add("selected");
          this.updateStartButton();
        }
      });

    document
      .getElementById("startButton")
      .addEventListener("click", () => this.startGame());
  }

  updateStartButton() {
    // Always allow starting - users can use defaults
    document.getElementById("startButton").disabled = false;
  }

  startGame() {
    const assetData = {
      runnerImage: document.getElementById("runnerInput").files[0] || null,
      chaserImage: document.getElementById("chaserInput").files[0] || null,
      coinImage: document.getElementById("coinInput").files[0] || null,
      obstacleImages:
        Array.from(document.getElementById("obstacleInput").files) || [],
      hitSound: document.getElementById("soundInput").files[0] || null,
      jumpSound:
        document.getElementById("jumpSoundInput").files[0] || null,
    };

    console.log("Starting game with assets:", assetData);

    document.getElementById("startButton").disabled = true;
    document.getElementById("startButton").textContent = "LOADING...";

    this.engine
      .loadAssets(assetData)
      .then(() => {
        console.log("Assets loaded, initializing game");
        this.engine.initGame();
      })
      .catch((error) => {
        console.error("Error loading assets:", error);
        document.getElementById("startButton").disabled = false;
        document.getElementById("startButton").textContent = "START GAME";
        alert("Error loading assets. Please try again.");
      });
  }
}

// ==================== INITIALIZATION ====================
document.addEventListener("DOMContentLoaded", () => {
  console.log("=== DOM CONTENT LOADED ===");

  const engine = new GameEngine();
  window.gameEngine = engine;
  const ui = new UIController(engine);

  // Load high score on startup
  document.getElementById("highScoreValue").textContent = engine.highScore;

  // Enable start button from the beginning
  document.getElementById("startButton").disabled = false;

  console.log("✅ Game engine ready - Start button enabled");
  console.log("gameRunning:", gameRunning);
  console.log("gameOver:", gameOver);
  console.log("gamePaused:", gamePaused);
});
