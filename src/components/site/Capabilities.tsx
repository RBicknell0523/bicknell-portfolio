import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { capabilities } from '@/content/capabilities';
import { CapabilityExplorer } from './CapabilityExplorer';

/** Capabilities (Concept D): four areas beside a diagram, over faint contour lines. */
export function Capabilities({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`} tone="glass" className="isolate overflow-clip">
      <div data-contours aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10" />
      <SectionHead id={`${id}-h`} lines={lines} intro={capabilities.intro} />
      <CapabilityExplorer />
    </Section>
  );
}
