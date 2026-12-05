import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { fireEvent, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Rating } from './rating';

async function setup(attrs = '') {
  const control = new FormControl(2);
  await renderTemplate(`<mui-rating label="Score" [formControl]="control" ${attrs} />`, {
    imports: [Rating, ReactiveFormsModule],
    componentProperties: { control },
  });
  const slider = screen.getByRole('slider', { name: 'Score' });
  return { control, slider, user: userEvent.setup() };
}

describe('Rating', () => {
  it('exposes slider values', async () => {
    const { slider } = await setup();
    expect(slider).toHaveAttribute('aria-valuenow', '2');
    expect(slider).toHaveAttribute('aria-valuetext', '2 of 5');
  });

  it('changes by keyboard in half steps and stays in range', async () => {
    const { control, user } = await setup('half');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(control.value).toBe(2.5);
    await user.keyboard('{End}{ArrowUp}');
    expect(control.value).toBe(5);
    await user.keyboard('{Home}{ArrowDown}');
    expect(control.value).toBe(0);
  });

  it('sets the score by click', async () => {
    const { control } = await setup();
    fireEvent.click(document.querySelectorAll('[part="star"]')[3]!);
    expect(control.value).toBe(4);
  });

  it('does not change when readonly or disabled', async () => {
    const { control, user } = await setup('readonly');
    await user.tab();
    await user.keyboard('{End}');
    control.disable();
    fireEvent.click(document.querySelectorAll('[part="star"]')[4]!);
    expect(control.value).toBe(2);
  });
});
