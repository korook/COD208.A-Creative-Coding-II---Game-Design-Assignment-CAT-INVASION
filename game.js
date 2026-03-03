// game.js
// Purpose: main gameplay scene logic.
// It handles:
// - window positions (where cats can appear)
// - cat spawning + timeout (lose life)
// - wobble warning before timeout
// - shooting bullets toward mouse click
// - collision: bullet hits cat -> score++
// - drawing order: background -> cats -> frames -> cannon/mouse -> bullets -> HUD -> red flash

class game {
  constructor() {
    // Number of window/cat slots
    this.numWindows = 7;

    // Circle layout parameters for window centers
    this.windowRadius = 260;

    // Fine-tuning the circle layout to match your artwork
    this.offsetX = 0;
    this.offsetY = 0;
    this.rot = 0; // radians

    // Spawn probability PER FRAME per window slot (higher = more cats)
    this.spawnChance = 0.010;

    // How long a cat can stay visible before it disappears (and costs life)
    this.catMaxStayMs = 2200;

    // Fire rate limiter (milliseconds between shots)
    this.shootCooldownMs = 180;

    // Wobble warning window (cat starts wobbling this long before it times out)
    this.wobbleWarnMs = 1300;
    this.wobbleAmpPx = 10;

    // Game stats
    this.score = 0;
    this.lives = 5;

    // Window centers and cats assigned to each center
    this.windows = [];
    this.cats = [];
    this.catShownAt = []; // spawn timestamps per slot

    // Projectiles
    this.bullets = [];
    this.lastShotAt = 0;

    // Red screen flash intensity (0..1)
    this.redFlash = 0;

    // Assets assigned externally (from sketch.js preload)
    this.gameBg = null;
    this.windowFrame = null; // drawn centered on each cat/window
    this.mousePng = null;

    // Mouse sprite placement on cannon
    this.mouseW = 360;
    this.mouseH = 360;
    this.mouseOffsetY = -70;

    // Cannon base (center of screen)
    this.cx = width / 2;
    this.cy = height / 2;

    // Frame sizing based on PNG size * scale
    this.frameScale = 0.80; // tune this to fit window art
    this.frameW = 200;
    this.frameH = 200;

    // Setup positions and objects
    this.buildWindows();
    this.buildCats();
    
    this.frameOffsetY = 35; // positive = down, negative = up
  }

  // Computes window centers in a circle (plus offsets/rotation for alignment)
  buildWindows() {
    this.windows = [];

    for (let i = 0; i < this.numWindows; i++) {
      let ang = (TWO_PI / this.numWindows) * i - HALF_PI + this.rot;
      let x = this.cx + this.offsetX + cos(ang) * this.windowRadius;
      let y = this.cy+ this.offsetY + sin(ang) * this.windowRadius;
      this.windows.push({ x, y });
    }
  }

  // After assigning windowFrame, compute the drawn size from its pixel dimensions
  updateFrameSizeFromAsset() {
    if (!this.windowFrame) return;
    this.frameW = this.windowFrame.width * this.frameScale;
    this.frameH = this.windowFrame.height * this.frameScale;
  }

  // Optional debug: shows green dots where the game thinks windows are
  drawWindowDebug() {
    push();
    noStroke();
    fill(0, 255, 0);
    for (let w of this.windows) ellipse(w.x, w.y, 10, 10);
    pop();
  }

  // Creates CatFace instances and assigns them to window centers
  buildCats() {
    this.cats = [];
    this.catShownAt = [];

    for (let i = 0; i < this.numWindows; i++) {
      let c = new CatFace();
      c.x = this.windows[i].x;
      c.y = this.windows[i].y;
      c.visible = false;

      this.cats.push(c);
      this.catShownAt.push(0);
    }
  }

  // If you adjust window centers later, this snaps cats back onto those centers
  syncCatsToWindows() {
    for (let i = 0; i < this.cats.length; i++) {
      this.cats[i].x = this.windows[i].x;
      this.cats[i].y = this.windows[i].y;
    }
  }

  // Reset round state (keeps assets & layout)
  reset() {
    this.score = 0;
    this.lives = 5;
    this.bullets = [];
    this.lastShotAt = 0;
    this.redFlash = 0;

    for (let i = 0; i < this.cats.length; i++) {
      this.cats[i].visible = false;
      this.catShownAt[i] = 0;
    }
  }

  // Main simulation update: spawns cats, times them out, updates bullets, handles collisions
  update() {
    // Fade the red flash down over time
    if (this.redFlash > 0) this.redFlash = max(0, this.redFlash - 0.06);

    // Cat spawn/timeout loop
    for (let i = 0; i < this.cats.length; i++) {
      if (!this.cats[i].visible) {
        // Spawn: random chance each frame
        if (random(1) < this.spawnChance) {
          this.cats[i].visible = true;
          this.catShownAt[i] = millis();

          // Randomize pupils to give life
          this.cats[i].gx = random(-20, 20);
          this.cats[i].gy = random(-10, 10);
        }
      } else {
        // Timeout: if visible too long, remove + lose life
        let aliveMs = millis() - this.catShownAt[i];
        if (aliveMs > this.catMaxStayMs) {
          this.cats[i].visible = false;
          this.lives -= 1;
          this.redFlash = 1; // red effect ONLY when cat disappears
        }
      }
    }

    // Bullet motion update + cleanup
    for (let b of this.bullets) b.update();
    this.bullets = this.bullets.filter((b) => !b.dead);

    // Bullet vs cat collision
    for (let b of this.bullets) {
      if (b.dead) continue;

      for (let i = 0; i < this.cats.length; i++) {
        if (!this.cats[i].visible) continue;

        let wx = this.windows[i].x;
        let wy = this.windows[i].y;

        if (dist(b.x, b.y, wx, wy) < 75) {
          this.cats[i].visible = false;
          b.dead = true;
          this.score += 1;
          break;
        }
      }
    }
  }

  // Creates a bullet from cannon center to mouse click (with cooldown)
  shoot(fromX, fromY, targetX, targetY) {
    let now = millis();
    if (now - this.lastShotAt < this.shootCooldownMs) return;
    this.lastShotAt = now;

    let dx = targetX - fromX;
    let dy = targetY - fromY;
    let mag = sqrt(dx * dx + dy * dy);
    if (mag < 0.001) return;

    dx /= mag;
    dy /= mag;

    this.bullets.push(new Bullet(fromX, fromY, dx, dy));
  }

  // Draw order matters a lot for layering/illusion
  display() {
    // Background
    if (this.gameBg) {
      push();
      imageMode(CORNER);
      image(this.gameBg, 0, 0, width, height);
      pop();
    } else {
      background(30);
    }

    // Optional: visualize window centers during alignment
    // this.drawWindowDebug();

    // Cats (between bg and frames)
    this.drawCats();

    // Frames centered on window/cat positions
    this.drawWindowFramesAtCenters();

    // Cannon + mouse sprite
    this.drawCannon();
    this.drawMouseOnCannon();

    // Bullets
    for (let b of this.bullets) b.draw();

    // UI and effects
    this.drawHUD();
    this.drawRedFlashOverlay();
  }

  // Draws the same frame PNG at each window center (so it always matches cats)
  drawWindowFramesAtCenters() {
    if (!this.windowFrame) return;

    push();
    imageMode(CENTER);
    for (let w of this.windows) {
    image(this.windowFrame, w.x, w.y + this.frameOffsetY, this.frameW, this.frameH);
    }
    pop();
  }

  // Draws cats with wobble near timeout to warn player
  drawCats() {
    for (let i = 0; i < this.cats.length; i++) {
      let c = this.cats[i];
      if (!c.visible) continue;

      let baseX = this.windows[i].x;
      let baseY = this.windows[i].y;

      let aliveMs = millis() - this.catShownAt[i];
      let remainingMs = this.catMaxStayMs - aliveMs;

      // Wobble grows as remaining time approaches 0
      let wobble = 0;
      if (remainingMs <= this.wobbleWarnMs) {
        let t = 1 - remainingMs / this.wobbleWarnMs; // 0..1
        let freq = 13;
        wobble =
          sin((millis() / 1000) * freq * TWO_PI) *
          this.wobbleAmpPx *
          (0.35 + 0.65 * t);
      }

      c.x = baseX + wobble;
      c.y = baseY;
      c.display();
    }
  }

  // Cannon points toward mouse using atan2
  drawCannon() {
    let baseX = this.cx;
    let baseY = this.cy;
    let ang = atan2(mouseY - baseY, mouseX - baseX);

    push();
    translate(baseX, baseY);

    // Base
    noStroke();
    fill(120);
    ellipse(0, 0, 70, 70);

    // Barrel
    rotate(ang);
    fill(200);
    rectMode(CORNER);
    rect(10, -10, 85, 20, 8);
    pop();
  }

  // Mouse PNG drawn over the cannon (isolated CENTER mode so it doesn't affect other images)
  drawMouseOnCannon() {
    if (!this.mousePng) return;

    push();
    imageMode(CENTER);
    image(
      this.mousePng,
      this.cx,
      this.cy + 50 + this.mouseOffsetY,
      this.mouseW,
      this.mouseH
    );
    pop();
  }

  // HUD: score + lives
  drawHUD() {
    push();
    fill(255);
    noStroke();
    textSize(22);
    textAlign(LEFT, TOP);
    text(`Score: ${this.score}`, 20, 20);
    text(`Lives: ${this.lives}`, 20, 50);
    pop();
  }

  // Red overlay flash when cats time out
  drawRedFlashOverlay() {
    if (this.redFlash <= 0) return;
    push();
    noStroke();
    let a = 140 * (this.redFlash * this.redFlash);
    fill(255, 0, 0, a);
    rect(0, 0, width, height);
    pop();
  }
}

// Bullet class: straight-line projectile with simple offscreen cleanup
class Bullet {
  constructor(x, y, dx, dy) {
    this.x = x;
    this.y = y;
    this.dx = dx;
    this.dy = dy;
    this.speed = 12;
    this.dead = false;
    this.r = 6;
  }

  update() {
    if (this.dead) return;

    this.x += this.dx * this.speed;
    this.y += this.dy * this.speed;

    // If bullet leaves screen bounds, mark it dead to remove it
    if (
      this.x < -50 ||
      this.x > width + 50 ||
      this.y < -50 ||
      this.y > height + 50
    ) {
      this.dead = true;
    }
  }

  draw() {
    if (this.dead) return;
    push();
    noStroke();
    fill(255);
    ellipse(this.x, this.y, this.r * 2, this.r * 2);
    pop();
  }
}