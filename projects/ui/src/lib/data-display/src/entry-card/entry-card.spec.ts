import { fireEvent, screen } from '@testing-library/angular';
import { describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { EntryCard } from './entry-card';

describe('EntryCard', () => {
  it('renders an h2 by default, with summary and meta', async () => {
    await renderTemplate(
      '<mui-entry-card heading="Post" summary="Short"><span slot="meta">May</span></mui-entry-card>',
      { imports: [EntryCard] },
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Post' })).toBeInTheDocument();
    expect(screen.getByText('Short')).toBeInTheDocument();
    expect(screen.getByText('May')).toBeInTheDocument();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('honors headingLevel and links the title', async () => {
    const onClick = vi.fn((e: MouseEvent) => e.preventDefault());
    await renderTemplate(
      '<mui-entry-card heading="Post" headingLevel="3" href="/p" (clicked)="onClick($event)" />',
      { imports: [EntryCard], componentProperties: { onClick } },
    );
    expect(screen.getByRole('heading', { level: 3 })).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'Post' });
    expect(link).toHaveAttribute('href', '/p');
    fireEvent.click(link);
    expect(onClick).toHaveBeenCalled();
  });
});
