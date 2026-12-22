/*
  Contact form rules shared by the browser form and the server (src/lib/contact.ts).
  Kept free of other imports so the browser doesn't download the server's email validation data.
*/
export const CONTACT_LIMITS = { name: 100, email: 254, message: 5000 } as const;

/**
 * Hidden spam field (C6). People never see it; simple spam bots fill in every field they find.
 * The name must look ordinary to a bot and must not be one that browsers autofill.
 */
export const SPAM_FIELD = 'subject';

/**
 * One id per message, kept when the same text is sent again after a failure or an unconfirmed send (Phase 8E).
 * The server skips an id it has just sent, so a retry doesn't send the message twice.
 */
export const ATTEMPT_FIELD = 'attempt';
export const ATTEMPT_PATTERN = /^[\w-]{16,64}$/;

export type ContactInput = { name: string; email: string; message: string };
export type ContactField = keyof ContactInput;

export const CONTACT_ERRORS = {
  invalid: 'Invalid request.',
  required: 'All fields are required.',
  tooLong: 'One or more fields are too long.',
  email: 'Please enter a valid email address.',
  characters: 'Name and email cannot contain line breaks or control characters.',
  failed: 'Failed to send message. Please try again.',
} as const;

export const FIELD_ERRORS = {
  name: { empty: 'Enter your name.', long: `Use ${CONTACT_LIMITS.name} characters or fewer for your name.` },
  email: {
    empty: 'Enter your email address.',
    long: `Use ${CONTACT_LIMITS.email} characters or fewer for your email address.`,
    format: 'Enter an email address like name@example.com.',
  },
  message: { empty: 'Enter a message.', long: `Shorten your message to ${CONTACT_LIMITS.message.toLocaleString('en-US')} characters or fewer.` },
} as const;

/** Quick check beside each field. Deliberately looser than the server, which has the final say. */
export function checkContactFields(input: ContactInput): Partial<Record<ContactField, string>> {
  const errors: Partial<Record<ContactField, string>> = {};
  for (const field of ['name', 'email', 'message'] as const) {
    const value = input[field].trim();
    if (!value) errors[field] = FIELD_ERRORS[field].empty;
    else if (value.length > CONTACT_LIMITS[field]) errors[field] = FIELD_ERRORS[field].long;
  }
  if (!errors.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.email.trim())) errors.email = FIELD_ERRORS.email.format;
  return errors;
}
