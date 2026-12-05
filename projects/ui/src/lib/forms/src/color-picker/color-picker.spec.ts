import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { ColorPicker } from './color-picker';

async function setup() {
  const control = new FormControl('#000000');
  await renderTemplate('<mui-color-picker label="Brand" [formControl]="control" />', {
    imports: [ColorPicker, ReactiveFormsModule],
    componentProperties: { control },
  });
  const field = screen.getByRole('textbox', { name: 'Brand hex value' });
  return { control, field, user: userEvent.setup() };
}

describe('ColorPicker', () => {
  it('checks the current swatch and picks by click and arrows', async () => {
    const { control, user } = await setup();
    expect(screen.getByRole('radio', { name: '#000000' })).toHaveAttribute('aria-checked', 'true');
    await user.click(screen.getByRole('radio', { name: '#dc2626' }));
    expect(control.value).toBe('#dc2626');
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '#d97706' })).toHaveFocus();
  });

  it('normalizes typed hex and flags invalid text', async () => {
    const { control, field, user } = await setup();
    await user.clear(field);
    await user.type(field, 'ABC');
    await user.tab();
    expect(control.value).toBe('#aabbcc');
    await user.clear(field);
    await user.type(field, 'nope');
    await user.tab();
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(control.value).toBe('#aabbcc');
  });

  it('ignores clicks while disabled', async () => {
    const { control, user } = await setup();
    control.disable();
    await user.click(screen.getByRole('radio', { name: '#dc2626' }));
    expect(control.value).toBe('#000000');
  });
});
