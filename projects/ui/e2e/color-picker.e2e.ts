import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('ColorPicker: primary interaction', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-colorpicker--default');
  const f = frame.getByRole('radio', { name: '#dc2626' });
  await f.click();
  await expect(f).toHaveAttribute('aria-checked', 'true');
});
