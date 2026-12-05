import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { TimePicker } from './time-picker';

async function setup(value = '') {
  const control = new FormControl(value);
  await renderTemplate(
    '<mui-time-picker label="Start" minuteStep="15" [formControl]="control" />',
    {
      imports: [TimePicker, ReactiveFormsModule],
      componentProperties: { control },
    },
  );
  const hour = screen.getByRole('combobox', { name: 'Start, hour' });
  const minute = screen.getByRole('combobox', { name: 'Start, minute' });
  return { control, hour, minute, user: userEvent.setup() };
}

describe('TimePicker', () => {
  it('builds HH:mm from the two selects and clears', async () => {
    const { control, hour, minute, user } = await setup();
    expect(screen.getByRole('group', { name: 'Start' })).toBeInTheDocument();
    await user.selectOptions(hour, '09');
    expect(control.value).toBe('09:00');
    await user.selectOptions(minute, '45');
    expect(control.value).toBe('09:45');
    await user.selectOptions(hour, '');
    expect(control.value).toBe('');
  });

  it('keeps an off-step value', async () => {
    const { minute } = await setup('10:07');
    expect(minute).toHaveValue('07');
  });

  it('disables both selects', async () => {
    const { control, hour, minute } = await setup();
    control.disable();
    await Promise.resolve();
    expect(await screen.findByRole('combobox', { name: 'Start, hour' })).toBe(hour);
    expect(hour).toBeDisabled();
    expect(minute).toBeDisabled();
  });
});
