// Homepage scroll story — shapes "typed" out of DNA letters (A, T, C, G).
// Idea adapted from "Signal & Soil" (Oversight Supply, free section): each scene is a
// white-on-black picture sampled into a grid of cells; every particle owns one cell per
// scene, springs toward it as the story moves on, and can be pushed around by the pointer.

export type Scene = {
  /** white-on-black source; brightness decides whether a cell gets a letter */
  source: HTMLCanvasElement;
  threshold: number;
  /** where the shape sits, in stage px */
  rect: (w: number, h: number, mobile: boolean) => { cx: number; cy: number; w: number; h: number };
};

type Cell = { x: number; y: number; g: number; a: number; gold: boolean };
type P = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  t: (Cell | null)[]; // one target per scene (null = tucks into the shape and fades)
  fold: Cell[];
  seed: number;
  swirl: number;
  drift: number;
};

// dim → bright. Bright cells are DNA bases; faint edges are dots and dashes.
const GLYPHS = [".", ":", "-", "+", "A", "T", "C", "G"];
const BASES = [4, 5, 6, 7];
const INK = "#f7ead3"; // warm cream
const GOLD = "#f2a93b"; // MGRC gold

function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const smooth = (a: number, b: number, v: number) => {
  const t = Math.max(0, Math.min(1, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export class DnaGlyphField {
  reduced = false;
  onCount?: (n: number) => void;

  private ctx: CanvasRenderingContext2D;
  private atlas = document.createElement("canvas");
  private cellW = 10;
  private cellH = 13;
  private tile = 20;
  private w = 1;
  private h = 1;
  private dpr = 1;
  private ps: P[] = [];
  private chapter = 0;
  private release = 0;
  private time = 0;
  private ptr = { x: -9999, y: -9999, vx: 0, vy: 0, t: -99 };

  constructor(
    private canvas: HTMLCanvasElement,
    private scenes: Scene[],
  ) {
    this.ctx = canvas.getContext("2d")!;
  }

  get mobile() {
    return this.w < 700;
  }

  resize(w: number, h: number) {
    this.w = Math.max(1, w);
    this.h = Math.max(1, h);
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.w * this.dpr);
    this.canvas.height = Math.round(this.h * this.dpr);
    this.cellW = this.mobile ? 7 : Math.max(9, Math.min(12, this.w / 140));
    this.cellH = this.cellW * 1.3;
    this.makeAtlas();
    this.build();
  }

  /** every glyph drawn once in cream (row 0) and gold (row 1), with a soft glow */
  private makeAtlas() {
    const fs = this.cellW * 1.25 * this.dpr;
    const T = Math.ceil(fs * 1.9);
    this.tile = T;
    this.atlas.width = T * GLYPHS.length;
    this.atlas.height = T * 2;
    const a = this.atlas.getContext("2d")!;
    a.clearRect(0, 0, this.atlas.width, this.atlas.height);
    a.font = `600 ${fs}px ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace`;
    a.textAlign = "center";
    a.textBaseline = "middle";
    [INK, GOLD].forEach((ink, row) => {
      a.fillStyle = ink;
      GLYPHS.forEach((g, i) => {
        a.shadowColor = row ? "rgba(242, 169, 59, 0.8)" : "rgba(255, 228, 180, 0.6)";
        a.shadowBlur = fs * 0.5;
        a.fillText(g, i * T + T / 2, row * T + T / 2);
        a.shadowBlur = 0;
        a.fillText(g, i * T + T / 2, row * T + T / 2);
      });
    });
  }

  /** sample each scene into cells, then give every particle one cell per scene */
  private build() {
    const sceneCells: Cell[][] = this.scenes.map((s, si) => {
      const src = s.source;
      const box = s.rect(this.w, this.h, this.mobile);
      const ar = src.width / src.height;
      const fitW = Math.min(box.w, box.h * ar);
      const r = { cx: box.cx, cy: box.cy, w: fitW, h: fitW / ar };
      const cols = Math.max(4, Math.round(r.w / this.cellW));
      const rows = Math.max(4, Math.round(r.h / this.cellH));
      const c = document.createElement("canvas");
      c.width = cols;
      c.height = rows;
      const cx = c.getContext("2d", { willReadFrequently: true })!;
      cx.imageSmoothingEnabled = true;
      cx.imageSmoothingQuality = "high";
      cx.drawImage(src, 0, 0, cols, rows);
      const d = cx.getImageData(0, 0, cols, rows).data;
      const rnd = rng(17 + si * 101);
      const x0 = r.cx - (cols * this.cellW) / 2;
      const y0 = r.cy - (rows * this.cellH) / 2;
      const out: Cell[] = [];
      for (let j = 0; j < rows; j++)
        for (let i = 0; i < cols; i++) {
          const k = (j * cols + i) * 4;
          const lum = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255;
          if (lum < s.threshold) continue;
          const v = (lum - s.threshold) / (1 - s.threshold);
          if (v < 0.15 && rnd() < 0.5) continue; // ragged, speckled edges
          const g = v < 0.25 ? Math.floor(rnd() * 4) : BASES[Math.floor(rnd() * 4)];
          out.push({
            x: x0 + (i + 0.5) * this.cellW,
            y: y0 + (j + 0.5) * this.cellH,
            g,
            a: 0.5 + 0.5 * Math.min(1, v * 1.5),
            gold: rnd() < 0.16,
          });
        }
      // order around the centre so morphs swirl instead of criss-crossing
      out.sort((p, q) => Math.atan2(p.y - r.cy, p.x - r.cx) - Math.atan2(q.y - r.cy, q.x - r.cx));
      return out;
    });

    const N = Math.max(...sceneCells.map((c) => c.length));
    const rnd = rng(5);
    const old = this.ps;
    this.ps = [];
    for (let n = 0; n < N; n++) {
      const t = sceneCells.map((cells) => {
        const idx = Math.floor((n / N) * cells.length);
        return (n * cells.length) % N < cells.length ? (cells[idx] ?? null) : null;
      });
      const fold = sceneCells.map(
        (cells) => cells[Math.floor((n / N) * cells.length)] ?? { x: this.w / 2, y: this.h / 2, g: 0, a: 0, gold: false },
      );
      const prev = old[n];
      const start = t[0] ?? fold[0];
      this.ps.push({
        x: prev ? prev.x : start.x + (rnd() - 0.5) * this.w * 0.5,
        y: prev ? prev.y : start.y + this.h * (0.3 + rnd() * 0.4),
        vx: 0,
        vy: 0,
        t,
        fold,
        seed: rnd(),
        swirl: (rnd() - 0.5) * 2,
        drift: 0.5 + rnd(),
      });
    }
    this.onCount?.(Math.round(this.visibleCount()));
  }

  private visibleCount() {
    const a = Math.floor(this.chapter);
    const b = Math.min(this.scenes.length - 1, a + 1);
    const e = this.chapter - a;
    const ca = this.ps.filter((p) => p.t[a]).length;
    const cb = this.ps.filter((p) => p.t[b]).length;
    return (ca + (cb - ca) * e) * (1 - this.release);
  }

  setStory(chapter: number, release: number) {
    const changed = Math.abs(chapter - this.chapter) > 0.01 || Math.abs(release - this.release) > 0.01;
    this.chapter = Math.max(0, Math.min(this.scenes.length - 1, chapter));
    this.release = Math.max(0, Math.min(1, release));
    if (changed) this.onCount?.(Math.round(this.visibleCount()));
  }

  pointer(x: number, y: number) {
    const dt = Math.max(0.008, this.time - this.ptr.t);
    if (this.time - this.ptr.t < 0.2) {
      this.ptr.vx = (x - this.ptr.x) / dt;
      this.ptr.vy = (y - this.ptr.y) / dt;
    }
    this.ptr.x = x;
    this.ptr.y = y;
    this.ptr.t = this.time;
  }

  leave() {
    this.ptr.x = this.ptr.y = -9999;
  }

  /** a ring-shaped push outward from (x, y) */
  pulse(x: number, y: number, strength = 1) {
    for (const p of this.ps) {
      const dx = p.x - x,
        dy = p.y - y;
      const d = Math.hypot(dx, dy) + 1;
      const f = strength * 1300 * Math.exp(-d / 220);
      p.vx += (dx / d) * f;
      p.vy += (dy / d) * f;
    }
  }

  step(dt: number) {
    dt = Math.min(dt, 1 / 30);
    this.time += dt;
    const S = this.scenes.length;
    const a = Math.floor(this.chapter);
    const b = Math.min(S - 1, a + 1);
    const e = smooth(0, 1, this.chapter - a);
    const bend = Math.sin(Math.PI * e);
    const rel = this.release;
    const ptrLive = this.time - this.ptr.t < 1.5;
    const R = this.mobile ? 70 : 110;
    const k = this.reduced ? 120 : 55;
    const damp = this.reduced ? 18 : 9;

    const ctx = this.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    const T = this.tile;
    const half = T / 2 / this.dpr;
    const size = T / this.dpr;

    for (const p of this.ps) {
      const A = p.t[a] ?? p.fold[a];
      const B = p.t[b] ?? p.fold[b];
      const alphaA = p.t[a] ? A.a : 0;
      const alphaB = p.t[b] ? B.a : 0;
      let tx = A.x + (B.x - A.x) * e;
      let ty = A.y + (B.y - A.y) * e;
      // swirl sideways mid-morph
      if (!this.reduced && bend > 0.001) {
        const dx = B.x - A.x,
          dy = B.y - A.y;
        const len = Math.hypot(dx, dy) || 1;
        tx += (-dy / len) * bend * p.swirl * Math.min(160, len * 0.45);
        ty += (dx / len) * bend * p.swirl * Math.min(160, len * 0.45);
      }
      // release at the end: the letters drift up and away
      const r = Math.max(0, Math.min(1, (rel - p.seed * 0.35) / 0.65));
      if (r > 0) {
        tx += Math.sin(this.time * 0.7 + p.seed * 20) * 60 * r + p.swirl * 120 * r;
        ty -= r * r * this.h * 0.9 * p.drift;
      }
      // a slow breath while idle
      if (!this.reduced) {
        tx += Math.sin(this.time * 0.8 + p.seed * 40) * 0.9;
        ty += Math.cos(this.time * 0.7 + p.seed * 30) * 0.9;
      }

      p.vx += ((tx - p.x) * k - p.vx * damp) * dt;
      p.vy += ((ty - p.y) * k - p.vy * damp) * dt;
      if (ptrLive) {
        const dx = p.x - this.ptr.x,
          dy = p.y - this.ptr.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < R * R) {
          const d = Math.sqrt(d2) + 0.001;
          const f = Math.pow(1 - d / R, 2);
          p.vx += (dx / d) * f * 5200 * dt + this.ptr.vx * f * 3 * dt;
          p.vy += (dy / d) * f * 5200 * dt + this.ptr.vy * f * 3 * dt;
        }
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;

      let alpha = (alphaA + (alphaB - alphaA) * e) * (1 - smooth(0.35, 1, r));
      if (alpha < 0.02) continue;
      const cell = e < 0.5 ? A : B;
      let g = cell.g;
      if (Math.abs(p.vx) + Math.abs(p.vy) > 260 && !this.reduced) {
        g = BASES[Math.floor((p.seed * 97 + this.time * 14) % 4)]; // bases flicker while moving fast
        alpha = Math.min(1, alpha * 1.1);
      }
      ctx.globalAlpha = alpha;
      ctx.drawImage(this.atlas, g * T, cell.gold ? T : 0, T, T, (p.x - half) * this.dpr, (p.y - half) * this.dpr, size * this.dpr, size * this.dpr);
    }
    ctx.globalAlpha = 1;
    this.ptr.vx *= Math.exp(-dt * 6);
    this.ptr.vy *= Math.exp(-dt * 6);
  }
}
