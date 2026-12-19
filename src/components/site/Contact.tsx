import { Container } from '@/components/layout/Container';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { contact } from '@/content/contact';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { ContactForm } from './ContactForm';
import { NewTab } from './NewTab';

/** Contact: heading and ways to reach Robert on the left, the form on the right, and the hero's copper once more behind it (site.css). */
export function Contact({ id, lines }: { id: string; lines: string[] }) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-h`}
      data-contact
      className="relative isolate overflow-clip py-section lg:flex lg:min-h-svh lg:scroll-mt-[calc(-1*var(--sticky-offset,0px))] lg:items-center"
    >
      <div data-contact-copper aria-hidden="true" />
      <Container className="grid-site items-center gap-y-12 text-base leading-relaxed">
        <div className="col-span-4 md:col-span-8 lg:col-span-6">
          <Reveal as="h2" id={`${id}-h`} variant="mask" className="font-display text-section font-extrabold uppercase">
            <MaskLines lines={lines} />
          </Reveal>
          <p className="mt-6 max-w-[30rem] text-lead font-medium">{contact.intro}</p>
          <p className="mt-3 max-w-[32rem] text-muted-foreground">{contact.invitation}</p>
          <h3 className="mt-9 font-display text-2xl font-extrabold uppercase">{contact.linksTitle}</h3>
          <dl className="mt-2 max-w-[30rem]">
            {contact.links.map(({ label, text, href, newTab }) => (
              <div key={label} className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3">
                <dt className="text-muted-foreground">{label}</dt>
                <dd className="min-w-0">
                  <a
                    href={href}
                    {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={cn('inline-flex min-h-11 max-w-full items-center font-medium underline underline-offset-4 hover:text-primary', colorTransition)}
                  >
                    <span className="min-w-0 break-words">
                      {newTab ? <span className="sr-only">{label}: </span> : null}
                      {text}
                      {newTab ? <NewTab /> : null}
                    </span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-5 lg:col-start-8">
          <ContactForm />
        </div>
      </Container>
    </section>
  );
}
