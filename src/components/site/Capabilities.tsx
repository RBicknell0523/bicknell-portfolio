import { Container } from '@/components/layout/Container';
import { SectionHead } from '@/components/layout/SectionHead';
import { capabilities } from '@/content/capabilities';
import { CapabilityStory } from './CapabilityStory';

/** Capabilities: a scroll story that follows one button from design to release. Layout in capabilities.css. */
export function Capabilities({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} data-capabilities className="relative isolate overflow-clip pt-section">
      <Container>
        <SectionHead id={`${id}-h`} lines={lines} intro={capabilities.intro} />
      </Container>
      <CapabilityStory />
    </section>
  );
}
