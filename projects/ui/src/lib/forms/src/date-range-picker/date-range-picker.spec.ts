import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { DateRangePicker } from './date-range-picker';
import type { DateRange } from './date-range-picker.types';

async function setup() {
  const control = new FormControl<DateRange>({ start: new Date(2024, 0, 10), end: null });
  await renderTemplate('<mui-date-range-picker aria-label="Stay" [formControl]="control" />', {
    imports: [DateRangePicker, ReactiveFormsModule],
    componentProperties: { control },
  });
  const group = (name: string) => within(screen.getByRole('group', { name }));
  return { control, group, user: userEvent.setup() };
}

describe('DateRangePicker', () => {
  it('names the two sides', async () => {
    const { group } = await setup();
    expect(group('Start date').getByRole('button')).toHaveTextContent('January 10, 2024');
    expect(group('End date').getByRole('button')).toHaveTextContent('End date');
  });

  it('writes the range and blocks dates before the start', async () => {
    const { control, group, user } = await setup();
    control.setValue({ start: new Date(2024, 0, 10), end: new Date(2024, 0, 20) });
    await user.click(group('Start date').getByRole('button'));
    expect(screen.getByRole('button', { name: /January 25, 2024/ })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
    await user.click(screen.getByRole('button', { name: /January 12, 2024/ }));
    expect(control.value?.start).toEqual(new Date(2024, 0, 12));
    expect(control.value?.end).toEqual(new Date(2024, 0, 20));
  });
});
