/*
  Copper ribbons: the homepage hero's environment, four large strips of sheet metal at different depths
  (docs/portfolio-2/hero-3.md). Grew out of Concept D.
  Original shader written for this project. Plain WebGL 1, no library.
*/
const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 r; uniform float t; uniform vec3 lo; uniform vec3 acc; uniform vec3 hi; uniform vec2 ptr; uniform vec2 tip; uniform float on; uniform float phone; uniform float day;
vec2 look; vec2 near; vec2 wake; float glow;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// One strip of sheet metal. depth: 0 far, 1 near. Near strips move more with the pointer and throw shade on
// the ones behind. The strips bend towards the pointer, and a quick movement (wake) tugs them and sends a ripple along. The strip turns along its length, so its width, its lit side and its reflections change together.
void strip(inout vec3 col,inout float a,vec2 p,float depth,float mid,float amp,float freq,float phase,float size,float twist){
  p-=look*(.015+.075*depth);
  float s1=p.x*freq+phase+t*.11, s2=p.x*freq*1.9-t*.07+phase*2.3;
  float y=mid+amp*sin(s1)+amp*.22*sin(s2);
  float slope=amp*freq*cos(s1)+amp*.42*freq*cos(s2);
  float dx=p.x-near.x, reach=exp(-dx*dx*7.), loose=.35+.65*depth;
  float pull=clamp(near.y-y,-.35,.35)*(.22*depth+.11*on*loose)+wake.y*.2*loose;
  float ripple=min(length(wake),.4)*.045*loose*exp(-dx*dx*2.5);
  y+=reach*pull+ripple*sin(dx*13.-t*5.);
  slope+=-14.*dx*reach*pull+ripple*13.*cos(dx*13.-t*5.);
  float turn=p.x*twist+phase*1.7+t*.09+look.x*.35*depth+reach*(wake.x*.9+on*look.y*.33)*loose;
  // Where the strip is seen edge-on, its two sides meet softly. A hard switch left a jagged notch there.
  float c=cos(turn), side=sin(1.5708*clamp(c*2.2,-1.,1.)), back=.5-.5*side;
  float w=size*(.02+.98*sqrt(c*c+.004));
  float d=(p.y-y)/sqrt(1.+slope*slope), v=d/w;
  // Shade falls below and behind the strip.
  col*=1.-mix(.72,.42,day)*depth*(1.-smoothstep(w*.8,w+.11,abs(d+.035)));
  float px=1./r.y, soft=(1.4*px+.012*(1.-depth)*(1.-depth))/w;
  // By day, distance is haze: far strips let the page through. By night they fall into shadow (below).
  float cover=(1.-smoothstep(1.-soft,1.+soft,abs(v)))*mix(1.,.42+.58*depth,day);
  if(cover<=0.)return;
  // The sheet is bowed across its width, so a reflection slides over it instead of filling it.
  float angle=turn+v*1.05*side+slope*.5;
  float lampA=pow(.5+.5*cos(angle*2.-.9+look.x*1.2),9.);
  float lampB=pow(.5+.5*cos(angle*2.+1.5),34.);
  float fill=.5+.5*sin(angle*1.6+phase+p.x*.8);
  // Brushed lines finer than a pixel would flicker, so they fade out where the strip is narrow.
  float fine=px/w;
  float brush=(n(vec2(p.x*2.5+phase*9.,v*46.))-.5)*.6*(1.-smoothstep(.3,.9,fine*46.))+(n(vec2(p.x*7.,v*120.+phase))-.5)*.4*(1.-smoothstep(.3,.9,fine*120.));
  vec3 metal=mix(lo*mix(1.,1.35,day),acc,clamp(mix(.1,.22,day)+fill*.7+lampA*.5+brush*.11,0.,1.));
  metal=mix(metal,hi,clamp(lampA*lampA*.7+lampB*.62,0.,1.)*(1.+brush*.35));
  metal*=1.-back*mix(.22,.16,day);
  metal*=1.-mix(.45,.28,day)*v*v*(1.-lampA);
  // Cut edge: a thin line of light on the upper rim, dark on the lower one.
  float rim=smoothstep(1.-max(.022,3.*px/w),1.,abs(v));
  metal=mix(metal,v>0.?mix(acc,hi,.55+.45*fill):lo*.4,rim*.75);
  metal*=mix(mix(.5,1.08,depth),1.,day);
  // The metal catches light where the pointer is.
  metal=mix(metal*(1.+glow*.27),hi,glow*(.04+.22*lampA+.09*fill));
  col=mix(col,metal,cover); a=mix(a,1.,cover);
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  look=(ptr-.5)*vec2(1.,.7);
  // Desktop sweeps up from behind the headline. Phones (Phase 06): a steep sweep through the headline, so the metal is
  // there from the first screen; the page puts a soft shade behind the letters (site.css).
  vec2 at=mix(vec2(.60,.50),vec2(.64,.60),phone);
  mat2 m=spin(mix(-.30,-1.02,phone));
  vec2 size=vec2(r.x/r.y,1.)*mix(1.,1.45,phone);
  vec2 p=m*((uv-at)*size); near=m*((ptr-at)*size);
  wake=clamp(m*((tip-ptr)*size),-.5,.5);
  vec2 away=(uv-tip)*size; glow=on*exp(-dot(away,away)*9.);
  vec3 col=vec3(0.); float a=0.;
  strip(col,a,p,.0,.23,.10,1.5,.6,.10,1.9);
  strip(col,a,p,.35,-.20,.13,1.3,2.5,.13,1.7);
  strip(col,a,p,.7,.10,.15,1.45,4.3,.17,1.45);
  strip(col,a,p,1.,-.04,.12,1.75,.4,.21,1.25);
  float shown=mix(
    smoothstep(.04,.62,uv.x-.2*(1.-smoothstep(.1,.5,uv.y)))*smoothstep(0.,.16,uv.y)*(1.-.75*smoothstep(.84,1.,uv.y)),
    // Fades out behind the header (the top tenth), so the name and Menu always read over it.
    smoothstep(0.,.12,uv.y)*(1.-.94*smoothstep(.78,.92,uv.y)),
    phone);
  // Premultiplied: transparent pixels carry no colour. Some browser and GPU combinations add it anyway,
  // which showed as a solid copper box.
  // A grain finer than one color step keeps the dark gradients from showing bands.
  col+=(h(gl_FragCoord.xy)-.5)/255.*a;
  gl_FragColor=vec4(clamp(col,0.,a),a)*shown;
}
`;

/** A composed frame, used as the starting point and as the still image when motion is off. */
const START_SECONDS = 6;

/**
 * How sharp it draws: a share of the screen's own resolution (up to 2x) and a limit on the pixels.
 * It starts in the middle, goes to full detail once the computer has shown it keeps up, and steps down if it doesn't.
 * After a busy spell (a game, another page loading) it tries again, waiting longer each time.
 */
const DETAIL = [
  { share: 0.5, pixels: 700_000 },
  { share: 0.75, pixels: 1_400_000 },
  { share: 1, pixels: 7_000_000 },
];
const FULL = DETAIL.length - 1;
/** Time between drawn frames: most below KEEPS_UP allow more detail, a third above TOO_SLOW ask for less. */
const KEEPS_UP_MS = 21;
const TOO_SLOW_MS = 30;

/** How strongly a finger lights the copper, against 1 for a mouse: a touch is a quieter answer. */
const FINGER = 0.6;
/** Seconds the sheets take to follow the pointer. The light is quicker, and the gap between the two is the tug. */
const SHEET_DELAY = 0.36;
const LIGHT_DELAY = 0.12;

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

  let uniforms: Record<'r' | 't' | 'lo' | 'acc' | 'hi' | 'ptr' | 'tip' | 'on' | 'phone' | 'day', WebGLUniformLocation | null>;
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
    uniforms = { r: at('r'), t: at('t'), lo: at('lo'), acc: at('acc'), hi: at('hi'), ptr: at('ptr'), tip: at('tip'), on: at('on'), phone: at('phone'), day: at('day') };
    return true;
  };

  const root = document.documentElement;
  const small = matchMedia('(max-width: 63.99rem)').matches;
  // Draws on every screen refresh up to about 80 a second, or 40 on phones to save battery. Faster screens skip
  // a fixed number of refreshes, so the steps stay even.
  const frameMs = 1000 / (small ? 45 : 90);
  const keepsUpMs = small ? 36 : KEEPS_UP_MS;
  const tooSlowMs = small ? 50 : TOO_SLOW_MS;
  let level = paused ? FULL : 1; // A still picture is drawn once, so it can have full detail.

  let colors = { lo: [0, 0, 0], acc: [0, 0, 0], hi: [0, 0, 0], day: 0 };
  const readColors = () => {
    const css = getComputedStyle(root);
    const rgb = (token: string) => css.getPropertyValue(token).split(',').map((v) => parseFloat(v) / 255);
    colors = { lo: rgb('--graphic-lo'), acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi'), day: rgb('--graphic-base')[0] > 0.5 ? 1 : 0 };
  };

  let built = false;
  let seconds = START_SECONDS; // Advances only while drawing, so pausing freezes the picture in place.
  const sheet = [0.5, 0.5]; // Where the sheets think the pointer is.
  const light = [0.5, 0.5];
  // A mouse, or a finger resting on the copper. A finger lights it more softly (strength) and lets go when it lifts.
  let mouse: { x: number; y: number; strength: number } | null = null;
  let touch = 0; // 0 without a pointer, up to 1 with one.
  const draw = () => {
    if (!built) return;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uniforms.r, canvas.width, canvas.height);
    gl.uniform1f(uniforms.t, seconds);
    gl.uniform3fv(uniforms.lo, colors.lo);
    gl.uniform3fv(uniforms.acc, colors.acc);
    gl.uniform3fv(uniforms.hi, colors.hi);
    gl.uniform2f(uniforms.ptr, sheet[0], sheet[1]);
    gl.uniform2f(uniforms.tip, light[0], light[1]);
    gl.uniform1f(uniforms.on, touch);
    gl.uniform1f(uniforms.day, colors.day);
    gl.uniform1f(uniforms.phone, canvas.height > canvas.width ? 1 : 0);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.dataset.frame = String(Number(canvas.dataset.frame ?? 0) + 1); // Lets tests see whether it is moving.
    canvas.dataset.lit = touch.toFixed(2); // And how strongly a pointer or finger lights it.
  };

  let visible = true;
  let raf = 0;
  let last = 0;
  const loop = (now: number) => {
    raf = requestAnimationFrame(loop);
    const passed = now - last;
    if (passed < frameMs) return;
    const step = Math.min(passed, 100) / 1000;
    seconds += step;
    last = now;
    follow(step);
    judge(passed);
    draw();
  };
  /** Moves the sheets and the light towards the pointer, or back to the middle when it leaves. */
  const follow = (step: number) => {
    let to = [0.5, 0.5];
    if (mouse) {
      const box = canvas.getBoundingClientRect();
      const within = (v: number) => Math.min(1, Math.max(0, v));
      to = [within((mouse.x - box.left) / Math.max(1, box.width)), within(1 - (mouse.y - box.top) / Math.max(1, box.height))];
    }
    const ease = (delay: number) => 1 - Math.exp(-step / delay);
    touch += ((mouse ? mouse.strength : 0) - touch) * ease(SHEET_DELAY * 1.5);
    for (const i of [0, 1]) {
      sheet[i] += (to[i] - sheet[i]) * ease(SHEET_DELAY);
      light[i] += (to[i] - light[i]) * ease(LIGHT_DELAY);
    }
  };
  /** Counts quick and slow frames and picks the detail. Counting, so one hiccup while the page loads decides nothing. */
  let frames = 0;
  let quick = 0;
  let slow = 0;
  let calm = 0; // Rounds of 24 frames in a row that kept up.
  let calmNeeded = 1; // Grows with every step down, so the detail never goes back and forth.
  const restart = () => {
    frames = quick = slow = 0;
  };
  const judge = (passed: number) => {
    frames++;
    if (passed < keepsUpMs) quick++;
    if (passed > tooSlowMs) slow++;
    if (slow >= 8 && level > 0) {
      calm = 0;
      calmNeeded = Math.min(Math.max(20, calmNeeded * 2), 400); // About 6 seconds, then 12, up to 2 minutes.
      setLevel(level - 1);
    }
    if (frames < 24) return;
    calm = quick >= 20 ? calm + 1 : 0;
    if (calm >= calmNeeded && level < FULL) {
      calm = 0;
      setLevel(level + 1);
    }
    restart();
  };
  const setLevel = (next: number) => {
    level = next;
    restart();
    fit();
  };
  const fit = () => {
    const { share, pixels } = DETAIL[level];
    const scale = Math.min(Math.min(window.devicePixelRatio || 1, 2) * share, Math.sqrt(pixels / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * scale));
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * scale));
    canvas.dataset.detail = String(level); // Lets tests see it.
  };
  const schedule = () => {
    cancelAnimationFrame(raf);
    if (paused || !built || !visible || document.hidden) return;
    last = performance.now();
    restart();
    raf = requestAnimationFrame(loop);
  };

  const resize = new ResizeObserver(() => {
    fit();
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
    if (event.pointerType === 'mouse') mouse = { x: event.clientX, y: event.clientY, strength: 1 };
    else if (finger === event.pointerId) mouse = { x: event.clientX, y: event.clientY, strength: FINGER };
  };
  const onLeave = () => {
    mouse = null;
  };
  /*
    Touch (Phase 06). Listeners are passive and never cancel anything, so swipes, taps and links work as before. The light
    follows a finger only while it rests or moves slowly on the copper: once the browser takes the gesture as a scroll it
    sends pointercancel, and the light settles back. Nothing is tracked while the page scrolls.
  */
  let finger: number | null = null;
  const onDown = (event: PointerEvent) => {
    if (event.pointerType === 'mouse' || !event.isPrimary) return;
    const box = canvas.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) return;
    finger = event.pointerId;
    onPointer(event);
  };
  const onUp = (event: PointerEvent) => {
    if (event.pointerId !== finger) return;
    finger = null;
    mouse = null;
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
  window.addEventListener('pointerdown', onDown, { passive: true });
  for (const type of ['pointerup', 'pointercancel'] as const) window.addEventListener(type, onUp, { passive: true });
  root.addEventListener('pointerleave', onLeave);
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
      window.removeEventListener('pointerdown', onDown);
      for (const type of ['pointerup', 'pointercancel'] as const) window.removeEventListener(type, onUp);
      root.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', schedule);
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
    },
  };
}
