// IMPORTANT NOTE: I started from the lecture template and tried to do it by myself and spent hours of nonsense as a result i find myself in complete emptiness and stuck so i went to ChatGPT and tell everything one by one. I sent it the templates all of the files and the codes and added the new game state and end state to it. It gave me wrong codes it misunderstood my images distorted them and I have encountered many problems at first but after hours of trying to fix everything by sending the codes and trying them sending again trying again and learning what's wrong with them again again and again I finally implemented my own idea and own sketches to the p5.js as a playable game. I felt sorry for using ChatGPT but thats the best I could do and I also tried to learn the codes and the bases while doing that and I also tweaked some of the codes according to myself and I did not copy-pasted blindfoldedly. I have all the chats on my account so I can show them upon request.

// All the illustrations and sketches are belonging to me. I illustrated it with procreate and exported from there.

// sketch.js
// Purpose: scene controller + asset loading.
// Scenes:
// - "intro": show intro background + start button
// - "game": run update/draw loop + timer
// - "end": show end background + score/survival + restart button

var sceneGame;
var sceneIntro;

let startButton;
let restartButton;

var currentScene;

// Images loaded in preload()
let gameBg, endBg, windowFramePng, mousePng;

// Survival time starts when game starts
let gameStartMs = 0;
let survivedSec = 0;

function preload() {
  // These files must exist in the p5 "Sketch Files" panel
  gameBg = loadImage("game_bg.jpg");
  endBg = loadImage("end_bg.jpg");
  windowFramePng = loadImage("window_frame.png");
  mousePng = loadImage("mouse.png");
}

function setup() {
  createCanvas(800, 800);

  // Intro image is handled by intro.js
  sceneIntro = new intro();
  sceneIntro.setImage("s1_bg.jpg");

  // Game scene instance + asset assignment
  sceneGame = new game();
  sceneGame.gameBg = gameBg;
  sceneGame.windowFrame = windowFramePng;
  sceneGame.mousePng = mousePng;

  // After assigning windowFrame, compute its drawn size using frameScale
  sceneGame.updateFrameSizeFromAsset();

  // Start button on intro
  startButton = new Button(width / 2, height / 1.8);
  startButton.setImage("s1_button.png");
  startButton.addListener(startGame);

  // Restart button on end screen
  restartButton = new Button(width / 2, 410);
  restartButton.setImage("s1_button.png");
  restartButton.addListener(goToIntro);
  restartButton.disable();

  // Initial scene
  currentScene = "intro";
}

function draw() {
  background(0);

  // INTRO SCENE
  if (currentScene == "intro") {
    sceneIntro.display();
    startButton.draw();
  }

  // GAME SCENE
  if (currentScene == "game") {
    // Count survival time from start
    let elapsed = (millis() - gameStartMs) / 1000;
    survivedSec = elapsed;

    // Update logic then draw
    sceneGame.update();
    sceneGame.display();

    // Timer on screen
    drawTimer(elapsed);

    // Losing condition: lives reach 0
    if (sceneGame.lives <= 0) {
      endGame(elapsed);
    }
  }

  // END SCENE
  if (currentScene == "end") {
    // End background
    if (endBg) {
      push();
      imageMode(CORNER);
      image(endBg, 0, 0, width, height);
      pop();
    } else {
      background(10);
    }

    // Results text
    push();
    fill(255);
    textAlign(CENTER, CENTER);

    textSize(44);
    text("GAME OVER", width / 2, 100);

    textSize(26);
    text(`Score: ${sceneGame.score}`, width / 2, 150);

    textSize(24);
    text(`You survived: ${formatTime(survivedSec)}`, width / 2, 195);

    pop();

    restartButton.draw();
  }
}

// Draws the survival time during gameplay
function drawTimer(elapsed) {
  push();
  fill(255);
  textAlign(CENTER, TOP);
  textSize(28);
  text(formatTime(elapsed), width / 2, 18);
  pop();
}

// Formats seconds into either "Xs" or "MM:SS"
function formatTime(seconds) {
  seconds = max(0, seconds);
  let m = floor(seconds / 60);
  let s = floor(seconds % 60);
  if (m > 0)
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${floor(seconds)}s`;
}

// Called when intro start button is clicked
function startGame() {
  startButton.disable();
  restartButton.disable();

  // Reset game state and start timer
  sceneGame.reset();
  gameStartMs = millis();
  survivedSec = 0;

  currentScene = "game";
}

// Switch to end screen and enable restart button
function endGame(elapsed) {
  survivedSec = elapsed;
  currentScene = "end";
  restartButton.enable();
}

// Return to intro screen
function goToIntro() {
  restartButton.disable();
  startButton.enable();
  currentScene = "intro";
}

// Shooting is only active during game scene
function mousePressed() {
  if (currentScene == "game") {
    sceneGame.shoot(width / 2, height / 2, mouseX, mouseY);
  }
}

// Utility: press "s" to save canvas
function keyPressed() {
  if (key === "s") {
    saveCanvas("week4-assignment-baranay.jpg");
  }
}
