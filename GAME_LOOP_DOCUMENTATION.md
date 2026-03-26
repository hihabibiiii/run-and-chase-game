# Game Loop System - Technical Documentation

## 🎮 Overview

This document explains the rebuilt robust game loop system for the Run & Chase browser game. The game loop now uses a **continuous requestAnimationFrame implementation** with proper state management and collision-based termination.

---

## ✅ Key Improvements

### 1. **Global State Flags (SimpleBoolean-Based)**
```javascript
let gameRunning = false;  // TRUE = loop is active
let gameOver = false;     // TRUE = collision detected
let gamePaused = false;   // TRUE = game is paused
let gameLoopId = null;    // Stores animation frame ID
```

**Benefits:**
- Simple, predictable state management
- Easy to debug (can log flags in console)
- Prevents multiple loops from running simultaneously
- Clear game flow logic

### 2. **Continuous Game Loop Structure**

**Old Structure:**
```javascript
// ❌ Nested functions with state checking
const loop = (timestamp) => {
    if (this.state === GameState.RUNNING) {
        this.update(timestamp);
    }
    this.render();
    this.gameLoopId = requestAnimationFrame(loop);
};
this.gameLoopId = requestAnimationFrame(loop);
```

**New Structure:**
```javascript
// ✅ Clean, straightforward loop
startGameLoop() {
    const gameLoop = (timestamp) => {
        if (!gameRunning || gameOver) return;  // Stop condition
        
        if (!gamePaused) {
            this.updateGame(timestamp);  // Update logic
        }
        
        this.renderGame();  // Always render (shows pause state)
        gameLoopId = requestAnimationFrame(gameLoop);  // Continue
    };
    
    gameLoopId = requestAnimationFrame(gameLoop);  // START ONCE
}
```

### 3. **Separated Update & Render Functions**

**Update Function (`updateGame`):**
- Updates runner position (gravity, jump)
- Moves chaser forward
- Moves obstacles and removes off-screen ones
- Spawns new obstacles
- Increases score
- Increases difficulty
- **Checks collisions** → Calls `triggerGameOver()` if collision detected

**Render Function (`renderGame`):**
- Clears canvas
- Draws background, ground, entities
- Draws game over text if needed
- Draws pause overlay if paused
- **Always runs** (even when paused, shows pause state)

### 4. **Collision-Based Game Over**

```javascript
checkCollisions() {
    // If runner hits obstacle
    if (this.isColliding(this.runner, obstacle)) {
        gameRunning = false;  // ⚫ STOP LOOP
        gameOver = true;
        console.log('💥 COLLISION: Runner hit obstacle!');
        this.triggerGameOver('Crashed into obstacle!');
        return;
    }
    
    // If chaser catches runner
    if (this.isColliding(this.runner, this.chaser)) {
        gameRunning = false;  // ⚫ STOP LOOP
        gameOver = true;
        console.log('💥 COLLISION: Caught by chaser!');
        this.triggerGameOver('Caught by the chaser!');
        return;
    }
}
```

**Game Over Handler:**
```javascript
triggerGameOver(reason) {
    gameRunning = false;   // ⚫ STOP LOOP IMMEDIATELY
    gameOver = true;

    console.log('=== GAME OVER ===');
    console.log('Reason:', reason);
    console.log('Final Score:', Math.floor(this.score));

    // Play sound, update high score, show modal...
}
```

---

## 🔄 Game Loop Lifecycle

### 1. **Initialization Phase**
```javascript
initGame() {
    // Reset flags
    gameRunning = false;
    gameOver = false;
    gamePaused = false;

    // Cancel any existing loop
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
        gameLoopId = null;
    }

    // Create entities
    this.runner = new Runner(...);
    this.chaser = new Chaser(...);
    this.obstacles = [];

    // Start loop
    gameRunning = true;
    this.startGameLoop();
}
```

### 2. **Running Phase (Loop)**
```
startGameLoop() → requestAnimationFrame()
    ↓
gameLoop(timestamp)
    ↓
if (!gameRunning || gameOver) return;  // Stop if needed
    ↓
if (!gamePaused) {
    updateGame()  // Physics, movement, collisions
}
    ↓
renderGame()  // Draw everything
    ↓
requestAnimationFrame(gameLoop)  // Schedule next frame
```

### 3. **Pause State**
```javascript
togglePause() {
    gamePaused = !gamePaused;
    // Loop continues running, but doesn't update
    // renderGame() still draws pause overlay
}
```

### 4. **Game Over Phase**
```javascript
triggerGameOver() {
    gameRunning = false;  // Loop exits on next frame
    gameOver = true;
    // Show modal with stats
}
```

### 5. **Restart/Menu Phase**
```javascript
restartGame() {
    // initGame() again - resets loop
}

backToMenu() {
    gameRunning = false;
    gameOver = false;
    cancelAnimationFrame(gameLoopId);
    // Show upload panel
}
```

---

## 📊 Update Function Details

```javascript
updateGame(timestamp) {
    // 1. Calculate elapsed time
    this.elapsedTime = timestamp - this.gameStartTime;

    // 2. Update entities
    this.runner.update();           // Gravity, jump, movement
    this.chaser.update(...);        // AI following

    // 3. Spawn obstacles randomly
    if (Math.random() < this.spawnRate) {
        this.spawnObstacle();
    }

    // 4. Update existing obstacles
    for (let i = this.obstacles.length - 1; i >= 0; i--) {
        this.obstacles[i].update();  // Move left
        
        // Remove if off-screen
        if (this.obstacles[i].x + this.obstacles[i].width < 0) {
            this.obstacles.splice(i, 1);
            this.score += 10;  // Reward for dodging
        }
    }

    // 5. Increase difficulty
    this.increaseDifficulty();  // Speed up as time progresses

    // 6. Check collisions
    this.checkCollisions();  // ⚫ STOPS LOOP IF COLLISION

    // 7. Update HUD
    this.updateHUD();  // Update score display
}
```

---

## 🎯 Render Function Details

```javascript
renderGame() {
    // 1. Clear canvas
    this.ctx.clearRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);

    // 2. Draw background
    this.ctx.fillStyle = 'rgba(10, 14, 39, 0.2)';
    this.ctx.fillRect(0, 0, CONFIG.CANVAS_WIDTH, CONFIG.CANVAS_HEIGHT);
    this.drawBackground();
    this.drawGround();

    // 3. Draw all entities
    if (this.runner) this.runner.draw(this.ctx);
    if (this.chaser) this.chaser.draw(this.ctx);
    this.obstacles.forEach((obstacle) => obstacle.draw(this.ctx));

    // 4. Draw overlays
    if (gameOver) {
        this.drawGameOverText();
    }
    if (gamePaused) {
        this.drawPauseOverlay();
    }
}
```

---

## 🐛 Debugging the Game Loop

### Console Logs Enabled:
```javascript
// Initialization
console.log('=== GAME INITIALIZATION START ===');
console.log('=== GAME INITIALIZATION COMPLETE ===');

// Loop running
console.log('🎮 Game Loop Running - Score:', this.score);

// Collisions
console.log('💥 COLLISION: Runner hit obstacle!');

// Game over
console.log('=== GAME OVER ===');
console.log('Reason:', reason);
console.log('Final Score:', this.score);
console.log('🏆 NEW HIGH SCORE:', this.highScore);

// State transitions
console.log('Game Paused');
console.log('Game Resumed');
console.log('Restarting game...');
console.log('Returning to menu...');
```

### How to Debug:
1. **Open Developer Console** (F12)
2. **Start game** - Should see initialization logs
3. **Watch console** - Should see "🎮 Game Loop Running" continuously
4. **Pause game** - Should see "Game Paused" log
5. **Collide** - Should see "💥 COLLISION" followed by "=== GAME OVER ===" logs
6. **Restart** - Should see "Restarting game..." logs

---

## 🔐 Safety Features

### Prevent Multiple Loops
```javascript
// On init, cancel existing loop
if (gameLoopId) {
    cancelAnimationFrame(gameLoopId);
    gameLoopId = null;
}

// Start fresh
gameLoopId = requestAnimationFrame(gameLoop);
```

### Prevent Undefined Errors
```javascript
// Check entities exist before rendering
if (this.runner) this.runner.draw(this.ctx);
if (this.chaser) this.chaser.draw(this.ctx);

// Check images loaded
if (this.image) ctx.drawImage(...);
```

### Proper Pause Handling
```javascript
// Loop continues, but only updates when not paused
if (!gamePaused) {
    this.updateGame(timestamp);
}
// Render always happens (showing pause overlay)
this.renderGame();
```

---

## ⚡ Performance Optimization

### Efficient Update Loop
- **Only update when running** (not when paused or over)
- **Always render** (shows current state)
- **No double-loops** (single gameLoopId)
- **Efficient collision detection** (early return on first collision)

### Memory Management
- **Dispose off-screen obstacles** (no memory leak)
- **No event listener leaks** (properly bound)
- **Single animation frame ID** (prevents multiple loops)

---

## 🎮 Complete Game Loop Flow Chart

```
┌─────────────────────────────────┐
│     Game Starts                 │
│  gameRunning = true             │
│  gameOver = false               │
│  gamePaused = false             │
└──────────────┬──────────────────┘
               │
               ▼
    ┌──────────────────────┐
    │  startGameLoop()     │
    │  request nextFrame   │
    └──────────┬───────────┘
               │
               ▼
    ┌──────────────────────────────────┐
    │  gameLoop(timestamp)             │
    │  Called every ~16.67ms (60 FPS)  │
    └──────────┬───────────────────────┘
               │
               ▼
         Does gameRunning &&
         !gameOver?
         /      \
        /        \
      YES        NO → EXIT LOOP
      │
      ▼
    Is gamePaused?
    /            \
  YES            NO
   │              │
   │              ▼
   │        updateGame()
   │        • Update physics
   │        • Move obstacles
   │        • Check collisions ──→ Collision? → gameRunning=false
   │                                                   │
   ▼ ▼                                                 ▼
renderGame()                                    triggerGameOver()
• Clear canvas
• Draw entities
• Draw overlays
   │
   ▼
requestAnimationFrame(gameLoop)
Loop continues...
```

---

## 🚀 Quick Start for Developers

### To Fix Game Loop Issues:

1. **Check global flags are updated:**
   ```javascript
   console.log('gameRunning:', gameRunning);
   console.log('gameOver:', gameOver);
   console.log('gamePaused:', gamePaused);
   ```

2. **Verify initialization:**
   ```javascript
   // In DevTools > Console:
   >>> engine.score   // Should exist if game running
   >>> gameRunning    // Should be true while playing
   ```

3. **Monitor loop execution:**
   ```javascript
   // Look for "🎮 Game Loop Running" in console
   // Should appear continuously while playing
   ```

4. **Check collision detection:**
   ```javascript
   // Look for "💥 COLLISION" logs
   // Game should stop immediately on collision
   ```

---

## 📋 Summary of Changes

| Aspect | Before | After |
|--------|--------|-------|
| State Management | Complex string states | Simple boolean flags |
| Update/Render | Combined in one method | Cleanly separated |
| Loop Logic | Nested with state checks | Straightforward, clear |
| Collision Handling | Ended game in loop | Stops loop immediately |
| Pause System | State-based | Flag-based |
| Debugging | Limited logging | Comprehensive console logs |
| Performance | Potential multiple loops | Single, clean loop |
| Code Clarity | Complex switch statements | Simple if/else conditions |

---

## ✨ Features Enabled by Robust Loop

✅ **Smooth 60 FPS Gameplay**
✅ **No Frame Drops on Collisions**
✅ **Reliable Pause/Resume**
✅ **Instant Game Over**
✅ **Clean Restart Mechanism**
✅ **Easy Debugging**
✅ **No Memory Leaks**
✅ **Professional-Grade Code**

---

**This robust game loop system is production-ready and optimized for performance!** 🎮✨
