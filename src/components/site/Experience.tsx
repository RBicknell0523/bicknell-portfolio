import { Section } from '@/components/layout/Section';
import { MaskLines } from '@/components/motion/MaskLines';
import { Reveal } from '@/components/motion/Reveal';
import { certificates, education, roles, type Role } from '@/content/experience';

function RoleArticle({ role }: { role: Role }) {
  const headingId = `${role.id}-h`;
  return (
    <article id={role.id} aria-labelledby={headingId} className="border-b border-input py-8 first:pt-0 lg:py-14 lg:first:pt-0">
      <div className="sm:flex sm:items-baseline sm:justify-between sm:gap-6">
        <h3 id={headingId} className="font-display text-project font-extrabold uppercase">
          {role.organization}
        </h3>
        <p className="mt-2 shrink-0 font-mono text-meta text-muted-foreground sm:mt-0">{role.dates}</p>
      </div>
      <p className="mt-2 font-medium">{role.title}</p>
      {role.program ? <p className="text-sm text-muted-foreground">{role.program}</p> : null}
      <dl className="mt-5 grid grid-cols-2 gap-x-5 lg:mt-6 lg:gap-x-8">
        {role.figures.map(({ value, label }) => (
          // The label comes first for screen readers; the number shows first.
          <div key={label} className="flex flex-col-reverse justify-end border-t border-input pt-3 sm:border-t-0 sm:pt-0">
            <dt className="mt-1 text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-section font-extrabold text-primary">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-5 max-w-[62ch] text-muted-foreground lg:mt-6">{role.description}</p>
      <ul aria-label="Focus areas" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
        {role.focus.map((area) => (
          <li key={area}>{area}</li>
        ))}
      </ul>
    </article>
  );
}

/** Professional experience: the heading stays in view on the left while roles, education and certificates pass on the right. */
export function Experience({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`} tone="sunk">
      <div className="grid-site items-start gap-y-10">
        <Reveal
          as="h2"
          id={`${id}-h`}
          variant="mask"
          className="col-span-4 font-display text-section font-extrabold uppercase md:col-span-8 lg:sticky lg:top-[calc(var(--sticky-offset,5rem)+2rem)] lg:col-span-4"
        >
          <MaskLines lines={lines} />
        </Reveal>
        <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
          {roles.map((role) => (
            <RoleArticle key={role.id} role={role} />
          ))}
          <div className="pt-8 lg:pt-14">
            <h3 className="font-display text-2xl font-extrabold uppercase">{education.title}</h3>
            <p className="mt-4 font-medium">{education.school}</p>
            <p>{education.program}</p>
            <p className="mt-1 font-mono text-meta text-muted-foreground">{education.dates}</p>
            <p className="mt-1 text-sm font-medium">{education.status}</p>
            <p className="mt-3 max-w-[62ch] text-muted-foreground">{education.description}</p>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-8 md:grid-cols-2 lg:mt-12">
            {certificates.map(({ title, items }) => (
            <div key={title}>
              <h3 className="font-display text-2xl font-extrabold uppercase">{title}</h3>
              <ul className="mt-4 border-t border-input">
                {items.map((item) => (
                  <li key={item} className="border-b border-input py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
          </div>
        </div>
      </div>
    </Section>
  );
}
