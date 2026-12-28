import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test.describe('Story host — URL args and toolbar', () => {
  test('args in the URL override the story args', async ({ page }) => {
    await page.goto('/?id=primitives-button--interactive&args=variant:ghost;disabled:true');
    await expect(page.getByRole('button', { name: 'Interactive' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });

  test('a story has no toolbar unless asked for', async ({ page }) => {
    await gotoStory(page, 'primitives-button--default');
    await expect(page.getByRole('button')).toHaveCount(1);
  });

  test('the toolbar switches theme and direction', async ({ page }) => {
    await page.goto('/?id=primitives-button--default&toolbar=1');
    await page.getByRole('button', { name: 'Dark' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.getByRole('button', { name: 'RTL' }).click();
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });
});
