/*
  Copper ribbons: the Concept D hero background (docs/portfolio-2/concepts/d-editorial-engineering.html).
  Original shader written for this project. Plain WebGL 1, no library.
*/
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r; uniform float t; uniform float lt; uniform vec3 acc; uniform vec3 hi; uniform vec2 ptr;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
void main(){
  vec2 uv=gl_FragCoord.xy/r; float asp=r.x/r.y; vec2 p=vec2(uv.x*asp,uv.y);
  vec2 m=(ptr-.5)*.08; float col=0.; float spec=0.;
  for(int i=0;i<7;i++){ float fi=float(i);
    float y=.5+.18*sin(p.x*(1.1+fi*.17)+t*(.18+fi*.03)+fi*1.7)+.08*sin(p.x*3.1-t*.21+fi)+(n(vec2(p.x*1.4+fi,t*.08))-.5)*.22+m.y+(fi-3.)*.035;
    float w=.010+.018*(.5+.5*sin(fi*2.3+t*.2+p.x*1.7));
    float d=abs(uv.y-y);
    float band=1.-smoothstep(0.,w*3.5,d);
    float edge=1.-smoothstep(0.,w*.9,abs(d-w*.6));
    col+=band*(.10+.05*fi/7.); spec+=edge*(.5+.5*sin(p.x*6.+t*.6+fi))*.35;
  }
  float focus=smoothstep(0.,.55,uv.x)*(1.-smoothstep(.85,1.05,uv.x)*.6)*smoothstep(.02,.25,uv.y)*(1.-smoothstep(.75,1.,uv.y));
  col*=focus; spec*=focus;
  float s=clamp(spec*1.5,0.,1.);
  vec3 c=lt>.5? mix(acc,hi,pow(s,.7)) : mix(acc*.55,mix(acc*1.15,hi,.45),pow(s,.8))+hi*pow(s,6.)*.5;
  float a=lt>.5? clamp(col*1.1+spec*1.6,0.,1.)*.85 : clamp(col*2.+spec*1.3,0.,1.);
  // Premultiplied: transparent pixels carry no colour. Some browser and GPU combinations add it anyway,
  // which showed as a solid copper box.
  gl_FragColor=vec4(min(c,1.)*a,a);
}`;

/** A composed frame, used as the starting point and as the still image when motion is off. */
const START_SECONDS = 6;

type Options = {
  paused: boolean;
  /** true once the ribbons can draw, false when the shader fails or the WebGL context is lost. */
  onReady: (ready: boolean) => void;
};

export type Ribbons = { setPaused: (paused: boolean) => void; destroy: () => void };

/**
 * Starts the ribbons on a canvas, or returns null when WebGL is missing.
 * The shader compiles in the background where the browser allows it: asking for the result too early
 * freezes the page until it is done (27 to 131 ms measured on a desktop GPU).
 * Stops drawing while paused, off screen, or in a hidden tab.
 */
export function startRibbons(canvas: HTMLCanvasElement, { paused, onReady }: Options): Ribbons | null {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true, premultipliedAlpha: true, powerPreference: 'low-power' });
  if (!gl) return null;

  let uniforms: Record<'r' | 't' | 'lt' | 'acc' | 'hi' | 'ptr', WebGLUniformLocation | null>;
  let buildFrame = 0;
  const build = (done: (ok: boolean) => void) => {
    cancelAnimationFrame(buildFrame);
    const program = gl.createProgram();
    if (!program) return done(false);
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return done(false);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program); // Also fails when a shader did not compile.
    // Fetched per build: extensions from before a lost context stop answering (found in WebKit).
    const background = gl.getExtension('KHR_parallel_shader_compile');
    const check = () => {
      if (background && gl.getProgramParameter(program, background.COMPLETION_STATUS_KHR) === false && !gl.isContextLost()) {
        buildFrame = requestAnimationFrame(check);
        return;
      }
      done(finish(program));
    };
    check();
  };
  const finish = (program: WebGLProgram): boolean => {
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return false;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const at = (name: string) => gl.getUniformLocation(program, name);
    uniforms = { r: at('r'), t: at('t'), lt: at('lt'), acc: at('acc'), hi: at('hi'), ptr: at('ptr') };
    return true;
  };

  const root = document.documentElement;
  const small = matchMedia('(max-width: 63.99rem)').matches;
  const frameMs = 1000 / (small ? 20 : 30);
  const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (small ? 0.5 : 0.7);

  let colors = { acc: [0, 0, 0], hi: [0, 0, 0], light: false };
  const readColors = () => {
    const css = getComputedStyle(root);
    const rgb = (token: string) => css.getPropertyValue(token).split(',').map((v) => parseFloat(v) / 255);
    colors = { acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi'), light: root.dataset.theme === 'light' };
  };

  let built = false;
  let seconds = START_SECONDS; // Advances only while drawing, so pausing freezes the picture in place.
  const pointer = [0.5, 0.5];
  const target = [0.5, 0.5];
  const draw = () => {
    if (!built) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.r, canvas.width, canvas.height);
    gl.uniform1f(uniforms.t, seconds);
    gl.uniform1f(uniforms.lt, colors.light ? 1 : 0);
    gl.uniform3fv(uniforms.acc, colors.acc);
    gl.uniform3fv(uniforms.hi, colors.hi);
    gl.uniform2f(uniforms.ptr, pointer[0], pointer[1]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.dataset.frame = String(Number(canvas.dataset.frame ?? 0) + 1); // Lets tests see whether it is moving.
  };

  let visible = true;
  let raf = 0;
  let last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    if (now - last < frameMs) return;
    seconds += Math.min(now - last, 100) / 1000;
    last = now;
    pointer[0] += (target[0] - pointer[0]) * 0.06;
    pointer[1] += (target[1] - pointer[1]) * 0.06;
    draw();
  };
  const schedule = () => {
    cancelAnimationFrame(raf);
    if (paused || !built || !visible || document.hidden) return;
    last = performance.now();
    raf = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    draw();
  });
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
    schedule();
  });
  const theme = new MutationObserver(() => {
    readColors();
    draw();
  });
  const onPointer = (event: PointerEvent) => {
    if (event.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    target[0] = Math.min(1, Math.max(0, (event.clientX - box.left) / Math.max(1, box.width)));
    target[1] = Math.min(1, Math.max(0, 1 - (event.clientY - box.top) / Math.max(1, box.height)));
  };
  const onBuilt = (ok: boolean) => {
    built = ok;
    draw();
    schedule();
    onReady(ok);
  };
  const onLost = (event: Event) => {
    event.preventDefault(); // Allows the browser to restore it.
    cancelAnimationFrame(buildFrame);
    onBuilt(false);
  };
  const onRestored = () => build(onBuilt);

  readColors();
  resize.observe(canvas);
  visibility.observe(canvas);
  theme.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('pointermove', onPointer, { passive: true });
  document.addEventListener('visibilitychange', schedule);
  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);
  build(onBuilt);

  return {
    setPaused(next) {
      paused = next;
      schedule();
    },
    destroy() {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(buildFrame);
      resize.disconnect();
      visibility.disconnect();
      theme.disconnect();
      window.removeEventListener('pointermove', onPointer);
      document.removeEventListener('visibilitychange', schedule);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    },
  };
}
