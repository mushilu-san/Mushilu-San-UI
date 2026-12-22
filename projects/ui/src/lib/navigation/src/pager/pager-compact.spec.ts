import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Pager } from './pager';
import { PagerLink } from './pager-link';

describe('Pager compact series bar', () => {
  it('shows the status and keeps link names', async () => {
    await renderTemplate(
      `<mui-pager label="Series" status="Part 2 of 5" compact>
        <a muiPagerLink direction="previous" href="/1">Part 1</a>
      </mui-pager>`,
      { imports: [Pager, PagerLink] },
    );
    expect(screen.getByText('Part 2 of 5')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Part 1' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Series' })).toHaveAttribute('data-compact');
  });
});
