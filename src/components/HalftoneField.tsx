"use client";

import { useEffect, useRef, useState } from "react";

/**
 * The same bloom field as the hero, quantised into cd-study's halftone dot screen.
 *
 * The dot screen re-evaluates the bloom at each CELL CENTRE, so coverage, hue and
 * brightness all ride the one density axis — dot AREA is linear in coverage (hence
 * the sqrt), which is why it reads as a printed halftone rather than a decoration.
 *
 * The reference drives uExit from the hero LEAVING; here the section is arriving, so
 * progress runs 0→1 as it scrolls up into view: the field resolves into dots exactly
 * where the inquiry CTA lands. `amp` holds the blooms back behind text — the same
 * control the reference's orbs use (0.62 / 0.74 / 1.0).
 */

const VERT = `attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `precision highp float;
varying vec2 vUv;
uniform vec2  uRes;
uniform float uTime;
uniform float uExit;
uniform float uAmp;

float hash(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  vec2 u=f*f*(3.0-2.0*f);
  float a=hash(i), b=hash(i+vec2(1.0,0.0)), c=hash(i+vec2(0.0,1.0)), d=hash(i+vec2(1.0,1.0));
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
float fbm(vec2 p){
  float v=0.0, a=0.55;
  mat2 rot=mat2(0.8,0.6,-0.6,0.8);
  for(int i=0;i<3;i++){ v+=a*noise(p); p=rot*p*1.9; a*=0.45; }
  return v;
}

const vec3 ORANGE = vec3(1.00, 0.42, 0.13);
const vec3 AMBER  = vec3(1.00, 0.78, 0.05);
const vec3 PINK   = vec3(0.90, 0.18, 0.38);

vec2 warp(vec2 p, float amt){
  float t = uTime * 0.11;
  return p + (vec2(fbm(p*1.6 + t), fbm(p*1.6 + 4.0 - t*0.8)) - 0.5) * amt;
}
float bloom(vec2 w, vec2 a, vec2 s){ vec2 d = (w - a) / s; return exp(-dot(d, d)); }

vec3 colormap(float g){
  g = clamp(g, 0.0, 1.0);
  vec3 cm = AMBER;
  cm = mix(cm, ORANGE, smoothstep(0.34, 0.72, g));
  cm = mix(cm, PINK,   smoothstep(0.60, 0.98, g));
  return cm * smoothstep(0.02, 0.74, g);
}

vec3 background(vec2 uv){
  float aspect = uRes.x / uRes.y;
  float ar = aspect * 0.5;
  vec2  p = (uv - 0.5) * vec2(aspect, 1.0);
  vec2  w = warp(p, 0.34);
  float g = bloom(w, vec2(-ar * 0.82, -0.42), vec2(0.374166))
          + bloom(w, vec2( ar * 0.82,  0.42), vec2(0.447214));
  return colormap(g * uAmp);
}

void main(){
  vec2 fc = vUv * uRes;
  vec3 field = background(vUv);

  if(uExit > 0.001){
    /* dot-away: the ground between dots stays BLACK; coverage = cell brightness,
       with a faint floor so the whole plane still reads as a lattice. */
    float cellPx = 9.0 * (uRes.x / 1600.0);
    vec2  g  = fc / cellPx;
    vec2  gc = fract(g) - 0.5;
    vec3  cellCol = background((floor(g) + 0.5) * cellPx / uRes);
    float kCell   = clamp(max(cellCol.r, max(cellCol.g, cellCol.b)) * 2.6, 0.0, 1.0) * 0.82 + 0.18;
    float r       = sqrt(kCell) * 0.52 * (1.0 - uExit * 0.25);
    float dotIn   = smoothstep(r + 0.07, r - 0.07, length(gc));
    vec3  dotCol  = max(cellCol, vec3(0.13));
    field = mix(field, dotCol * dotIn, uExit);
  }

  vec3 col = field;
  float gA = hash(fc * 0.58);
  float gB = hash(fc * 0.31 + 19.0);
  float grain = (gA * 0.55 + gB * 0.45) - 0.5;
  float glum = max(col.r, max(col.g, col.b));
  col += grain * (0.12 + 0.27 * smoothstep(0.0, 0.55, glum));

  gl_FragColor = vec4(col, 1.0);
}`;

export default function HalftoneField({ amp = 0.62 }: { amp?: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [glActive, setGlActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let raf = 0;
    let gl: WebGLRenderingContext | null = null;
    let prog: WebGLProgram | null = null;
    let vs: WebGLShader | null = null;
    let fs: WebGLShader | null = null;
    let buf: WebGLBuffer | null = null;
    let ro: ResizeObserver | null = null;
    let io: IntersectionObserver | null = null;
    let running = false;
    let visible = false;
    let W = 0,
      H = 0;
    let start = 0;
    let U: Record<string, WebGLUniformLocation | null> = {};
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function compile(type: number, src: string): WebGLShader | null {
      const g = gl!;
      const s = g.createShader(type);
      if (!s) return null;
      g.shaderSource(s, src);
      g.compileShader(s);
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) {
        // a lost context reports failure with a null log — that's an environment
        // condition (context budget exhausted), not a shader bug; fall back quietly
        if (!g.isContextLost()) {
          console.error("[HalftoneField] shader compile:", g.getShaderInfoLog(s));
        }
        g.deleteShader(s);
        return null;
      }
      return s;
    }

    function resize() {
      if (!gl || !canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = Math.max(1, Math.floor(canvas.clientWidth * dpr));
      H = Math.max(1, Math.floor(canvas.clientHeight * dpr));
      if (canvas.width !== W || canvas.height !== H) {
        canvas.width = W;
        canvas.height = H;
      }
      gl.viewport(0, 0, W, H);
    }

    /** 0 when the section sits below the fold → 1 once it has risen a viewport */
    function progress(): number {
      if (!canvas) return 0;
      const r = canvas.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      return Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.85)));
    }

    const onLost = (e: Event) => {
      e.preventDefault();
      teardown();
      setGlActive(false);
    };

    function frame(now: number) {
      if (!gl || !running) return;
      const t = reduce ? 0 : (now - start) / 1000;
      gl.uniform2f(U.res, W, H);
      gl.uniform1f(U.time, t);
      gl.uniform1f(U.amp, amp);
      gl.uniform1f(U.exit, progress());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (visible && !reduce) raf = requestAnimationFrame(frame);
      else raf = 0;
    }

    function kick() {
      if (!raf && running) raf = requestAnimationFrame(frame);
    }

    function initGL(): boolean {
      try {
        gl = canvas!.getContext("webgl", {
          antialias: false,
          alpha: false,
          powerPreference: "low-power",
        }) as WebGLRenderingContext | null;
      } catch {
        gl = null;
      }
      // a born-lost context (budget exhausted) can't compile — fall back to black
      if (!gl || gl.isContextLost()) {
        gl = null;
        return false;
      }

      vs = compile(gl.VERTEX_SHADER, VERT);
      fs = compile(gl.FRAGMENT_SHADER, FRAG);
      if (!vs || !fs) return false;
      prog = gl.createProgram();
      if (!prog) return false;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        console.error("[HalftoneField] link:", gl.getProgramInfoLog(prog));
        return false;
      }
      gl.useProgram(prog);

      buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const aPos = gl.getAttribLocation(prog, "aPos");
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      U = {
        res: gl.getUniformLocation(prog, "uRes"),
        time: gl.getUniformLocation(prog, "uTime"),
        exit: gl.getUniformLocation(prog, "uExit"),
        amp: gl.getUniformLocation(prog, "uAmp"),
      };

      resize();
      ro = new ResizeObserver(() => {
        resize();
        kick();
      });
      ro.observe(canvas!);
      canvas!.addEventListener("webglcontextlost", onLost, false);
      window.addEventListener("scroll", kick, { passive: true });

      running = true;
      start = performance.now();
      kick();
      return true;
    }

    function teardown() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      window.removeEventListener("scroll", kick);
      if (canvas) canvas.removeEventListener("webglcontextlost", onLost);
      ro?.disconnect();
      io?.disconnect();
      ro = null;
      io = null;
      if (gl) {
        if (buf) gl.deleteBuffer(buf);
        if (prog) gl.deleteProgram(prog);
        if (vs) gl.deleteShader(vs);
        if (fs) gl.deleteShader(fs);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
      }
      gl = prog = vs = fs = buf = null;
    }

    // defer context creation until the bridge nears the viewport: by then the gate's
    // WebGL context is gone and the context budget is free, so we never race for it
    let inited = false;
    io = new IntersectionObserver(
      (ents) => {
        visible = ents[0]?.isIntersecting ?? false;
        if (visible && !inited) {
          inited = initGL();
          setGlActive(inited);
        }
        if (visible && inited) kick();
      },
      { rootMargin: "300px" }
    );
    io.observe(canvas);

    return teardown;
  }, [amp]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 block h-full w-full"
      style={{ opacity: glActive ? 1 : 0, transition: "opacity .6s ease" }}
    />
  );
}
