class circleFace {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.rad = 200;

    this.deltaWMouth = 3;
    this.deltaHMouth = 3;

    this.deltaWMouth = random(1, 5);
    this.deltaHMouth = random(1, 5);
    
    this.eyeColor = random(["#065143", "#E2D58B", "#3E7A4A", "#1448CE"]);
    this.headColor = random(["#CC2936","#CFB1B7", "#1C110A", "#E9B44C"]);
    
    this.x = width / 2;
    this.y = height / 2;
    
    this.speed = random(1, 4);
  }

  display() {
    angleMode(DEGREES);

    push();
    
    fill(this.headColor);
    noStroke();
    circle(this.x, this.y, this.rad);

    // Eyes - left - right
    fill(this.eyeColor)
    circle(this.x - this.rad / 6, this.y - this.rad / 10, this.rad / 5);
    circle(this.x + this.rad / 6, this.y - this.rad / 10, this.rad / 5);

    // mouth
    noFill();
    stroke(this.eyeColor);
    strokeWeight(4)
    arc(this.x, this.y, this.rad / this.deltaWMouth, this.rad / this.deltaHMouth, 0, 180);
    
    pop();
  }
}
