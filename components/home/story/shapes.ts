// White-on-black pictures that the DNA letters are sampled from (one per story chapter).
// Drawn in code, so there are no image files to load. Bright = letters, dark = empty.

function sheet(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const x = c.getContext("2d")!;
  x.fillStyle = "#000";
  x.fillRect(0, 0, w, h);
  x.fillStyle = "#fff";
  x.strokeStyle = "#fff";
  x.lineCap = "round";
  x.lineJoin = "round";
  return { c, x };
}

function roundRect(x: CanvasRenderingContext2D, l: number, t: number, w: number, h: number, r: number) {
  x.beginPath();
  x.roundRect(l, t, w, h, r);
}

/** Intro: a DNA double helix */
export function helix() {
  const { c, x } = sheet(380, 900);
  const amp = 120;
  const mid = 190;
  const turn = 330;
  // rungs (base pairs)
  for (let y = 40; y <= 860; y += 34) {
    const s = Math.sin((y / turn) * Math.PI * 2);
    x.globalAlpha = 0.45;
    x.lineWidth = 9;
    x.beginPath();
    x.moveTo(mid + s * amp, y);
    x.lineTo(mid - s * amp, y);
    x.stroke();
  }
  // the two strands, brighter where they come "forward"
  for (let y = 20; y <= 880; y += 2) {
    const ph = (y / turn) * Math.PI * 2;
    for (const k of [0, Math.PI]) {
      const s = Math.sin(ph + k);
      const depth = Math.cos(ph + k);
      x.globalAlpha = 0.55 + 0.45 * Math.max(0, depth);
      x.beginPath();
      x.arc(mid + s * amp, y, 15 + 5 * depth, 0, Math.PI * 2);
      x.fill();
    }
  }
  x.globalAlpha = 1;
  return c;
}

/** Step 1 — Place your order: a phone with a chat */
export function phone() {
  const { c, x } = sheet(460, 860);
  x.lineWidth = 30;
  roundRect(x, 30, 30, 400, 800, 70);
  x.stroke();
  // notch
  roundRect(x, 170, 62, 120, 26, 13);
  x.fill();
  // chat bubbles
  x.globalAlpha = 0.8;
  roundRect(x, 80, 170, 230, 90, 30);
  x.fill();
  x.globalAlpha = 1;
  roundRect(x, 160, 300, 220, 110, 30);
  x.fill();
  x.globalAlpha = 0.8;
  roundRect(x, 80, 450, 260, 90, 30);
  x.fill();
  x.globalAlpha = 1;
  roundRect(x, 200, 580, 180, 80, 30);
  x.fill();
  // send bar
  x.globalAlpha = 0.6;
  roundRect(x, 80, 712, 300, 50, 25);
  x.fill();
  x.globalAlpha = 1;
  return c;
}

/** Step 2 — Collect your sample: a cheek swab */
export function swab() {
  const { c, x } = sheet(620, 860);
  x.save();
  x.translate(310, 430);
  x.rotate(-0.55);
  // stick
  x.lineWidth = 26;
  x.beginPath();
  x.moveTo(0, 380);
  x.lineTo(0, -230);
  x.stroke();
  // grip
  x.globalAlpha = 0.7;
  roundRect(x, -30, 230, 60, 160, 24);
  x.fill();
  x.globalAlpha = 1;
  // foam tip
  x.beginPath();
  x.ellipse(0, -300, 62, 120, 0, 0, Math.PI * 2);
  x.fill();
  x.restore();
  x.globalAlpha = 1;
  return c;
}

/** Step 3 — Return your sample: an envelope */
export function envelope() {
  const { c, x } = sheet(820, 600);
  x.lineWidth = 30;
  roundRect(x, 40, 60, 740, 480, 40);
  x.stroke();
  // flap
  x.beginPath();
  x.moveTo(60, 80);
  x.lineTo(410, 330);
  x.lineTo(760, 80);
  x.stroke();
  // address label
  x.globalAlpha = 0.75;
  roundRect(x, 470, 400, 240, 90, 16);
  x.fill();
  x.globalAlpha = 1;
  // seal
  x.beginPath();
  x.arc(410, 330, 34, 0, Math.PI * 2);
  x.fill();
  return c;
}

/** Step 4 — Receive your report: a report booklet */
export function report() {
  const { c, x } = sheet(600, 820);
  x.lineWidth = 28;
  roundRect(x, 50, 40, 500, 740, 34);
  x.stroke();
  // spine
  x.lineWidth = 16;
  x.beginPath();
  x.moveTo(110, 60);
  x.lineTo(110, 760);
  x.stroke();
  // title block
  roundRect(x, 160, 110, 320, 70, 14);
  x.fill();
  // text lines
  x.globalAlpha = 0.6;
  for (let i = 0; i < 4; i++) {
    roundRect(x, 160, 230 + i * 50, i % 2 ? 240 : 320, 20, 10);
    x.fill();
  }
  x.globalAlpha = 1;
  // small bar chart (results)
  for (let i = 0; i < 5; i++) {
    const hgt = [90, 150, 70, 180, 120][i];
    roundRect(x, 170 + i * 62, 690 - hgt, 40, hgt, 8);
    x.fill();
  }
  return c;
}
