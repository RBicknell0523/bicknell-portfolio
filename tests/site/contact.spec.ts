import { expect, test, type Page } from '@playwright/test';
import { contact } from '../../src/content/contact';
import { navigation } from '../../src/content/site';
import { ATTEMPT_FIELD, CONTACT_ERRORS, CONTACT_LIMITS, FIELD_ERRORS, SPAM_FIELD } from '../../src/lib/contact-rules';
import { failHydration, nextStop, PREVIEW, runAxe, seedStorage, THEMES } from '../helpers';

/*
  Phase 03F: contact form and footer (C1 to C5).
  Nothing here may reach the real endpoint, which can send email: every test intercepts it first.
*/

const words = contact.form;
const valid = { name: 'Test Visitor', email: 'visitor@example.com', message: 'Hello\nfrom a test.' };

type Reply = { status: number; body?: unknown } | 'offline';
/** Stands in for /api/contact and records what the form sent. */
async function mockEndpoint(page: Page, reply: Reply = { status: 200, body: { success: true } }, wait?: Promise<void>) {
  const sent: Record<string, string>[] = [];
  const current = { reply };
  await page.route('**/api/contact', async (route) => {
    sent.push(route.request().postDataJSON());
    await wait;
    if (current.reply === 'offline') return route.abort();
    await route.fulfill({ status: current.reply.status, json: current.reply.body ?? {} });
  });
  return { sent, setReply: (next: Reply) => void (current.reply = next) };
}

const form = (page: Page) => page.getByRole('form', { name: words.title });
const field = (page: Page, name: 'name' | 'email' | 'message') => form(page).getByLabel(words[name], { exact: true });
const submit = (page: Page) => form(page).getByRole('button');
async function fill(page: Page, values = valid) {
  for (const key of ['name', 'email', 'message'] as const) await field(page, key).fill(values[key]);
}

test.describe('contact form', () => {
  test('fields have visible labels, the right types, and are marked required in words (C1, C2)', async ({ page }) => {
    await mockEndpoint(page);
    await page.goto(PREVIEW);
    await expect(page.locator('#contact').getByText(words.note)).toBeVisible();
    for (const key of ['name', 'email', 'message'] as const) {
      await expect(page.locator(`label[for="contact-${key}"]`)).toBeVisible();
      await expect(field(page, key)).toHaveAttribute('required', '');
    }
    await expect(field(page, 'name')).toHaveAttribute('autocomplete', 'name');
    await expect(field(page, 'email')).toHaveAttribute('autocomplete', 'email');
    await expect(field(page, 'email')).toHaveAttribute('type', 'email');
  });

  test('empty form: an error beside each field, focus on the first, nothing sent (C3)', async ({ page }) => {
    const { sent } = await mockEndpoint(page);
    await page.goto(PREVIEW);
    await submit(page).click();
    for (const key of ['name', 'email', 'message'] as const) {
      await expect(field(page, key)).toHaveAttribute('aria-invalid', 'true');
      await expect(field(page, key)).toHaveAccessibleDescription(FIELD_ERRORS[key].empty);
    }
    await expect(field(page, 'name')).toBeFocused();
    expect(sent).toHaveLength(0);
  });

  test('wrong or overlong answers say how to fix them, and clear once fixed (C2, C3)', async ({ page }) => {
    const { sent } = await mockEndpoint(page);
    await page.goto(PREVIEW);
    await fill(page, { name: 'n'.repeat(CONTACT_LIMITS.name + 1), email: 'not-an-email', message: 'm'.repeat(CONTACT_LIMITS.message + 1) });
    await submit(page).click();
    await expect(field(page, 'name')).toHaveAccessibleDescription(FIELD_ERRORS.name.long);
    await expect(field(page, 'email')).toHaveAccessibleDescription(FIELD_ERRORS.email.format);
    await expect(field(page, 'message')).toHaveAccessibleDescription(FIELD_ERRORS.message.long);
    expect(sent).toHaveLength(0);
    await fill(page);
    await submit(page).click();
    await expect(page.getByRole('heading', { name: words.sentTitle })).toBeFocused();
    expect(sent).toHaveLength(1);
  });

  test('sending is announced and cannot happen twice; success offers another message (C4)', async ({ page }) => {
    let finish = () => {};
    const { sent } = await mockEndpoint(page, undefined, new Promise<void>((resolve) => (finish = resolve)));
    await page.goto(PREVIEW);
    await fill(page);
    await submit(page).evaluate((button: HTMLButtonElement) => {
      button.click();
      button.click();
    });
    await expect(page.locator('#contact [role="status"]')).toHaveText(words.sending);
    await expect(submit(page)).toHaveText(words.sending);
    await submit(page).evaluate((button: HTMLButtonElement) => button.click());
    finish();
    await expect(page.getByRole('heading', { name: words.sentTitle })).toBeFocused();
    expect(sent).toHaveLength(1);
    expect({ ...sent[0], message: sent[0].message.replace(/\r\n/g, '\n') }).toEqual({ ...valid, [SPAM_FIELD]: '', [ATTEMPT_FIELD]: expect.stringMatching(/^[\w-]{16,64}$/) });
    await page.getByRole('button', { name: words.again }).click();
    await expect(field(page, 'name')).toBeFocused();
    await expect(field(page, 'message')).toHaveValue('');
  });

  for (const { label, reply, message } of [
    { label: 'server failure', reply: { status: 500, body: { error: CONTACT_ERRORS.failed } } as Reply, message: words.failed },
    { label: 'no connection', reply: 'offline' as Reply, message: words.unsure },
  ]) {
    test(`${label}: says so, keeps what was typed, and can be retried (C4)`, async ({ page }) => {
      const endpoint = await mockEndpoint(page, reply);
      await page.goto(PREVIEW);
      await fill(page);
      await submit(page).click();
      await expect(page.locator('#contact').getByRole('alert')).toHaveText(message);
      for (const key of ['name', 'email', 'message'] as const) await expect(field(page, key)).toHaveValue(valid[key]);
      endpoint.setReply({ status: 200, body: { success: true } });
      await submit(page).click();
      await expect(page.getByRole('heading', { name: words.sentTitle })).toBeVisible();
      expect(endpoint.sent).toHaveLength(2);
    });
  }

  // Phase 8E.
  test('a retry of the same message carries the same attempt id; a changed message gets a new one', async ({ page }) => {
    const endpoint = await mockEndpoint(page, 'offline');
    await page.goto(PREVIEW);
    await fill(page);
    await submit(page).click();
    await expect(page.locator('#contact').getByRole('alert')).toHaveText(words.unsure);
    await submit(page).click();
    await expect(page.locator('#contact').getByRole('alert')).toHaveText(words.unsure);
    await field(page, 'message').fill('A different message.');
    endpoint.setReply({ status: 200, body: { success: true } });
    await submit(page).click();
    await expect(page.getByRole('heading', { name: words.sentTitle })).toBeVisible();
    const ids = endpoint.sent.map((body) => body[ATTEMPT_FIELD]);
    expect(ids[0]).toMatch(/^[\w-]{16,64}$/);
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).not.toBe(ids[0]);
  });

  test('too many messages: says to wait, and keeps what was typed', async ({ page }) => {
    await mockEndpoint(page, { status: 429 });
    await page.goto(PREVIEW);
    await fill(page);
    await submit(page).click();
    await expect(page.locator('#contact').getByRole('alert')).toHaveText(words.busy);
    for (const key of ['name', 'email', 'message'] as const) await expect(field(page, key)).toHaveValue(valid[key]);
  });

  test('spam field: nobody can see, reach or hear it, and it is sent along (C6)', async ({ page, browserName }) => {
    const endpoint = await mockEndpoint(page, { status: 400, body: { error: CONTACT_ERRORS.invalid } });
    await page.goto(PREVIEW);
    const trap = page.locator(`#contact input[name="${SPAM_FIELD}"]`);
    const size = (await trap.locator('..').boundingBox())!;
    expect(size.width * size.height).toBeLessThanOrEqual(1);
    await expect(form(page).getByRole('textbox')).toHaveCount(3);
    if (browserName !== 'webkit') {
      await field(page, 'message').focus();
      await nextStop(page, 0);
      await expect(submit(page)).toBeFocused();
    }

    // As if a browser had filled it for a real person: they are told, and the next try works.
    await fill(page);
    await trap.evaluate((el: HTMLInputElement) => (el.value = 'filled in'));
    await submit(page).click();
    await expect(page.locator('#contact').getByRole('alert')).toHaveText(words.failed);
    expect(endpoint.sent[0][SPAM_FIELD]).toBe('filled in');
    endpoint.setReply({ status: 200, body: { success: true } });
    await submit(page).click();
    await expect(page.getByRole('heading', { name: words.sentTitle })).toBeVisible();
    expect(endpoint.sent[1][SPAM_FIELD]).toBe('');
  });

  test("an email only the server rejects shows its error beside the field (C3)", async ({ page }) => {
    await mockEndpoint(page, { status: 400, body: { error: CONTACT_ERRORS.email } });
    await page.goto(PREVIEW);
    await fill(page, { ...valid, email: 'a..b@example.com' });
    await submit(page).click();
    await expect(field(page, 'email')).toHaveAccessibleDescription(FIELD_ERRORS.email.format);
    await expect(field(page, 'email')).toBeFocused();
  });

  for (const theme of THEMES) {
    test(`axe: no violations with errors showing, or after sending (${theme})`, async ({ page }) => {
      await seedStorage(page, 'localStorage', 'theme', theme);
      const endpoint = await mockEndpoint(page, { status: 500 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto(PREVIEW);
      await submit(page).click();
      await expect(field(page, 'name')).toBeFocused();
      expect(await runAxe(page), 'field errors').toEqual([]);
      await fill(page);
      await submit(page).click();
      await expect(page.locator('#contact').getByRole('alert')).toHaveText(words.failed);
      expect(await runAxe(page), 'failure').toEqual([]);
      endpoint.setReply({ status: 200, body: { success: true } });
      await submit(page).click();
      await expect(page.getByRole('heading', { name: words.sentTitle })).toBeVisible();
      expect(await runAxe(page), 'sent').toEqual([]);
    });
  }

  test('failed hydration: the button stays off, so no message is lost, and the email link still works', async ({ page }) => {
    const { sent } = await mockEndpoint(page);
    await failHydration(page);
    await page.goto(PREVIEW);
    await fill(page);
    await expect(submit(page)).toBeDisabled();
    await field(page, 'name').press('Enter');
    await expect(field(page, 'message')).toHaveValue(valid.message);
    expect(new URL(page.url()).search).toBe('');
    expect(sent).toHaveLength(0);
    await expect(page.locator('#contact').getByRole('link', { name: contact.links[0].text })).toBeVisible();
  });
});

test('contact wording and links', async ({ page }) => {
  await page.goto(PREVIEW);
  const section = page.locator('#contact');
  await expect(section.getByText(contact.intro)).toBeVisible();
  await expect(section.getByText(contact.invitation)).toBeVisible();
  await expect(section.getByRole('heading', { name: contact.linksTitle })).toBeVisible();
  for (const { label, text, href, newTab } of contact.links) {
    const link = section.getByRole('link', { name: newTab ? `${label}: ${text} (opens in a new tab)` : text, exact: true });
    await expect(link).toHaveAttribute('href', href);
    if (newTab) await expect(link).toHaveAttribute('rel', /noopener/);
  }
});

test('one footer, with its own named navigation that matches the header (S2)', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(PREVIEW);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  const links = page.getByRole('navigation', { name: 'Footer' }).getByRole('link');
  await expect(links).toHaveText([...navigation.map((n) => n.label), 'Back to top']);
  await links.last().click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
});
