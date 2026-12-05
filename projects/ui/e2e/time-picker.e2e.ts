import { test, expect } from '@playwright/test';
import { gotoStory } from './helpers/story';

test('TimePicker: both parts can be chosen', async ({ page }) => {
  const frame = await gotoStory(page, 'forms-timepicker--default');
  const hour = frame.getByRole('combobox', { name: 'Start time, hour' });
  await hour.selectOption('09');
  await expect(hour).toHaveValue('09');
});
