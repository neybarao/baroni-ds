// <baroni-file-upload> behavior in the built Storybook.
import { test, expect } from './fixtures.js';

const overview = '/iframe.html?id=components-file-upload--overview&viewMode=story&globals=theme:light';
const host = (page, c) => page.locator(`baroni-file-upload[data-case="${c}"]`);
const pdf = (name = 'resume.pdf', size = 2048) => ({ name, mimeType: 'application/pdf', buffer: Buffer.alloc(size) });
const png = (name = 'photo.png', size = 1024) => ({ name, mimeType: 'image/png', buffer: Buffer.alloc(size) });

/** Opens the native picker from the choose button and picks `files`. */
async function pick(page, button, files) {
  const chooser = page.waitForEvent('filechooser');
  await button.click();
  await (await chooser).setFiles(files);
}

test.beforeEach(async ({ page }) => {
  await page.goto(overview);
  await host(page, 'resume').waitFor();
});

test('the choose button is named by its text and the label, and described by the help text', async ({ page }) => {
  const b = host(page, 'resume').getByRole('button', { name: 'Choose file Resume' });
  await expect(b).toBeVisible();
  await expect(b).toHaveAccessibleDescription('PDF or Word, up to 5 MB.');
});

test('picking a file lists it with its size and fires change', async ({ page }) => {
  const h = host(page, 'resume');
  await h.evaluate((el) => {
    el.dataset.changes = '0';
    el.addEventListener('change', () => (el.dataset.changes = String(Number(el.dataset.changes) + 1)));
  });
  await pick(page, h.getByRole('button', { name: /Choose file/ }), [pdf('resume.pdf', 2048)]);
  const list = h.getByRole('list', { name: 'Resume' });
  await expect(list.getByRole('listitem')).toHaveCount(1);
  await expect(list).toContainText('resume.pdf');
  await expect(list).toContainText('2 kB');
  await expect(h).toHaveAttribute('data-changes', '1');
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['resume.pdf']);
  await expect(h.getByRole('status')).toHaveText('resume.pdf');
});

test('without multiple, a new file replaces the current one', async ({ page }) => {
  const h = host(page, 'resume');
  const b = h.getByRole('button', { name: /Choose file/ });
  await pick(page, b, [pdf('first.pdf')]);
  await pick(page, b, [pdf('second.pdf')]);
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['second.pdf']);
});

test('with multiple, new files are added to the list', async ({ page }) => {
  const h = host(page, 'list');
  await expect(h.getByRole('listitem')).toHaveCount(3);
  await pick(page, h.getByRole('button', { name: /Choose files/ }), [png('a.png'), png('b.png')]);
  await expect(h.getByRole('listitem')).toHaveCount(5);
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['annual-report-2026.pdf', 'team-photo.png', 'a.png', 'b.png']);
});

test('refuses files of the wrong type or over max-size, lists the reason and fires baroni-reject', async ({ page }) => {
  const h = host(page, 'resume');
  await h.evaluate((el) => {
    el.setAttribute('multiple', '');
    el.setAttribute('max-size', '1000');
    el.dataset.rejected = '';
    el.addEventListener('baroni-reject', (e) => (el.dataset.rejected = e.detail.files.map((x) => x.error).join(',')));
  });
  await pick(page, h.getByRole('button', { name: /Choose files/ }), [png('photo.png', 10), pdf('big.pdf', 5000), pdf('ok.pdf', 500)]);
  const items = h.getByRole('listitem');
  await expect(items.nth(0)).toContainText('File type not accepted.');
  await expect(items.nth(1)).toContainText('File is larger than 1 kB.');
  await expect(items.nth(2)).toContainText('500 bytes');
  await expect(h).toHaveAttribute('data-rejected', 'type,size');
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['ok.pdf']);
  await expect(h.getByRole('status')).toContainText('photo.png: File type not accepted.');
});

test('remove buttons are named by the file and move focus to the next file, then the choose button', async ({ page }) => {
  const h = host(page, 'list');
  const first = h.getByRole('button', { name: 'Remove annual-report-2026.pdf' });
  await first.click();
  await expect(h.getByRole('listitem')).toHaveCount(2);
  await expect(h.getByRole('button', { name: 'Remove team-photo.png' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(h.getByRole('button', { name: 'Remove raw-footage.mov' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(h.getByRole('list')).toHaveCount(0);
  await expect(h.getByRole('button', { name: /Choose files/ })).toBeFocused();
});

test('dropping files adds them and highlights the zone while dragging', async ({ page }) => {
  const h = host(page, 'resume');
  const zone = h.locator('[part="dropzone"]');
  const dt = await page.evaluateHandle(() => {
    const d = new DataTransfer();
    d.items.add(new File(['x'.repeat(300)], 'dropped.pdf', { type: 'application/pdf' }));
    return d;
  });
  await zone.dispatchEvent('dragenter', { dataTransfer: dt });
  await expect(h).toHaveAttribute('data-dragging', '');
  await zone.dispatchEvent('drop', { dataTransfer: dt });
  await expect(h).not.toHaveAttribute('data-dragging');
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['dropped.pdf']);
});

test('disabled: the button is disabled and drops are ignored', async ({ page }) => {
  const h = host(page, 'disabled');
  await expect(h.getByRole('button', { name: /Choose file/ })).toBeDisabled();
  const dt = await page.evaluateHandle(() => {
    const d = new DataTransfer();
    d.items.add(new File(['x'], 'a.pdf', { type: 'application/pdf' }));
    return d;
  });
  await h.locator('[part="dropzone"]').dispatchEvent('drop', { dataTransfer: dt });
  expect(await h.evaluate((el) => el.files.length)).toBe(0);
});

test('error text marks the field invalid and describes the button; the required marker is announced', async ({ page }) => {
  const h = host(page, 'error');
  const b = h.getByRole('button', { name: 'Choose file Contract (required)' });
  await expect(b).toHaveAttribute('aria-invalid', 'true');
  await expect(b).toHaveAccessibleDescription('Upload the signed contract.');
  expect(await h.evaluate((el) => el.checkValidity())).toBe(false);
});

test('in a form: required until a file is chosen, submits every file under name, reset empties the list', async ({ page }) => {
  const form = page.locator('form[data-form]');
  const h = form.locator('baroni-file-upload');
  expect(await h.evaluate((el) => el.validity.valueMissing)).toBe(true);
  await pick(page, h.getByRole('button', { name: /Choose files/ }), [pdf('r1.pdf'), png('r2.png')]);
  expect(await h.evaluate((el) => el.checkValidity())).toBe(true);
  const names = await form.evaluate((f) => new FormData(f).getAll('receipts').map((x) => x.name));
  expect(names).toEqual(['r1.pdf', 'r2.png']);
  await form.getByRole('button', { name: 'Reset' }).click();
  await expect(h.getByRole('listitem')).toHaveCount(0);
  expect(await form.evaluate((f) => new FormData(f).getAll('receipts').length)).toBe(0);
});

test('setProgress shows a named progress bar per file, then the done label; setUploadError marks the file failed', async ({ page }) => {
  const h = host(page, 'progress');
  const items = h.locator('[part="item"]');
  await expect(items.nth(0).getByRole('progressbar', { name: 'Uploading brand-guide.pdf' })).toHaveAttribute('aria-valuenow', '64');
  await expect(items.nth(0).locator('.meta')).toContainText('64%');
  // null = indeterminate: a bar without a value.
  await expect(items.nth(1).getByRole('progressbar', { name: 'Uploading logo.svg' })).not.toHaveAttribute('aria-valuenow', /.*/);
  await expect(items.nth(2).getByRole('progressbar')).toHaveCount(0);
  await expect(items.nth(2).locator('.meta')).toContainText('Uploaded');
  await expect(items.nth(3).locator('.meta')).toHaveText('Upload failed. Try again.');
  expect(await h.evaluate((el) => el.files.map((f) => f.name))).toEqual(['brand-guide.pdf', 'logo.svg', 'cover.png']);

  await h.evaluate((el) => el.setProgress(el.entries[0].file, 100));
  await expect(items.nth(0).getByRole('progressbar')).toHaveCount(0);
  await expect(h.locator('[role="status"]')).toHaveText('brand-guide.pdf: Uploaded');
  await h.evaluate((el) => el.setUploadError(el.entries[1].file, 'Server error.'));
  await expect(items.nth(1).locator('.meta')).toHaveText('Server error.');
  await expect(h.locator('[role="status"]')).toHaveText('logo.svg: Server error.');
  expect(await h.evaluate((el) => el.files.length)).toBe(2);
});

test('thumbnails shows decorative previews of image files only, and frees them when a file is removed', async ({ page }) => {
  const h = host(page, 'thumbs');
  const thumbs = h.locator('[part="thumbnail"]');
  await expect(thumbs).toHaveCount(2);
  await expect(thumbs.first()).toHaveAttribute('alt', '');
  await expect(thumbs.first()).toHaveAttribute('src', /^blob:/);
  expect(await thumbs.first().evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  await expect(h.locator('[part="item"]').nth(2).locator('[part="thumbnail"]')).toHaveCount(0);
  const url = await thumbs.first().getAttribute('src');
  await h.getByRole('button', { name: 'Remove beach.svg' }).click();
  await expect(thumbs).toHaveCount(1);
  // The object URL of the removed file is revoked.
  expect(await page.evaluate((u) => fetch(u).then(() => 'ok', () => 'revoked'), url)).toBe('revoked');
});
