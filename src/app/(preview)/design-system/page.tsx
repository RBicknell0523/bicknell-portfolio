import { notFound } from 'next/navigation';
import { Container } from '@/components/layout/Container';
import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { StickyHeaderOffset } from '@/components/layout/StickyHeaderOffset';
import { KeywordRotator } from '@/components/motion/KeywordRotator';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { PauseMotionButton } from '@/components/ui/pause-motion-button';
import { Textarea } from '@/components/ui/textarea';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { TokenSwatch } from './TokenSwatch';

const TOKENS = [
  { token: '--card', name: 'Surface', use: 'Raised sections and cards', min: 0, kind: 'fill' as const },
  { token: '--muted', name: 'Elevated', use: 'Inputs, chips, nested panels', min: 0, kind: 'fill' as const },
  { token: '--foreground', name: 'Text', use: 'Headings and body copy', min: 4.5 },
  { token: '--muted-foreground', name: 'Muted text', use: 'Supporting copy and labels', min: 4.5 },
  { token: '--primary', name: 'Copper', use: 'Links, active states, accents', min: 4.5 },
  { token: '--input', name: 'Control border', use: 'Inputs and outline buttons', min: 3 },
  { token: '--border', name: 'Decorative border', use: 'Dividers only, never controls', min: 0, kind: 'decorative' as const },
  { token: '--ring', name: 'Focus ring', use: 'Keyboard focus outline', min: 3 },
  { token: '--status', name: 'Status', use: 'Pending and to-confirm notes', min: 4.5 },
  { token: '--destructive', name: 'Error', use: 'Form errors', min: 4.5 },
];

const TYPE = [
  { role: 'Hero', spec: 'Big Shoulders, 800, 40 to 112px', className: 'font-display text-hero font-extrabold uppercase', sample: 'Engineering digital experiences' },
  { role: 'Section title', spec: 'Big Shoulders, 800, 32 to 72px', className: 'font-display text-section font-extrabold uppercase', sample: 'Selected work' },
  { role: 'Project title', spec: 'Big Shoulders, 800, 24 to 44px', className: 'font-display text-project font-extrabold uppercase', sample: 'Warriors Blood Coffee' },
  { role: 'Body', spec: 'Inter, 400, 16 to 18px', className: 'max-w-[62ch] text-body', sample: 'I design and develop modern web applications that bring together thoughtful interfaces, maintainable architecture, and meaningful functionality.' },
  { role: 'Metadata', spec: 'IBM Plex Mono, 400, 13px', className: 'font-mono text-meta text-muted-foreground', sample: 'Team project, website' },
];

const MOTION = [
  { name: 'Micro', value: '180ms', use: 'Buttons, links, focus' },
  { name: 'Component', value: '380ms', use: 'Navigation, toggles, markers' },
  { name: 'Keyword', value: '600ms', use: 'Hero keyword swap' },
  { name: 'Section', value: '700ms', use: 'Masked heading reveals' },
  { name: 'Image', value: '900ms', use: 'Project media reveals' },
  { name: 'Theme', value: '320ms', use: 'Colour change between themes' },
  { name: 'Arrive easing', value: 'cubic-bezier(.16, 1, .3, 1)', use: 'Anything entering' },
  { name: 'State easing', value: 'cubic-bezier(.65, 0, .35, 1)', use: 'Toggles and swaps' },
];

function ThemePanel({ theme }: { theme: 'dark' | 'light' }) {
  return (
    <div data-theme={theme} className="rounded-lg border border-border bg-background p-5 text-foreground md:p-6">
      <p className="font-display text-2xl font-extrabold uppercase">{theme === 'dark' ? 'Dark, obsidian' : 'Light, paper'}</p>
      <p className="mt-1 text-sm text-muted-foreground">Contrast measured against this panel&apos;s background.</p>
      <div className="metal-sheen mt-4 h-3 rounded-full" style={{ background: 'var(--metal)', backgroundSize: '220% 100%' }} aria-hidden="true" />
      <p className="mt-2 font-mono text-meta text-muted-foreground">Copper ramp, used for metal text, buttons and rules</p>
      <ul className="mt-4">
        {TOKENS.map((t) => (
          <TokenSwatch key={t.token} {...t} />
        ))}
      </ul>
    </div>
  );
}

export default function DesignSystemPage() {
  // Release safeguard (R7): the preview exists only in builds made with ENABLE_DESIGN_PREVIEW=1
  // (local and preview deployments). Production builds render a static 404 for this route.
  if (process.env.ENABLE_DESIGN_PREVIEW !== '1') notFound();
  return (
    <>
      {/* Sticky only where it costs little height: md and up, and not on short (zoomed) viewports.
          StickyHeaderOffset keeps scroll padding equal to its measured height, so focus and
          anchors land below it however it wraps (design-system.css holds the no-JS default). */}
      <StickyHeaderOffset />
      <header data-sticky-header className="z-10 border-b border-border bg-background/90 backdrop-blur md:[@media(min-height:32rem)]:sticky md:[@media(min-height:32rem)]:top-0">
        <Container className="flex min-h-16 flex-wrap items-center justify-between gap-3 py-2">
          <p className="font-semibold">
            Portfolio 2.0 design system
            <span className="hidden font-mono text-meta font-normal text-muted-foreground sm:block">Phase 02 preview, not linked from the live site</span>
          </p>
          <div className="flex flex-wrap gap-2">
            <ThemeToggle />
            <PauseMotionButton />
          </div>
        </Container>
      </header>

      <main id="main">
        {/* Hero specimen: entrance choreography and the copper keyword */}
        <section aria-labelledby="hero-h" className="py-section">
          <Container>
            <p data-enter className="mb-6 font-mono text-meta text-muted-foreground" style={{ '--d': '220ms' } as React.CSSProperties}>
              Robert Bicknell, full-stack developer
            </p>
            <h1 id="hero-h" data-enter="rise" className="font-display text-hero font-extrabold uppercase" style={{ '--d': '340ms' } as React.CSSProperties}>
              {/* One real copy of the text. Only the rotating words are decorative: they repeat the
                  sr-only list, so they are hidden from screen readers and excluded from selection. */}
              Engineering{' '}
              <br />
              digital experiences{' '}
              <br />
              with <span className="sr-only">purpose, precision, creativity and intention.</span>
              <KeywordRotator words={['purpose.', 'precision.', 'creativity.', 'intention.']} wordClassName="text-metal metal-sheen" />
            </h1>
            <p data-enter className="mt-8 max-w-[46ch] text-muted-foreground" style={{ '--d': '700ms' } as React.CSSProperties}>
              Hero copy is still pending approval. This block only demonstrates type, entrance timing and the keyword treatment.
            </p>
            <div data-enter className="mt-8 flex flex-wrap gap-3" style={{ '--d': '850ms' } as React.CSSProperties}>
              <Button variant="metal" size="lg">Primary action</Button>
              <Button variant="outline" size="lg">Secondary action</Button>
            </div>
          </Container>
        </section>

        <Section id="colour" labelledBy="colour-h" tone="glass">
          <SectionHead id="colour-h" lines={['Colour']} intro="Every token in both themes. Values and contrast are read live from the stylesheet." />
          <div className="grid gap-6 lg:grid-cols-2">
            <ThemePanel theme="dark" />
            <ThemePanel theme="light" />
          </div>
        </Section>

        <Section id="type" labelledBy="type-h">
          <SectionHead id="type-h" lines={['Typography']} intro="Three families, loaded with next/font. Sizes scale fluidly between the mobile and desktop values." />
          <ul>
            {TYPE.map((t) => (
              <li key={t.role} className="grid gap-3 border-t border-border py-6 lg:grid-cols-[14rem_1fr] lg:gap-8">
                <div>
                  <p className="font-semibold">{t.role}</p>
                  <p className="font-mono text-meta text-muted-foreground">{t.spec}</p>
                </div>
                <p className={t.className}>{t.sample}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="controls" labelledBy="controls-h" tone="surface">
          <SectionHead id="controls-h" lines={['Copper and', 'controls']} intro="Metal is reserved for a few places: the hero keyword, primary buttons, the monogram, section rules and active markers." />
          <div className="grid gap-10 lg:grid-cols-2">
            <div>
              <h3 className="font-semibold">Buttons</h3>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button variant="metal">Copper</Button>
                <Button>Solid</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="link">Text link</Button>
              </div>
              <h3 className="mt-10 font-semibold">Metal text</h3>
              <p className="mt-2 font-display text-section font-extrabold uppercase">
                <span className="text-metal metal-sheen">Precision.</span>
              </p>
              <h3 className="mt-10 font-semibold">Badges</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                <Badge>React</Badge>
                <Badge variant="secondary">Next.js</Badge>
                <Badge variant="outline">TypeScript</Badge>
              </div>
            </div>
            <form className="grid max-w-md content-start gap-5" aria-label="Form control examples">
              <h3 className="font-semibold">Form controls</h3>
              <div className="grid gap-2">
                <Label htmlFor="ds-name">Name</Label>
                <Input id="ds-name" placeholder="e.g. Jordan A. Rivera" autoComplete="off" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="ds-message">Message</Label>
                <Textarea id="ds-message" placeholder="What would you like to build?" rows={4} />
              </div>
            </form>
          </div>
        </Section>

        <Section id="motion" labelledBy="motion-h">
          <SectionHead id="motion-h" lines={['Motion']} intro="One-time reveals on scroll. Content is visible without JavaScript and stays static with reduced motion." />
          <div className="grid gap-10 lg:grid-cols-2">
            <dl className="grid grid-cols-[minmax(8rem,auto)_1fr] content-start gap-x-6">
              {MOTION.map((m) => (
                <div key={m.name} className="col-span-2 grid grid-cols-subgrid border-t border-border py-3">
                  <dt className="font-semibold">{m.name}</dt>
                  <dd>
                    <span className="font-mono text-meta">{m.value}</span>
                    <span className="block text-sm text-muted-foreground">{m.use}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="grid content-start gap-8">
              <div>
                <h3 className="font-semibold">Masked heading</h3>
                <Reveal as="p" variant="mask" className="mt-3 font-display text-project font-extrabold uppercase">
                  <MaskLines lines={['Discipline,', 'carried forward']} />
                </Reveal>
              </div>
              <div>
                <h3 className="font-semibold">Media reveal</h3>
                <Reveal variant="clip" className="mt-3">
                  <div className="relative aspect-[16/10] overflow-hidden rounded-md border border-border bg-muted">
                    <div data-reveal-inner className="absolute inset-0 bg-[linear-gradient(135deg,transparent_49.6%,var(--border)_50%,transparent_50.4%),linear-gradient(45deg,transparent_49.6%,var(--border)_50%,transparent_50.4%)]" />
                    <span className="absolute bottom-3 left-3 rounded-sm bg-background px-2 py-1 font-mono text-meta text-muted-foreground">Example media frame</span>
                  </div>
                </Reveal>
              </div>
              <Reveal variant="fade">
                <h3 className="font-semibold">Fade and rise</h3>
                <p className="mt-2 text-muted-foreground">For supporting blocks that should not compete with headings.</p>
              </Reveal>
            </div>
          </div>
        </Section>

        <Section id="layout" labelledBy="layout-h" tone="glass">
          <SectionHead id="layout-h" lines={['Layout']} intro="12 columns on desktop, 8 on tablet, 4 on mobile, inside a 1440px container." />
          <div className="grid-site" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <div
                key={i}
                className={`h-24 rounded-sm border border-primary/40 bg-primary/10 pt-2 text-center font-mono text-meta text-muted-foreground ${i >= 4 ? 'hidden md:block' : ''} ${i >= 8 ? 'md:hidden lg:block' : ''}`}
              >
                {i + 1}
              </div>
            ))}
          </div>
          <dl className="mt-8 grid gap-x-8 gap-y-3 sm:grid-cols-3">
            <div><dt className="font-mono text-meta text-muted-foreground">Container</dt><dd>1440px maximum</dd></div>
            <div><dt className="font-mono text-meta text-muted-foreground">Gutter</dt><dd>20 to 56px</dd></div>
            <div><dt className="font-mono text-meta text-muted-foreground">Section spacing</dt><dd>64 to 144px</dd></div>
          </dl>
        </Section>
      </main>
    </>
  );
}
