<<<<<<< HEAD
# 🎮 RUN & CHASE - Production-Level Browser Game

A complete, dynamic side-scrolling endless runner game with customizable assets, modern cyberpunk design, and smooth gameplay mechanics.

## 🚀 Quick Start

1. **Open the Game**: Simply open `index.html` in your web browser
2. **Upload Assets (Optional)**:
   - **Runner Image**: Your character (will auto-run)
   - **Chaser Image**: The enemy pursuing you
   - **Obstacle Images**: Multiple obstacles for variety (supports multiple uploads)
   - **Hit Sound**: Audio played when game ends
3. **Click "START GAME"** (or use defaults)
4. **Press SPACE or TAP** to jump and avoid obstacles

## 🎮 Controls

- **Desktop**: Press `SPACE` to jump
- **Mobile**: Tap the screen to jump
- **Pause**: Click the pause button (⏸) in the HUD
- **Resume**: Press `SPACE` or click pause button again

## 🎨 Features

### Core Gameplay
- ✅ **Auto-Running**: Runner continuously moves forward
- ✅ **Physics-Based Jumping**: Realistic gravity and jump mechanics
- ✅ **Obstacle Avoidance**: Randomly spawned obstacles with collision detection
- ✅ **Chaser AI**: Enemy gradually catches up and increases in difficulty
- ✅ **Dynamic Difficulty**: Game gets progressively harder over time
- ✅ **Score System**: Points increase over time and for dodging obstacles

### Customization
- ✅ **Custom Character Images**: Upload your own runner and chaser designs
- ✅ **Multiple Obstacle Types**: Upload several obstacle images for variety
- ✅ **Custom Hit Sound**: Use your own audio for game over
- ✅ **Default Assets**: Beautiful default graphics included

### UI/UX
- ✅ **Cyberpunk Dark Theme**: Modern neon glow effects
- ✅ **Glassmorphism Design**: Frosted glass aesthetic
- ✅ **Responsive Layout**: Perfect for desktop and mobile
- ✅ **Smooth Animations**: Polished transitions and effects
- ✅ **HUD Display**: Real-time score and high score tracking

### Game Features
- ✅ **High Score System**: Persistent high score using localStorage
- ✅ **Pause/Resume**: Take a break anytime
- ✅ **Restart Button**: Quick replay without reloading
- ✅ **Game Over Screen**: Stats display and menu navigation
- ✅ **Proper Asset Loading**: Waits for all images before starting

## 📁 File Structure

```
chasing-game/
├── index.html      # HTML structure and layout
├── style.css       # Modern cyberpunk styling
├── main.js         # Complete game engine
└── README.md       # This file
```

## 🛠️ Technical Details

### Game Architecture
- **requestAnimationFrame Loop**: 60 FPS smooth gameplay
- **Object-Oriented Design**: Clean class-based architecture
- **State Management**: Loading → Running → Paused → GameOver states
- **Modular Functions**: Well-organized, reusable code

### Collision Detection
- Bounding box collision between all game entities
- Runner vs Obstacles
- Runner vs Chaser
- Proper boundary checking

### Difficulty Scaling
1. **Speed Increases**: Obstacles and chaser gradually speed up
2. **Spawn Rate**: More obstacles appear as time progresses
3. **Progressive Challenge**: Game becomes harder smoothly over time

### Physics System
- **Gravity**: Realistic falling mechanic (0.6 acceleration)
- **Jump Strength**: Adjustable jump force (-12 velocity)
- **Ground Detection**: Proper ground collision

### Asset Management
- **Image Loading**: Proper async/await image loading
- **Fallback Graphics**: Beautiful default assets if none provided
- **Sound Handling**: Safe audio playback with error handling
- **Multiple Obstacles**: Random selection from uploaded images

## 🎯 Game Mechanics

### Scoring
- Score increases continuously during gameplay
- +10 points for each obstacle successfully dodged
- High score saved automatically to browser localStorage

### Difficulty Progression
| Time | Multiplier | Effect |
|------|-----------|--------|
| 0s | 1.0x | Normal speed |
| 10s | 1.25x | Increased speed |
| 20s | 1.5x | Much faster |
| 30s+ | 1.75x+ | Very challenging |

### Game Over Conditions
1. Runner collides with obstacle
2. Chaser catches the runner

## 💡 Customization Tips

### Image Requirements
- **Format**: PNG, JPG, GIF, WebP
- **Size**: Any size (automatically scaled)
- **Transparency**: PNG with alpha channel recommended
- **Quality**: Higher resolution = Better quality

### Sound Requirements
- **Format**: MP3, WAV, OGG
- **Duration**: Short clips work best (1-3 seconds)
- **Volume**: Will be set to 50% by default

### Advanced Configuration
Edit the `CONFIG` object in `main.js`:
```javascript
CONFIG.JUMP_STRENGTH = -12              // Higher = bigger jump
CONFIG.GRAVITY = 0.6                    // Higher = faster falling
CONFIG.INITIAL_RUNNER_SPEED = 6         // Starting runner speed
CONFIG.INITIAL_OBSTACLE_SPEED = 5       // Starting obstacle speed
```

## 🐛 Troubleshooting

### Game won't start
- Check browser console for errors (F12)
- Ensure JavaScript is enabled
- Try resetting the page

### Images not loading
- Check file format (PNG, JPG recommended)
- Try smaller file sizes
- Use default assets if issues persist

### Sound not playing
- Browser may have autoplay restrictions
- Some browsers require user interaction
- Try a different audio format

### Performance issues
- Close other browser tabs
- Reduce screen resolution
- Clear browser cache

## 🎮 Browser Support

- ✅ Chrome/Chromium (recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## 📱 Mobile Optimization

- Responsive design works on all screen sizes
- Touch controls optimized for smartphones
- Landscape orientation recommended
- Full-screen support available

## 🔒 Privacy & Data

- All processing happens locally in your browser
- No data sent to servers
- High scores stored only on your device (localStorage)
- No tracking or analytics

## 🚀 Pro Tips

1. **Master the Timing**: Jump early to avoid obstacles
2. **Watch the Chaser**: Monitor distance to enemy
3. **Anticipate Spawns**: Predict where obstacles appear
4. **Stay Centered**: Keep runner in middle of screen
5. **Custom Assets**: Upload unique images for better engagement

## 📊 Performance

- **FPS**: Stable 60 FPS target
- **Memory**: ~5-10 MB typical usage
- **CPU**: Minimal impact on system
- **Mobile**: Smooth on mid-range devices

## 🎨 Design Credits

- **Theme**: Cyberpunk/Neon aesthetic
- **Colors**: Modern cyan, magenta, and purple palette
- **Effects**: Glassmorphism and glow animations
- **Font**: System UI fonts (optimized for all devices)

## 📝 License

Free to use and modify for personal and commercial projects.

---

**Enjoy the game! 🎮✨**

Have fun creating your own version with custom assets!
=======
# 🏃 Run & Chase Game

A modern endless runner game built using **HTML, CSS, and JavaScript** with customizable assets, sounds, and gameplay features.

---

## 🚀 Features

* 🎮 Smooth endless runner gameplay
* 🏃 Custom Runner & Chaser images (user upload)
* 🧱 Multiple obstacle system
* 🔊 Separate sounds:

  * Jump Sound
  * Hit Sound
* 🪙 Coin system (collect by jumping)
* 📈 Score & High Score tracking
* ⏸ Pause / Resume system
* 🎨 Modern Cyber UI (Glassmorphism + Neon)

---

## 🛠 Tech Stack

* HTML5 Canvas
* CSS3 (Cyber UI + Animations)
* JavaScript (Game Engine)

---

## 📸 Screenshots

(Add screenshots here)

---

## 🎯 How to Play

1. Upload your assets (images & sounds)
2. Click **Start Game**
3. Press **SPACE / Tap** to jump
4. Avoid obstacles
5. Collect coins for extra score

---

## 📂 Project Structure

```
📁 run-and-chase-game
 ├── index.html
 ├── style.css
 ├── main.js
 └── README.md
```

---

## ⚡ Installation

```bash
git clone https://github.com/YOUR_USERNAME/run-and-chase-game.git
cd run-and-chase-game
open index.html
```

---

## 💡 Future Improvements

* 🎵 Coin collect sound
* ✨ Particle effects
* 🧲 Power-ups (magnet, shield)
* 🌐 Online leaderboard

---

## 👨‍💻 Author

**Habibullah Salmani**

* GitHub: https://github.com/hihabibiiii
* LinkedIn: https://www.linkedin.com/in/habibullah-salmani-49385928b/

---

## ⭐ Support

If you like this project, give it a ⭐ on GitHub!
>>>>>>> 156dab90a22bd62fa8fb01e08f8182ae07b44261
