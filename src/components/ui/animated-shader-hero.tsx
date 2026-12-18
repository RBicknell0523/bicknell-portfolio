"use client";
import React, { useRef, useEffect, useState } from "react";
import { GooeyText } from "@/components/ui/gooey-text-morphing";
import { MobileTextCycler } from "@/components/ui/mobile-text-cycler";

interface HeroProps {
  greeting?: string;
  trustBadge?: {
    text: string;
    icons?: string[];
  };
  headline: {
    line1: string;
    line2: string;
    line2Texts?: string[];
  };
  subtitle: string;
  buttons?: {
    primary?: { text: string; href?: string; onClick?: () => void };
    secondary?: { text: string; href?: string; onClick?: () => void };
  };
  className?: string;
}

const defaultShaderSource = `#version 300 es
/*********
* made by Matthias Hurrle (@atzedent)
*/
precision highp float;
out vec4 O;
uniform vec2 resolution;
uniform float time;
#define FC gl_FragCoord.xy
#define T time
#define R resolution
#define MN min(R.x,R.y)
float rnd(vec2 p) {
  p=fract(p*vec2(12.9898,78.233));
  p+=dot(p,p+34.56);
  return fract(p.x*p.y);
}
float noise(in vec2 p) {
  vec2 i=floor(p), f=fract(p), u=f*f*(3.-2.*f);
  float a=rnd(i), b=rnd(i+vec2(1,0)), c=rnd(i+vec2(0,1)), d=rnd(i+1.);
  return mix(mix(a,b,u.x),mix(c,d,u.x),u.y);
}
float fbm(vec2 p) {
  float t=.0, a=1.; mat2 m=mat2(1.,-.5,.2,1.2);
  for (int i=0; i<5; i++) { t+=a*noise(p); p*=2.*m; a*=.5; }
  return t;
}
float clouds(vec2 p) {
  float d=1., t=.0;
  for (float i=.0; i<3.; i++) {
    float a=d*fbm(i*10.+p.x*.2+.2*(1.+i)*p.y+d+i*i+p);
    t=mix(t,d,a); d=a; p*=2./(i+1.);
  }
  return t;
}
void main(void) {
  vec2 uv=(FC-.5*R)/MN, st=uv*vec2(2,1);
  vec3 col=vec3(0);
  float bg=clouds(vec2(st.x+T*.5,-st.y));
  uv*=1.-.3*(sin(T*.2)*.5+.5);
  uv.y-=.25;
  for (float i=1.; i<12.; i++) {
    uv+=.1*cos(i*vec2(.1+.01*i,.8)+i*i+T*.5+.1*uv.x);
    vec2 p=uv;
    float d=length(p);
    col+=.00125/d*(cos(sin(i)*vec3(1,2,3))+1.);
    float b=noise(i+p+bg*1.731);
    col+=.002*b/length(max(p,vec2(b*p.x*.02,p.y)));
    col=mix(col,vec3(bg*.25,bg*.137,bg*.05),d);
  }
  O=vec4(col,1);
}`;

// ─── WebGL renderer ──────────────────────────────────────────────────────────

class WebGLRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext;
  private program: WebGLProgram | null = null;
  private uniforms: Record<string, WebGLUniformLocation | null> = {};
  private vs: WebGLShader | null = null;
  private fs: WebGLShader | null = null;
  private buffer: WebGLBuffer | null = null;
  private scale: number;
  private shaderSource: string;
  private mouseMove = [0, 0];
  private mouseCoords = [0, 0];
  private pointerCoords = [0, 0];
  private nbrOfPointers = 0;

  private readonly vertexSrc = `#version 300 es
precision highp float;
in vec4 position;
void main(){gl_Position=position;}`;

  private readonly vertices = [-1, 1, -1, -1, 1, 1, 1, -1];

  constructor(canvas: HTMLCanvasElement, gl: WebGL2RenderingContext, scale: number) {
    this.canvas = canvas;
    this.scale = scale;
    this.gl = gl;
    this.shaderSource = defaultShaderSource;
  }

  updateMove(deltas: number[]) { this.mouseMove = deltas; }
  updateMouse(coords: number[]) { this.mouseCoords = coords; }
  updatePointerCoords(coords: number[]) { this.pointerCoords = coords; }
  updatePointerCount(nbr: number) { this.nbrOfPointers = nbr; }

  updateScale(scale: number) {
    this.scale = scale;
    this.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
  }

  private compile(shader: WebGLShader, source: string) {
    const { gl } = this;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      console.error("Shader compile error:", gl.getShaderInfoLog(shader));
    }
  }

  test(source: string): string | null {
    const { gl } = this;
    const shader = gl.createShader(gl.FRAGMENT_SHADER)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    const result = gl.getShaderParameter(shader, gl.COMPILE_STATUS)
      ? null
      : gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    return result;
  }

  reset() {
    const { gl } = this;
    if (this.program && !gl.getProgramParameter(this.program, gl.DELETE_STATUS)) {
      if (this.vs) { gl.detachShader(this.program, this.vs); gl.deleteShader(this.vs); }
      if (this.fs) { gl.detachShader(this.program, this.fs); gl.deleteShader(this.fs); }
      gl.deleteProgram(this.program);
    }
  }

  /** Compiles and links the shaders. Returns false if the GPU can't run them. */
  setup(): boolean {
    const { gl } = this;
    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) return false;
    this.vs = vs;
    this.fs = fs;
    this.compile(this.vs, this.vertexSrc);
    this.compile(this.fs, this.shaderSource);
    this.program = gl.createProgram()!;
    gl.attachShader(this.program, this.vs);
    gl.attachShader(this.program, this.fs);
    gl.linkProgram(this.program);
    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(this.program));
      return false;
    }
    return true;
  }

  init() {
    const { gl } = this;
    const program = this.program!;
    this.buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(this.vertices), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, "position");
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    this.uniforms.resolution   = gl.getUniformLocation(program, "resolution");
    this.uniforms.time         = gl.getUniformLocation(program, "time");
    this.uniforms.move         = gl.getUniformLocation(program, "move");
    this.uniforms.touch        = gl.getUniformLocation(program, "touch");
    this.uniforms.pointerCount = gl.getUniformLocation(program, "pointerCount");
    this.uniforms.pointers     = gl.getUniformLocation(program, "pointers");
  }

  render(now = 0) {
    const { gl } = this;
    const program = this.program;
    if (!program || gl.getProgramParameter(program, gl.DELETE_STATUS)) return;
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.buffer);
    gl.uniform2f(this.uniforms.resolution, this.canvas.width, this.canvas.height);
    gl.uniform1f(this.uniforms.time, now * 1e-3);
    gl.uniform2f(this.uniforms.move, this.mouseMove[0], this.mouseMove[1]);
    gl.uniform2f(this.uniforms.touch, this.mouseCoords[0], this.mouseCoords[1]);
    gl.uniform1i(this.uniforms.pointerCount, this.nbrOfPointers);
    gl.uniform2fv(this.uniforms.pointers, this.pointerCoords);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
}

// ─── Pointer handler ─────────────────────────────────────────────────────────

class PointerHandler {
  private scale: number;
  private active = false;
  private pointers = new Map<number, number[]>();
  private lastCoords = [0, 0];
  private moves = [0, 0];

  constructor(element: HTMLCanvasElement, scale: number) {
    this.scale = scale;

    const map = (el: HTMLCanvasElement, s: number, x: number, y: number) =>
      [x * s, el.height - y * s];

    element.addEventListener("pointerdown", (e) => {
      this.active = true;
      this.pointers.set(e.pointerId, map(element, this.scale, e.clientX, e.clientY));
    });

    element.addEventListener("pointerup", (e) => {
      if (this.count === 1) this.lastCoords = this.first;
      this.pointers.delete(e.pointerId);
      this.active = this.pointers.size > 0;
    });

    element.addEventListener("pointerleave", (e) => {
      if (this.count === 1) this.lastCoords = this.first;
      this.pointers.delete(e.pointerId);
      this.active = this.pointers.size > 0;
    });

    element.addEventListener("pointermove", (e) => {
      if (!this.active) return;
      this.lastCoords = [e.clientX, e.clientY];
      this.pointers.set(e.pointerId, map(element, this.scale, e.clientX, e.clientY));
      this.moves = [this.moves[0] + e.movementX, this.moves[1] + e.movementY];
    });
  }

  get count() { return this.pointers.size; }
  get move() { return this.moves; }
  get coords(): number[] {
    return this.pointers.size > 0
      ? Array.from(this.pointers.values()).flat()
      : [0, 0];
  }
  get first(): number[] {
    return this.pointers.values().next().value ?? this.lastCoords;
  }
}

// ─── Hook ────────────────────────────────────────────────────────────────────

/**
 * Runs the WebGL2 shader on desktop. Returns `failed: true` when WebGL2 is unavailable
 * (disabled, blocklisted GPU, old browser), the shaders can't compile, or the context is
 * lost; the hero then shows the static gradient instead. Content never depends on it.
 */
function useShaderBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const rafRef = useRef<number | null>(null);
  const rendererRef = useRef<WebGLRenderer | null>(null);
  const pointersRef = useRef<PointerHandler | null>(null);
  const lastFrameRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || window.innerWidth < 768) return;

    const dpr = Math.max(1, 0.5 * window.devicePixelRatio);

    const resize = () => {
      const vv = window.visualViewport;
      const w = Math.round((vv ? vv.width : window.innerWidth) * dpr);
      const h = Math.round((vv ? vv.height : window.innerHeight) * dpr);
      if (canvas.width === w && canvas.height === h) return;
      canvas.width = w;
      canvas.height = h;
      rendererRef.current?.updateScale(dpr);
    };

    const loop = (now: number) => {
      rafRef.current = requestAnimationFrame(loop);
      if (now - lastFrameRef.current < 32) return;
      lastFrameRef.current = now;
      const r = rendererRef.current;
      const p = pointersRef.current;
      if (!r || !p) return;
      r.updateMouse(p.first);
      r.updatePointerCount(p.count);
      r.updatePointerCoords(p.coords);
      r.updateMove(p.move);
      r.render(now);
    };

    let gl: WebGL2RenderingContext | null = null;
    try {
      gl = canvas.getContext("webgl2");
    } catch {
      gl = null;
    }
    if (!gl) {
      setFailed(true);
      return;
    }

    const renderer = new WebGLRenderer(canvas, gl, dpr);
    let ready = false;
    try {
      ready = renderer.setup();
      if (ready) renderer.init();
    } catch (err) {
      console.error("Shader background unavailable:", err);
      ready = false;
    }
    if (!ready) {
      renderer.reset();
      setFailed(true);
      return;
    }

    rendererRef.current = renderer;
    pointersRef.current = new PointerHandler(canvas, dpr);
    resize();
    rafRef.current = requestAnimationFrame(loop);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      rendererRef.current = null;
      setFailed(true);
    };

    canvas.addEventListener("webglcontextlost", onContextLost);
    window.addEventListener("resize", resize);
    window.visualViewport?.addEventListener("resize", resize);
    return () => {
      canvas.removeEventListener("webglcontextlost", onContextLost);
      window.removeEventListener("resize", resize);
      window.visualViewport?.removeEventListener("resize", resize);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rendererRef.current?.reset();
    };
  }, []);

  return { canvasRef, failed };
}

// ─── Component ───────────────────────────────────────────────────────────────

const AnimatedShaderHero: React.FC<HeroProps> = ({
  greeting,
  trustBadge,
  headline,
  subtitle,
  buttons,
  className = "",
}) => {
  const { canvasRef, failed: shaderFailed } = useShaderBackground();

  return (
    <div id="hero" className={`relative w-full min-h-[100svh] ${className}`}>
      {/* Desktop: WebGL shader animation */}
      <canvas
        ref={canvasRef}
        className={`${shaderFailed ? "hidden" : "hidden md:block"} fixed inset-0 w-full h-full touch-none`}
        style={{ zIndex: -1 }}
      />
      {/* Mobile, or desktop without WebGL2: animated gradient background */}
      <div
        className={`${shaderFailed ? "" : "md:hidden "}fixed inset-0 animate-gradient-bg`}
        style={{ zIndex: -1, background: "linear-gradient(-45deg, #090909, #1a0800, #000d1a, #0d0018, #150a00)" }}
      />

      {/* Radial dark overlay to keep text readable regardless of animation position */}
      <div
        className="absolute inset-0 z-[5] pointer-events-none"
        style={{ background: "radial-gradient(ellipse 80% 60% at 50% 45%, rgba(0,0,0,0.45) 0%, transparent 75%)" }}
      />

      <div className="absolute inset-0 z-10 flex flex-col items-center justify-center text-white pt-16 lg:pt-0">
        {trustBadge && (
          <div className="mb-8 animate-fade-in-down">
            <div className="flex items-center gap-2 px-6 py-3 bg-orange-500/10 backdrop-blur-md border border-orange-300/30 rounded-full text-sm">
              {trustBadge.icons && (
                <div className="flex">
                  {trustBadge.icons.map((icon, i) => (
                    <span key={i} className="text-yellow-300">{icon}</span>
                  ))}
                </div>
              )}
              <span className="text-orange-100">{trustBadge.text}</span>
            </div>
          </div>
        )}

        <div className="text-center space-y-4 sm:space-y-6 max-w-5xl mx-auto px-4">
          <div className="space-y-1 sm:space-y-2">
            {greeting && (
              <p className="text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent animate-fade-in-up animation-delay-100 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {greeting}
              </p>
            )}
            <h1 className="text-4xl sm:text-5xl md:text-7xl lg:text-8xl font-bold bg-[linear-gradient(to_right,white,#fb923c,#3b82f6,#22c55e)] bg-clip-text text-transparent animate-fade-in-up animation-delay-200 drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
              {headline.line1}
            </h1>
            {headline.line2Texts ? (
              <div className="h-10 sm:h-14 md:h-20 lg:h-24 animate-fade-in-up animation-delay-400 overflow-hidden">
                <MobileTextCycler
                  texts={headline.line2Texts}
                  className="md:hidden flex items-center justify-center h-full text-2xl sm:text-4xl font-bold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
                />
                <div className="hidden md:block h-full">
                  <GooeyText
                    texts={headline.line2Texts}
                    morphTime={1}
                    cooldownTime={2.5}
                    centered
                    className="h-full drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]"
                    textClassName="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-500 to-yellow-500 bg-clip-text text-transparent"
                  />
                </div>
              </div>
            ) : (
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold bg-gradient-to-r from-yellow-300 via-orange-400 to-red-400 bg-clip-text text-transparent animate-fade-in-up animation-delay-400 drop-shadow-[0_2px_8px_rgba(0,0,0,0.85)]">
                {headline.line2}
              </h1>
            )}
          </div>

          <div className="max-w-3xl mx-auto animate-fade-in-up animation-delay-600">
            <p className="text-sm sm:text-base md:text-xl lg:text-2xl text-orange-100/90 font-light leading-relaxed px-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              {subtitle}
            </p>
          </div>

          {buttons && (
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mt-6 sm:mt-10 animate-fade-in-up animation-delay-800">
              {buttons.primary && (
                buttons.primary.href ? (
                  <a
                    href={buttons.primary.href}
                    className="px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black rounded-full font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/25 will-change-transform"
                  >
                    {buttons.primary.text}
                  </a>
                ) : (
                  <button
                    onClick={buttons.primary.onClick}
                    className="px-6 py-3 sm:px-8 sm:py-4 bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600 text-black rounded-full font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-orange-500/25"
                  >
                    {buttons.primary.text}
                  </button>
                )
              )}
              {buttons.secondary && (
                buttons.secondary.href ? (
                  <a
                    href={buttons.secondary.href}
                    className="px-6 py-3 sm:px-8 sm:py-4 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-300/30 hover:border-orange-300/50 text-orange-100 rounded-full font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 backdrop-blur-sm will-change-transform"
                  >
                    {buttons.secondary.text}
                  </a>
                ) : (
                  <button
                    onClick={buttons.secondary.onClick}
                    className="px-6 py-3 sm:px-8 sm:py-4 bg-orange-500/10 hover:bg-orange-500/20 border border-orange-300/30 hover:border-orange-300/50 text-orange-100 rounded-full font-semibold text-base sm:text-lg transition-all duration-300 hover:scale-105 backdrop-blur-sm"
                  >
                    {buttons.secondary.text}
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AnimatedShaderHero;
