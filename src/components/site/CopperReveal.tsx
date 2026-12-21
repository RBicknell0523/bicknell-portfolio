import { cn } from '@/lib/utils';
import { COPPER_B, LETTER_R } from './BrandMark';

/*
  The Copper Reveal: the layer over the homepage on a first visit. Decorative, server-rendered, no client code.
  When it plays: lib/reveal-script.ts. How it moves and looks: styles/copper-reveal.css.
  Everything is drawn from the site's own logo paths and color tokens, so nothing has to download first.
*/

/**
 * A length of copper ribbon, drawn as strands that follow its edges, as the hero's shader does. The two edges draw
 * together and apart, which reads as a twist. The middle never leaves the center line by more than half the narrowest
 * width, so the ribbon always hides the straight edge of the cover it is attached to.
 */
const RIBBON = { width: 400, height: 1200, strands: 36, steps: 6 };
const { strands, whole } = (() => {
  const { width, height, strands: count, steps } = RIBBON;
  const edge = (side: -1 | 1, y: number) => {
    const turn = (y / height) * Math.PI * 2;
    return width / 2 + 26 * Math.sin(turn * 0.9 + 0.4) + side * (106 + 62 * Math.cos(turn * 1.05 + 0.9));
  };
  const line = (u: number, up = false) => {
    const at = (i: number) => {
      const y = (i / steps) * height;
      return [edge(-1, y) + (edge(1, y) - edge(-1, y)) * u, y];
    };
    const order = Array.from({ length: steps + 1 }, (_, i) => (up ? steps - i : i));
    return order
      .map((i, n) => {
        const [x, y] = at(i);
        if (n === 0) return `${Math.round(x)} ${Math.round(y)}`;
        // Smooth joins: each piece leaves and arrives along the line through its neighbours.
        const [px, py] = at(order[n - 1]);
        const slope = (k: number) => (at(Math.min(steps, k + 1))[0] - at(Math.max(0, k - 1))[0]) / (Math.min(steps, k + 1) - Math.max(0, k - 1)) / (height / steps);
        const third = (y - py) / 3;
        return `C${Math.round(px + slope(order[n - 1]) * third)} ${Math.round(py + third)} ${Math.round(x - slope(i) * third)} ${Math.round(y - third)} ${Math.round(x)} ${Math.round(y)}`;
      })
      .join('');
  };
  const far = line(1, true);
  const drawn = Array.from({ length: count }, (_, k) => {
    const u = (k + 0.5) / count;
    // Light across the ribbon: a broad copper body, one bright fold off center, a faint second one, dark at the edges.
    const fold = Math.exp(-(((u - 0.34) / 0.085) ** 2)) + 0.34 * Math.exp(-(((u - 0.8) / 0.05) ** 2));
    const body = Math.max(0, Math.sin(Math.PI * Math.min(1, u * 1.04))) ** 0.6 * (0.86 + 0.14 * Math.cos(u * 15));
    // Each strand reaches the far edge and the next one covers it, so no seams show between them.
    const copper = `color-mix(in srgb, rgb(var(--graphic-accent)) ${Math.round(body * 100)}%, rgb(var(--graphic-lo)))`;
    return { d: `M${line(k / count)}L${far}Z`, fill: `color-mix(in srgb, rgb(var(--graphic-hi)) ${Math.round(Math.min(0.95, fold) * 100)}%, ${copper})` };
  });
  return { strands: drawn, whole: `M${line(0)}L${far}Z` };
})();

function RibbonArt() {
  return (
    <svg width="0" height="0" className="absolute">
      <symbol id="reveal-ribbon" viewBox={`0 0 ${RIBBON.width} ${RIBBON.height}`} preserveAspectRatio="none">
        <linearGradient id="reveal-length" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="rgb(var(--graphic-lo))" stopOpacity=".75" />
          <stop offset=".24" stopColor="rgb(var(--graphic-lo))" stopOpacity="0" />
          <stop offset=".46" stopColor="rgb(var(--graphic-hi))" stopOpacity=".2" />
          <stop offset=".66" stopColor="rgb(var(--graphic-lo))" stopOpacity=".1" />
          <stop offset="1" stopColor="rgb(var(--graphic-lo))" stopOpacity=".8" />
        </linearGradient>
        {/* Without color-mix the attribute stands: one flat copper. */}
        {strands.map(({ d, fill }) => (
          <path key={d} d={d} fill="#b06a42" style={{ fill }} />
        ))}
        {/* Light along its length. */}
        <path d={whole} fill="url(#reveal-length)" />
      </symbol>
    </svg>
  );
}

function MarkArt() {
  return (
    <svg width="0" height="0" className="absolute">
      <defs>
        <clipPath id="reveal-letters" clipPathUnits="objectBoundingBox">
          <path clipRule="evenodd" transform="scale(.025)" d={LETTER_R} />
          <path clipRule="evenodd" transform="scale(.025)" d={COPPER_B} />
        </clipPath>
        <linearGradient id="reveal-letter" x1="0" y1="0" x2=".7" y2="1">
          <stop offset="0" stopColor="var(--reveal-letter-1)" />
          <stop offset=".45" stopColor="var(--reveal-letter-2)" />
          <stop offset=".58" stopColor="var(--reveal-letter-1)" />
          <stop offset="1" stopColor="var(--reveal-letter-3)" />
        </linearGradient>
        <linearGradient id="reveal-copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--cu-2)" />
          <stop offset=".3" stopColor="var(--cu-1)" />
          <stop offset=".46" stopColor="var(--cu-3)" />
          <stop offset=".62" stopColor="var(--cu-4)" />
          <stop offset="1" stopColor="var(--cu-1)" />
        </linearGradient>
        {/* A thin lit rim along the top left and a dark one along the bottom right give the letters thickness. */}
        <linearGradient id="reveal-rim" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".85" />
          <stop offset=".45" stopColor="#fff" stopOpacity="0" />
          <stop offset=".6" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </linearGradient>
        <clipPath id="reveal-inside">
          <path clipRule="evenodd" d={LETTER_R} />
          <path clipRule="evenodd" d={COPPER_B} />
        </clipPath>
        <symbol id="reveal-mark" viewBox="0 0 40 40">
          <g fillRule="evenodd">
            <path d={LETTER_R} fill="url(#reveal-letter)" />
            <path d={COPPER_B} fill="url(#reveal-copper)" />
          </g>
          <g clipPath="url(#reveal-inside)" fill="none" stroke="url(#reveal-rim)" strokeWidth=".7">
            <path d={LETTER_R} />
            <path d={COPPER_B} />
          </g>
        </symbol>
      </defs>
    </svg>
  );
}

/** The logo in the middle of the screen: letters, the dark that light clears from them, and the light itself. */
function Scene() {
  return (
    <div className="reveal-scene">
      <div className="reveal-mark">
        <div className="reveal-shadow" />
        <svg className="reveal-letters">
          <use href="#reveal-mark" />
        </svg>
        <div className="reveal-glint">
          <i />
        </div>
        <div className="reveal-dark">
          <i />
        </div>
      </div>
      <div className="reveal-air" />
    </div>
  );
}

/** A piece of the cover that slides away while the scene on it stays still, with copper along its edge. */
function Cover({ className }: { className: string }) {
  return (
    <div className={cn('reveal-cover', className)}>
      <div className="reveal-cut">
        <Scene />
      </div>
      <div className="reveal-ribbon">
        <svg preserveAspectRatio="none">
          <use href="#reveal-ribbon" />
        </svg>
      </div>
    </div>
  );
}

export function CopperReveal() {
  return (
    <div data-copper-reveal aria-hidden="true">
      <MarkArt />
      <RibbonArt />
      {/* A, Forged: the light splits the cover through the logo. */}
      <div className="reveal-a">
        <Cover className="reveal-left" />
        <Cover className="reveal-right" />
        <div className="reveal-seam">
          <i />
        </div>
      </div>
      {/* B, Flowing: one broad ribbon carries the cover away. */}
      <div className="reveal-b">
        <Cover className="reveal-flow" />
      </div>
    </div>
  );
}
