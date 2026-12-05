import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Kbd } from './kbd';

describe('Kbd', () => {
  it('keeps the native element and exposes a part', async () => {
    await renderTemplate('<kbd muiKbd>Esc</kbd>', { imports: [Kbd] });
    const key = screen.getByText('Esc');
    expect(key.tagName).toBe('KBD');
    expect(key).toHaveAttribute('part', 'root');
  });
});
