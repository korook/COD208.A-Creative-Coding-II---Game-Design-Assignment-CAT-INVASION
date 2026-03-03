// I got my reference from the links that you shared with us through lms.

// Because I was absent from last week's class I got help from ChatGPT more to fill your class template with my catface and arrange the arrays. But I went over all of them one by one.

class CatFace {
  constructor(_cc, _headSz) {
    // main properties
    this.headSz = random(160, 200);
    this.cc = random(["#CC2936", "#CFB1B7", "#1C110A", "#E9B44C"]); // main face color

    // pupil offset
    this.gx = random(-20, 20);
    this.gy = random(-10, 10);

    // default position
    this.x = width / 2;
    this.y = height / 2;

    this.speed = random(1, 4);

    this.visible = true;
  }

  display() {
    if (this.visible == true) {
      push();
      translate(this.x, this.y);

      // scale everything based on head size
      let s = this.headSz / 500;
      scale(s);

      // black stroke for the outline of the skull
      stroke(0);
      strokeWeight(6);

      // triangle ears
      fill(this.cc);
      triangle(-120, -90, -70, -170, -20, -90);
      triangle(20, -90, 70, -170, 120, -90);

      // inside of the ear
      fill(255, 160, 180);
      triangle(-100, -90, -70, -145, -30, -70);
      triangle(40, -90, 70, -145, 100, -90);

      // face
      fill(this.cc);
      ellipse(0, 0, 320, 280);

      // eyeball (white part)
      noStroke();
      fill(245);
      ellipse(-70, -30, 70, 50);
      ellipse(70, -30, 70, 50);

      // pupils
      fill(10);
      ellipse(-70 + this.gx, -30 + this.gy, 18, 18);
      ellipse(70 + this.gx, -30 + this.gy, 18, 18);

      // jaw and the nose extrusion
      fill(220);
      ellipse(0, 60, 150, 155);

      // Mustache
      stroke(0);
      strokeWeight(2);
      // right
      line(0, 10, 70, 0);
      line(0, 10, 70, 10);
      line(0, 10, 70, 20);
      // left
      line(0, 10, -70, 0);
      line(0, 10, -70, 10);
      line(0, 10, -70, 20);

      // nose
      noStroke();
      fill(255, 160, 180);
      triangle(0, 25, -20, 0, 20, 0);

      // mouth
      stroke(0);
      strokeWeight(6);
      noFill();
      arc(-18, 30, 35, 40, 0, 180);
      arc(18, 30, 35, 40, 0, 180);

      pop();
    }
  }
}
