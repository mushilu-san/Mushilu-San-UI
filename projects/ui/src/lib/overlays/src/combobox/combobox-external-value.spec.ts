import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Combobox } from './combobox';
import { ComboboxItem } from './combobox-item';

const IMPORTS = [Combobox, ComboboxItem];

const TEMPLATE = `
  <mui-combobox [value]="val" placeholder="Pick one">
    <mui-combobox-item value="angular">Angular Framework</mui-combobox-item>
    <mui-combobox-item value="react">React Library</mui-combobox-item>
  </mui-combobox>
`;

describe('Combobox with an externally set value', () => {
  it('shows the chosen item text (not the raw value) in the trigger', async () => {
    await renderTemplate(TEMPLATE, { imports: IMPORTS, componentProperties: { val: 'react' } });
    expect(screen.getByRole('button')).toHaveTextContent('React Library');
  });

  it('marks the matching option as selected when opened', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS, componentProperties: { val: 'react' } });
    await user.click(screen.getByRole('button'));
    expect(screen.getByRole('option', { name: /React Library/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('option', { name: /Angular Framework/ })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('search matches the visible text, not just the value', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS, componentProperties: { val: '' } });
    await user.click(screen.getByRole('button'));
    await user.type(screen.getByRole('searchbox'), 'library');
    const hidden = document.querySelector<HTMLElement>('mui-combobox-item');
    expect(hidden?.style.display).toBe('none');
  });

  it('ArrowDown from the search field moves focus to the first option', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS, componentProperties: { val: '' } });
    await user.click(screen.getByRole('button'));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveTextContent('Angular Framework');
  });
});
