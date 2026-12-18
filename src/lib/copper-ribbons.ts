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
uniform vec2 r; uniform float t; uniform vec3 lo; uniform vec3 acc; uniform vec3 hi; uniform vec2 ptr; uniform float phone; uniform float day;
vec2 look; vec2 near;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
mat2 spin(float a){float c=cos(a),s=sin(a);return mat2(c,s,-s,c);}
// One strip of sheet metal. depth: 0 far, 1 near. Near strips move more with the pointer and throw shade on
// the ones behind. The strip turns along its length, so its width, its lit side and its reflections change together.
void strip(inout vec3 col,inout float a,vec2 p,float depth,float mid,float amp,float freq,float phase,float size,float twist){
  p-=look*(.015+.075*depth);
  float s1=p.x*freq+phase+t*.11, s2=p.x*freq*1.9-t*.07+phase*2.3;
  float y=mid+amp*sin(s1)+amp*.22*sin(s2);
  float slope=amp*freq*cos(s1)+amp*.42*freq*cos(s2);
  float reach=exp(-(p.x-near.x)*(p.x-near.x)*7.);
  y+=reach*clamp(near.y-y,-.35,.35)*.22*depth;
  float turn=p.x*twist+phase*1.7+t*.09+look.x*.35*depth;
  float c=cos(turn), side=c<0.?-1.:1.;
  float w=size*(.05+.95*abs(c));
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
  float brush=n(vec2(p.x*2.5+phase*9.,v*46.))*.6+n(vec2(p.x*7.,v*120.+phase))*.4-.5;
  vec3 metal=mix(lo*mix(1.,1.35,day),acc,clamp(mix(.1,.22,day)+fill*.7+lampA*.5+brush*.11,0.,1.));
  metal=mix(metal,hi,clamp(lampA*lampA*.7+lampB*.62,0.,1.)*(1.+brush*.35));
  metal*=side<0.?mix(.78,.84,day):1.;
  metal*=1.-mix(.45,.28,day)*v*v*(1.-lampA);
  // Cut edge: a thin line of light on the upper rim, dark on the lower one.
  float rim=smoothstep(1.-max(.022,3.*px/w),1.,abs(v));
  metal=mix(metal,v>0.?mix(acc,hi,.55+.45*fill):lo*.4,rim*.75);
  metal*=mix(mix(.5,1.08,depth),1.,day);
  col=mix(col,metal,cover); a=mix(a,1.,cover);
}
void main(){
  vec2 uv=gl_FragCoord.xy/r;
  look=(ptr-.5)*vec2(1.,.7);
  // Desktop sweeps up from behind the headline. Phones get an upright sweep that opens below the buttons.
  vec2 at=mix(vec2(.60,.50),vec2(.74,.22),phone);
  mat2 m=spin(mix(-.30,-.86,phone));
  vec2 size=vec2(r.x/r.y,1.)*mix(1.,1.75,phone);
  vec2 p=m*((uv-at)*size); near=m*((ptr-at)*size);
  vec3 col=vec3(0.); float a=0.;
  strip(col,a,p,.0,.23,.10,1.5,.6,.10,1.9);
  strip(col,a,p,.35,-.20,.13,1.3,2.5,.13,1.7);
  strip(col,a,p,.7,.10,.15,1.45,4.3,.17,1.45);
  strip(col,a,p,1.,-.04,.12,1.75,.4,.21,1.25);
  float shown=mix(
    smoothstep(.04,.62,uv.x-.2*(1.-smoothstep(.1,.5,uv.y)))*smoothstep(0.,.16,uv.y)*(1.-.75*smoothstep(.84,1.,uv.y)),
    smoothstep(0.,.10,uv.y)*(1.-smoothstep(.2,.48,uv.y-.24*uv.x)),
    phone);
  // Premultiplied: transparent pixels carry no colour. Some browser and GPU combinations add it anyway,
  // which showed as a solid copper box.
  gl_FragColor=vec4(min(col,vec3(a)),a)*shown;
}
`;

/** A composed frame, used as the starting point and as the still image when motion is off. */
const START_SECONDS = 6;

/** Large and high-resolution screens draw fewer pixels than they show. The metal is soft enough that it doesn't. */
const MAX_PIXELS = 1_400_000;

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

  let uniforms: Record<'r' | 't' | 'lo' | 'acc' | 'hi' | 'ptr' | 'phone' | 'day', WebGLUniformLocation | null>;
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
    uniforms = { r: at('r'), t: at('t'), lo: at('lo'), acc: at('acc'), hi: at('hi'), ptr: at('ptr'), phone: at('phone'), day: at('day') };
    return true;
  };

  const root = document.documentElement;
  const small = matchMedia('(max-width: 63.99rem)').matches;
  const frameMs = 1000 / (small ? 20 : 30);
  const detail = Math.min(window.devicePixelRatio || 1, 1.5) * (small ? 0.6 : 0.85);

  let colors = { lo: [0, 0, 0], acc: [0, 0, 0], hi: [0, 0, 0], day: 0 };
  const readColors = () => {
    const css = getComputedStyle(root);
    const rgb = (token: string) => css.getPropertyValue(token).split(',').map((v) => parseFloat(v) / 255);
    colors = { lo: rgb('--graphic-lo'), acc: rgb('--graphic-accent'), hi: rgb('--graphic-hi'), day: rgb('--graphic-base')[0] > 0.5 ? 1 : 0 };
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
    gl.uniform1f(uniforms.day, colors.day);
    gl.uniform1f(uniforms.phone, canvas.height > canvas.width ? 1 : 0);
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
    const scale = Math.min(detail, Math.sqrt(MAX_PIXELS / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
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
