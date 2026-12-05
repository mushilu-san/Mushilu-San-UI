import { screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Command } from './command';
import { CommandEmpty } from './command-empty';
import { CommandInput } from './command-input';
import { CommandItem } from './command-item';
import { CommandList } from './command-list';

const IMPORTS = [Command, CommandInput, CommandList, CommandEmpty, CommandItem];

const TEMPLATE = `
  <mui-command>
    <mui-command-input />
    <mui-command-list>
      <mui-command-empty>No results found.</mui-command-empty>
      <mui-command-item value="alpha">Alpha</mui-command-item>
      <mui-command-item value="beta">Beta</mui-command-item>
      <mui-command-item value="gamma">Gamma</mui-command-item>
    </mui-command-list>
  </mui-command>
`;

function emptyHost(): HTMLElement {
  return document.querySelector('mui-command-empty') as HTMLElement;
}

describe('Command empty state and keyboard navigation', () => {
  it('hides the empty message while no search is typed', async () => {
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    expect(emptyHost().style.display).toBe('none');
  });

  it('hides the empty message while some item matches', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    await user.type(screen.getByRole('textbox'), 'alp');
    expect(emptyHost().style.display).toBe('none');
  });

  it('shows the empty message only when nothing matches', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    await user.type(screen.getByRole('textbox'), 'zzz');
    expect(emptyHost().style.display).toBe('contents');
    await user.clear(screen.getByRole('textbox'));
    expect(emptyHost().style.display).toBe('none');
  });

  it('ArrowDown skips items hidden by the search', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    // "a" matches alpha, beta, gamma; "mm" matches only gamma
    await user.type(screen.getByRole('textbox'), 'mm');
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveTextContent('Gamma');
  });

  it('ArrowUp from the search input focuses the last visible item', async () => {
    const user = userEvent.setup();
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    await user.click(screen.getByRole('textbox'));
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toHaveTextContent('Gamma');
  });
});
