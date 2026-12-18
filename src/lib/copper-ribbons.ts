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
uniform vec2 r; uniform float t; uniform vec3 lo; uniform vec3 acc; uniform vec3 hi; uniform vec2 ptr;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
// Five folded metal strips, drawn back to front. Each one twists along its length: where it turns edge-on
// it narrows to a fold, and the reflection follows the turn. Strips cover and shade the ones behind.
void main(){
  vec2 uv=gl_FragCoord.xy/r; float x=uv.x*r.x/r.y;
  vec3 col=vec3(0.); float a=0.;
  for(int i=0;i<5;i++){ float fi=float(i);
    float y=.5+(fi-2.)*.055+.17*sin(x*(1.1+fi*.19)+t*(.16+fi*.03)+fi*1.7)+.06*sin(x*2.7-t*.2+fi)+(ptr.y-.5)*(.03+.02*fi);
    float turn=x*(1.5+fi*.23)+fi*2.1+t*.13;
    float c=cos(turn);
    float w=.006+(.022+.009*fi)*abs(c);
    float v=(uv.y-y)/w;
    float soft=1.2/(w*r.y);
    float cover=1.-smoothstep(1.-soft,1.+soft,abs(v));
    col=mix(col,lo*.45*a,.6*(1.-smoothstep(w,w+.035,abs(uv.y-y))));
    float bend=turn+v*.75*(c<0.?-1.:1.)+(ptr.x-.5)*.5;
    float sheen=.5+.5*sin(bend*2.6+fi*1.3);
    float glint=pow(.5+.5*sin(bend*2.+x*.9+fi),18.);
    float grain=n(vec2(x*5.+fi*7.,v*9.))-.5;
    float rim=smoothstep(.78,.96,abs(v))*(.25+.45*sheen);
    vec3 metal=mix(lo,acc,clamp(sheen*sheen*.95+.08+grain*.16-.2*v*v,0.,1.))*(c<0.?.62:1.);
    metal=mix(metal,hi,clamp(glint*.95+rim,0.,1.));
    col=mix(col,metal,cover); a=mix(a,1.,cover);
  }
  float focus=smoothstep(.02,.5,uv.x)*smoothstep(0.,.14,uv.y)*(1.-smoothstep(.86,1.,uv.y));
  // Premultiplied: transparent pixels carry no colour. Some browser and GPU combinations add it anyway,
  // which showed as a solid copper box.
  gl_FragColor=vec4(min(col,vec3(a)),a)*focus;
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

  let uniforms: Record<'r' | 't' | 'lo' | 'acc' | 'hi' | 'ptr', WebGLUniformLocation | null>;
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
    uniforms = { r: at('r'), t: at('t'), lo: at('lo'), acc: at('acc'), hi: at('hi'), ptr: at('ptr') };
    return true;
  };

  const root = document.documentElement;
  const small = matchMedia('(max-width: 63.99rem)').matches;
  const frameMs = 1000 / (small ? 20 : 30);
  const scale = Math.min(window.devicePixelRatio || 1, 1.5) * (small ? 0.6 : 0.85);

  let colors = { lo: [0, 0, 0], acc: [0, 0, 0], hi: [0, 0, 0] };
  const readColors = () => {
    const css = getComputedStyle(root);
    const rgb = (token: string) => css.getPropertyValue(token).split(',').map((v) => parseFloat(v) / 255);
    colors = { lo: rgb('--graphic-lo'), acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi') };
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
    gl.uniform3fv(uniforms.lo, colors.lo);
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
