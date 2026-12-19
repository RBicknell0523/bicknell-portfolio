import { Container } from '@/components/layout/Container';
import { SectionHead } from '@/components/layout/SectionHead';
import { capabilities } from '@/content/capabilities';
import { CapabilityExplorer } from './CapabilityExplorer';

/** Capabilities: a copper diagram of a web app across the window, with four areas that light up their parts. Layout in capabilities.css. */
export function Capabilities({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} data-capabilities className="surface-glass relative overflow-clip">
      <Container>
        <SectionHead id={`${id}-h`} lines={lines} intro={capabilities.intro} />
        <p className="mt-7 text-sm font-medium lg:mt-2">{capabilities.hint}</p>
      </Container>
      <CapabilityExplorer />
    </section>
  );
}
