'use client';

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { contact } from '@/content/contact';
import { ATTEMPT_FIELD, checkContactFields, CONTACT_ERRORS, FIELD_ERRORS, SPAM_FIELD, type ContactField, type ContactInput } from '@/lib/contact-rules';

type Errors = Partial<Record<ContactField, string>>;
type Status = 'idle' | 'sending' | 'sent';

const FIELDS = ['name', 'email', 'message'] as const;
const TIMEOUT_MS = 30_000;
const words = contact.form;
const subscribe = () => () => {};
const newAttempt = () => (globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}-${Math.random().toString(36).slice(2)}`);

/** Contact form (Phase 03 C1 to C4). Never clears what was typed unless the message was sent. */
export function ContactForm() {
  const [status, setStatus] = useState<Status>('idle');
  const [errors, setErrors] = useState<Errors>({});
  const [problem, setProblem] = useState('');
  const sending = useRef(false); // State updates too late to stop a fast second click.
  // The same text sent again keeps its id, so the server can skip a message it already sent (lib/contact.ts).
  const attempt = useRef<{ text: string; id: string } | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const sentTitle = useRef<HTMLHeadingElement>(null);
  const focusName = useRef(false);
  // Before React runs, a submit would reload the page with the message lost, so the button waits for it.
  const ready = useSyncExternalStore(subscribe, () => true, () => false);

  useEffect(() => {
    if (status === 'sent') sentTitle.current?.focus();
    if (status === 'idle' && focusName.current) {
      focusName.current = false;
      form.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus();
    }
  }, [status]);

  const showErrors = (found: Errors) => {
    setErrors(found);
    const first = FIELDS.find((field) => found[field]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending.current) return;
    const element = event.currentTarget;
    const data = new FormData(element);
    const input = Object.fromEntries(FIELDS.map((field) => [field, String(data.get(field) ?? '')])) as ContactInput;
    const found = checkContactFields(input);
    setProblem('');
    showErrors(found);
    if (Object.keys(found).length) return;

    sending.current = true;
    setStatus('sending');
    const text = JSON.stringify(input);
    if (attempt.current?.text !== text) attempt.current = { text, id: newAttempt() };
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...input, [SPAM_FIELD]: String(data.get(SPAM_FIELD) ?? ''), [ATTEMPT_FIELD]: attempt.current.id }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        attempt.current = null;
        return setStatus('sent');
      }
      // Emptied so that a real person whose browser filled it can simply try again.
      const spamField = element.elements.namedItem(SPAM_FIELD);
      if (spamField instanceof HTMLInputElement) spamField.value = '';
      const error: unknown = response.status === 400 ? (await response.json().catch(() => null))?.error : null;
      setStatus('idle');
      if (error === CONTACT_ERRORS.email) showErrors({ email: FIELD_ERRORS.email.format });
      // 429 comes from the Vercel Firewall's rate limit (phase-08.md).
      else setProblem(response.status === 429 ? words.busy : error === CONTACT_ERRORS.characters ? error : words.failed);
    } catch {
      setStatus('idle');
      setProblem(words.unsure);
    } finally {
      sending.current = false;
    }
  };

  const fieldProps = (field: ContactField) => ({
    id: `contact-${field}`,
    name: field,
    required: true,
    readOnly: status === 'sending',
    'aria-invalid': errors[field] ? true : undefined,
    'aria-describedby': errors[field] ? `contact-${field}-error` : undefined,
    className: errors[field] ? 'border-destructive' : undefined,
  });
  const fieldError = (field: ContactField) =>
    errors[field] ? (
      <p id={`contact-${field}-error`} className="text-sm font-medium text-destructive">
        {errors[field]}
      </p>
    ) : null;

  return (
    <div data-contact-card className="rounded-lg border bg-card p-[clamp(1.5rem,3vw,2.5rem)]">
      <p role="status" className="sr-only">
        {status === 'sending' ? words.sending : ''}
      </p>
      {status === 'sent' ? (
        <div className="py-8">
          <h3 ref={sentTitle} tabIndex={-1} className="font-display text-project font-extrabold uppercase">
            {words.sentTitle}
          </h3>
          <p className="mt-3 text-muted-foreground">{words.sentText}</p>
          <Button
            type="button"
            variant="outline"
            size="lg"
            className="mt-6"
            onClick={() => {
              focusName.current = true;
              setStatus('idle');
            }}
          >
            {words.again}
          </Button>
        </div>
      ) : (
        <>
          <h3 id="contact-form-h" className="font-display text-2xl font-extrabold uppercase">
            {words.title}
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">{words.note}</p>
          {/* method="post" keeps a message out of the address bar if the browser ever submits it by itself. */}
          <form ref={form} method="post" noValidate aria-labelledby="contact-form-h" onSubmit={submit} className="mt-6 space-y-5 [&_input]:h-11 [&_input]:md:text-base [&_textarea]:md:text-base">
            <div className="space-y-2">
              <Label htmlFor="contact-name">{words.name}</Label>
              <Input type="text" autoComplete="name" {...fieldProps('name')} />
              {fieldError('name')}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-email">{words.email}</Label>
              <Input type="email" autoComplete="email" {...fieldProps('email')} />
              {fieldError('email')}
            </div>
            <div className="space-y-2">
              <Label htmlFor="contact-message">{words.message}</Label>
              <Textarea rows={4} {...fieldProps('message')} />
              {fieldError('message')}
            </div>
            {/* Spam trap: off screen, skipped by the keyboard and by screen readers. */}
            <div aria-hidden="true" className="sr-only">
              <label htmlFor="contact-extra">{words.trap}</label>
              <input id="contact-extra" type="text" name={SPAM_FIELD} tabIndex={-1} autoComplete="off" />
            </div>
            <div role="alert">{problem ? <p className="text-sm font-medium text-destructive">{problem}</p> : null}</div>
            {/* aria-disabled while sending: a disabled button would drop keyboard focus. */}
            <Button type="submit" variant="metal" size="lg" disabled={!ready} aria-disabled={status === 'sending' || undefined} className="w-full">
              {status === 'sending' ? words.sending : words.submit}
            </Button>
          </form>
          <noscript>
            <p className="mt-4 text-sm">{words.noScript}</p>
          </noscript>
        </>
      )}
    </div>
  );
}
