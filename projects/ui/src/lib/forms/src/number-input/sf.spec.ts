import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { NumberInput } from './number-input';

@Component({
  selector: 'mui-sf-host',
  imports: [NumberInput, FormField],
  template: '<mui-number-input label="Qty" [formField]="f.qty" />',
})
class Host {
  readonly model = signal<{ qty: number | null }>({ qty: 3 });
  readonly f = form(this.model);
}

describe('H-B-b8f30d: NumberInput with Signal Forms', () => {
  it('binds via [formField] in both directions', async () => {
    const { fixture } = await renderComponent(Host, {});
    const input = screen.getByRole<HTMLInputElement>('spinbutton');
    expect(input.value).toBe('3');
    await userEvent.clear(input);
    await userEvent.type(input, '7');
    expect((fixture.componentInstance as Host).model().qty).toBe(7);
  });
});
