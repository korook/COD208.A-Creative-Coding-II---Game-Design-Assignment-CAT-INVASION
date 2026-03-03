// Button.js
// Purpose: a simple clickable image-button that works in p5.js
// - It listens for mouse/touch press + release
// - It checks if the pointer is inside the button bounds
// - If released while still inside, it calls all listeners (callbacks)

class Button {
  constructor(x, y) {
    // Button center position on canvas
    this.x = x;
    this.y = y;

    // Image dimensions (filled after loading)
    this.width = 0;
    this.height = 0;

    // p5 image holder (created manually from HTML Image)
    this.image = null;

    // Visual feedback when pressed
    this.scale = 1;

    // Functions to call when clicked
    this.listeners = [];

    // Press state
    this.isPressed = false;

    // Enable/disable clickability
    this.isEnabled = true;

    // Used for disabled visual tint
    this.opacity = 255;

    // Safety: prevents attaching duplicate global listeners
    this._eventsAttached = false;
    this.addEventListeners();
  }

  // Loads imagePath using a normal browser Image, then draws it into a p5 image
  // Why: it keeps the button image accessible by p5's image()
  async setImage(imagePath) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const p5Img = createImage(img.width, img.height);
        p5Img.drawingContext.drawImage(img, 0, 0);

        this.image = p5Img;
        this.width = img.width;
        this.height = img.height;
        resolve();
      };
      img.onerror = reject;
      img.src = imagePath;
    });
  }

  // Register a callback that runs when the button is clicked
  addListener(listener) {
    this.listeners.push(listener);
  }

  // Hit-test: checks if mouse is inside the scaled bounds of the button
  isMouseOver() {
    const w = this.width * this.scale;
    const h = this.height * this.scale;
    return (
      mouseX > this.x - w / 2 &&
      mouseX < this.x + w / 2 &&
      mouseY > this.y - h / 2 &&
      mouseY < this.y + h / 2
    );
  }

  // On press: if enabled and pointer inside, shrink slightly
  handlePress() {
    if (this.isEnabled && this.isMouseOver()) {
      this.isPressed = true;
      this.scale = 0.9;
    }
  }

  // On release: restore scale, and if still hovering, trigger listeners
  handleRelease() {
    if (this.isEnabled && this.isPressed) {
      this.isPressed = false;
      this.scale = 1;
      if (this.isMouseOver()) this.dispatch();
    }
  }

  // Runs all registered listeners (the "click" action)
  dispatch() {
    for (const listener of this.listeners) listener();
  }

  // Draws the button image (or a fallback rectangle) with opacity and press-scale
  draw() {
    push();
    translate(this.x, this.y);
    scale(this.scale);

    if (this.image) {
      tint(255, this.opacity);
      imageMode(CENTER);
      image(this.image, 0, 0);
    } else {
      rectMode(CENTER);
      fill(255, this.opacity);
      rect(0, 0, this.width, this.height);
    }
    pop();
  }

  // Enable visuals + logic (note: listeners are still attached globally)
  enable() {
    this.isEnabled = true;
    this.opacity = 255;
  }

  // Disable visuals + logic (still drawn, but dim and non-clickable)
  disable() {
    this.isEnabled = false;
    this.opacity = 100;
  }

  // Attaches global events once.
  // Using both mouse and touch so it works on desktop + mobile.
  addEventListeners() {
    if (this._eventsAttached) return;
    this._eventsAttached = true;

    this.handlePress = this.handlePress.bind(this);
    this.handleRelease = this.handleRelease.bind(this);

    window.addEventListener("mousedown", this.handlePress);
    window.addEventListener("mouseup", this.handleRelease);

    // passive:false prevents mobile scroll conflicts in some browsers
    window.addEventListener("touchstart", this.handlePress, { passive: false });
    window.addEventListener("touchend", this.handleRelease, { passive: false });
  }
}