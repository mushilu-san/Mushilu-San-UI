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

  it('sets hreflang on the link and lang/dir on heading and summary only', async () => {
    const { container } = await renderTemplate(
      '<mui-entry-card heading="שלום" href="/he" hreflang="he" headingLang="he" headingDir="rtl" summary="תקציר"><span slot="meta">May</span></mui-entry-card>',
      { imports: [EntryCard] },
    );
    expect(screen.getByRole('link')).toHaveAttribute('hreflang', 'he');
    const h = screen.getByRole('heading');
    expect(h).toHaveAttribute('lang', 'he');
    expect(h).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('תקציר')).toHaveAttribute('dir', 'rtl');
    expect(screen.getByText('May').closest('.meta')).not.toHaveAttribute('dir');
    expect(container.querySelector('mui-entry-card')).not.toHaveAttribute('lang');
  });

  it('reflects the row variant', async () => {
    const { container } = await renderTemplate('<mui-entry-card heading="P" variant="row" />', {
      imports: [EntryCard],
    });
    expect(container.querySelector('mui-entry-card')).toHaveAttribute('data-variant', 'row');
  });

  it('projects media and eyebrow before the title and sets the view transition name', async () => {
    await renderTemplate(
      '<mui-entry-card heading="Post" titleTransitionName="post-1"><img slot="media" alt="" src="x.png" /><span slot="eyebrow">May · 4 min</span></mui-entry-card>',
      { imports: [EntryCard] },
    );
    const heading = screen.getByRole('heading', { name: 'Post' });
    const media = document.querySelector('img') as HTMLElement;
    const eyebrow = screen.getByText('May · 4 min');
    const follows = (a: Node, b: Node) =>
      Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(media, eyebrow)).toBe(true);
    expect(follows(eyebrow, heading)).toBe(true);
    expect(heading.style.getPropertyValue('view-transition-name')).toBe('post-1');
  });
});
