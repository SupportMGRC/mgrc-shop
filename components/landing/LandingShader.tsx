"use client";

import { useEffect, useRef } from "react";

// Animated background for the landing page: soft gold rings drifting outwards on cream.
// Plain WebGL (no library). Adapted from the "Fastshot" mosaic-light shader (PrettySites), recoloured
// for light mode. Pauses when the tab is hidden; draws one still frame for "reduce motion".
// If WebGL isn't available, the cream background in CSS shows instead.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
uniform vec2 resolution;
uniform float time;
float random(float x){ return fract(sin(x) * 1e4); }
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - resolution.xy) / min(resolution.x, resolution.y);
  uv += vec2(-0.55, 0.05);
  vec2 cells = vec2(64.0, 128.0);
  uv = floor(uv * cells) / cells;
  float t = time * 0.06 + random(uv.x) * 0.4;
  vec3 c = vec3(0.0);
  for (int j = 0; j < 3; j++) {
    for (int i = 0; i < 5; i++) {
      c[j] += 0.0008 * float(i * i) / abs(fract(t - 0.01 * float(j) + float(i) * 0.01) - length(uv));
    }
  }
  c = clamp(c, 0.0, 1.0);
  vec3 base = vec3(0.973, 0.961, 0.937);
  // rings darken the cream towards MGRC gold / amber
  vec3 ink = vec3(0.06 * c.b + 0.04 * c.g, 0.30 * c.g + 0.10 * c.b, 0.70 * c.r + 0.30 * c.g);
  // calm area behind the centre content
  float calm = 1.0 - 0.55 * exp(-dot(uv + vec2(0.55, -0.05), uv + vec2(0.55, -0.05)) * 1.4);
  gl_FragColor = vec4(base - ink * calm * 0.62, 1.0);
}`;

export default function LandingShader() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return;
    host.appendChild(canvas);

    const shader = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      canvas.remove();
      return;
    }
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uRes = gl.getUniformLocation(prog, "resolution");
    const uTime = gl.getUniformLocation(prog, "time");

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let time = 1;
    let raf = 0;
    const draw = () => {
      gl.uniform1f(uTime, time);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(host.clientWidth * dpr);
      canvas.height = Math.round(host.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      draw();
    };
    const loop = () => {
      if (document.hidden || reduced.matches) {
        raf = 0;
        return;
      }
      time += 0.05;
      draw();
      raf = requestAnimationFrame(loop);
    };
    const sync = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (reduced.matches) {
        time = 1;
        draw();
      } else if (!document.hidden) loop();
    };

    resize();
    sync();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", sync);
    reduced.addEventListener("change", sync);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", sync);
      reduced.removeEventListener("change", sync);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
  }, []);

  return <div ref={box} className="lp-shader" aria-hidden="true" />;
}
