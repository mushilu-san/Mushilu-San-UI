import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { NumberInput } from './number-input';

async function setup(value: number | null = 5, attrs = '') {
  const control = new FormControl<number | null>(value);
  await renderTemplate(
    `<mui-number-input label="Qty" [min]="0" [max]="10" [formControl]="control" ${attrs} />`,
    { imports: [NumberInput, ReactiveFormsModule], componentProperties: { control } },
  );
  const field = screen.getByRole('spinbutton', { name: 'Qty' });
  return { control, field, user: userEvent.setup() };
}

describe('NumberInput', () => {
  it('steps with buttons and respects limits', async () => {
    const { control, user, field } = await setup(9);
    const up = screen.getByRole('button', { name: 'Increase Qty' });
    await user.click(up);
    await user.click(up);
    expect(control.value).toBe(10);
    expect(up).toHaveAttribute('aria-disabled', 'true');
    expect(field).toHaveAttribute('aria-valuenow', '10');
  });

  it('supports arrows, Page keys, Home and End', async () => {
    const { control, field, user } = await setup();
    await user.click(field);
    await user.keyboard('{ArrowUp}');
    expect(control.value).toBe(6);
    await user.keyboard('{PageDown}');
    expect(control.value).toBe(0);
    await user.keyboard('{End}');
    expect(control.value).toBe(10);
    await user.keyboard('{Home}');
    expect(control.value).toBe(0);
  });

  it('parses typing, clamps on blur and clears to null', async () => {
    const { control, field, user } = await setup();
    await user.clear(field);
    expect(control.value).toBeNull();
    await user.type(field, '25');
    await user.tab();
    expect(control.value).toBe(10);
  });

  it('avoids floating point drift and formats by locale', async () => {
    const { control, field, user } = await setup(0.1, '[step]="0.2" locale="de-DE"');
    expect(field).toHaveValue('0,1');
    await user.click(field);
    await user.keyboard('{ArrowUp}');
    expect(control.value).toBe(0.3);
    expect(field).toHaveValue('0,3');
  });

  it('does not change while disabled', async () => {
    const { control, user } = await setup();
    control.disable();
    await user.click(screen.getByRole('button', { name: 'Increase Qty' }));
    expect(control.value).toBe(5);
  });
});
