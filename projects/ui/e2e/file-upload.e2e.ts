import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('FileUpload: a chosen file is listed and can be removed', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-fileupload--default');
  await frame
    .locator('input[type=file]')
    .setInputFiles({ name: 'a.pdf', mimeType: 'application/pdf', buffer: Buffer.from('x') });
  await frame.getByRole('button', { name: 'Remove a.pdf' }).click();
  await expect(frame.getByRole('button', { name: 'Remove a.pdf' })).toHaveCount(0);
});
