import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test.describe('Content blocks', () => {
  test('CodeBlock adds a copy button to injected HTML', async ({ page }) => {
    const frame = await gotoStory(page, 'primitives-code-block--default');
    await expect(frame.locator('.mui-code-block mui-copy-button button')).toBeVisible();
  });

  test('EntryCard link covers the card', async ({ page }) => {
    const frame = await gotoStory(page, 'data-display-entry-card--default');
    await frame.locator('mui-entry-card').click({ position: { x: 8, y: 8 } });
    await expect(page).toHaveURL(/#$/);
  });

  test('Toc is collapsed on a narrow screen', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 700 });
    const frame = await gotoStory(page, 'navigation-table-of-contents--default');
    await expect(frame.locator('details')).not.toHaveAttribute('open', '');
    await frame.locator('summary').click();
    await expect(frame.getByRole('link', { name: 'Introduction' })).toBeVisible();
  });
});
