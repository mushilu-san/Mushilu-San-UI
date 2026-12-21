import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Heading } from './heading';

describe('Heading', () => {
  it('keeps the native heading level', async () => {
    await renderTemplate('<h3 muiHeading>Title</h3>', { imports: [Heading] });
    expect(screen.getByRole('heading', { level: 3, name: 'Title' }).tagName).toBe('H3');
  });

  it('sets data-size only when a size is given', async () => {
    await renderTemplate('<h2 muiHeading size="h4">A</h2><h2 muiHeading>B</h2>', {
      imports: [Heading],
    });
    expect(screen.getByText('A')).toHaveAttribute('data-size', 'h4');
    expect(screen.getByText('B')).not.toHaveAttribute('data-size');
  });
});
