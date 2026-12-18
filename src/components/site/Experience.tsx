import { Section } from '@/components/layout/Section';
import { SectionHead } from '@/components/layout/SectionHead';
import { certificates, education, roles, type Role } from '@/content/experience';

function RoleArticle({ role }: { role: Role }) {
  const headingId = `${role.id}-h`;
  return (
    <article id={role.id} aria-labelledby={headingId} className="grid-site gap-y-6 border-b border-border py-10 first:pt-0 lg:py-14 lg:first:pt-0">
      <div className="col-span-4 md:col-span-8 lg:col-span-5">
        <h3 id={headingId} className="font-display text-project font-extrabold uppercase">
          {role.organization}
        </h3>
        <p className="mt-2 font-medium">{role.title}</p>
        <p className="mt-1 font-mono text-meta text-muted-foreground">{role.dates}</p>
        {role.program ? <p className="mt-3 text-sm text-muted-foreground">{role.program}</p> : null}
      </div>
      <div className="col-span-4 md:col-span-8 lg:col-span-7 lg:col-start-6">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {role.figures.map(({ value, label }) => (
            // The label comes first for screen readers; the number shows first.
            <div key={label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 text-sm text-muted-foreground">{label}</dt>
              <dd className="font-display text-section font-extrabold text-primary">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-6 max-w-[62ch] text-muted-foreground">{role.description}</p>
        <ul aria-label="Focus areas" className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-sm font-medium">
          {role.focus.map((area) => (
            <li key={area}>{area}</li>
          ))}
        </ul>
      </div>
    </article>
  );
}

/** Professional experience: current development role first, Army service second, then education and certificates. */
export function Experience({ id, lines }: { id: string; lines: string[] }) {
  return (
    <Section id={id} labelledBy={`${id}-h`}>
      <SectionHead id={`${id}-h`} lines={lines} />
      <div>
        {roles.map((role) => (
          <RoleArticle key={role.id} role={role} />
        ))}
      </div>
      <div className="grid-site gap-y-12 pt-10 lg:pt-14">
        <div className="col-span-4 md:col-span-8 lg:col-span-5">
          <h3 className="font-display text-2xl font-extrabold uppercase">{education.title}</h3>
          <p className="mt-4 font-medium">{education.school}</p>
          <p>{education.program}</p>
          <p className="mt-1 font-mono text-meta text-muted-foreground">{education.dates}</p>
          <p className="mt-1 text-sm font-medium">{education.status}</p>
          <p className="mt-3 max-w-[62ch] text-muted-foreground">{education.description}</p>
        </div>
        <div className="col-span-4 grid gap-x-8 gap-y-10 md:col-span-8 md:grid-cols-2 lg:col-span-6 lg:col-start-7">
          {certificates.map(({ title, items }) => (
            <div key={title}>
              <h3 className="font-display text-2xl font-extrabold uppercase">{title}</h3>
              <ul className="mt-4 border-t border-border">
                {items.map((item) => (
                  <li key={item} className="border-b border-border py-3">
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
