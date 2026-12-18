import { Section } from '@/components/layout/Section';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { contact } from '@/content/contact';
import { colorTransition } from '@/lib/transitions';
import { cn } from '@/lib/utils';
import { ContactForm } from './ContactForm';

/** Contact: heading and ways to reach Robert on the left, the form beside them on the right. */
export function Contact({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <div className="grid-site items-start gap-y-12">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <Reveal as="h2" id={`${id}-h`} variant="mask" className="font-display text-section font-extrabold uppercase">
            <MaskLines lines={lines} />
          </Reveal>
          <p className="mt-6 max-w-[46ch]">{contact.intro}</p>
          <p className="mt-4 max-w-[46ch] text-muted-foreground">{contact.invitation}</p>
          <h3 className="mt-10 font-display text-2xl font-extrabold uppercase">{contact.linksTitle}</h3>
          <dl className="mt-4 border-t border-border">
            {contact.links.map(({ label, text, href, newTab }) => (
              <div key={label} className="grid grid-cols-[5.5rem_1fr] items-center gap-x-3 border-b border-border py-1">
                <dt className="font-mono text-meta text-muted-foreground">{label}</dt>
                <dd className="min-w-0">
                  <a
                    href={href}
                    {...(newTab ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                    className={cn('inline-flex min-h-11 max-w-full items-center font-medium underline underline-offset-4 hover:text-primary', colorTransition)}
                  >
                    <span className="min-w-0 break-words">
                      {newTab ? <span className="sr-only">{label}: </span> : null}
                      {text}
                      {newTab ? <span className="sr-only"> (opens in a new tab)</span> : null}
                    </span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="col-span-4 md:col-span-8 lg:col-span-6 lg:col-start-7">
          <ContactForm />
        </div>
      </div>
    </Section>
  );
}
