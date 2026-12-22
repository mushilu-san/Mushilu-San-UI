import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Timeline } from './timeline';
import { TimelineItem } from './timeline-item';

describe('Timeline', () => {
  it('is a named list of events', async () => {
    await renderTemplate(
      '<mui-timeline aria-label="History"><mui-timeline-item heading="Created" time="May" /><mui-timeline-item heading="Shipped">Done</mui-timeline-item></mui-timeline>',
      { imports: [Timeline, TimelineItem] },
    );
    expect(screen.getByRole('list', { name: 'History' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('May')).toBeInTheDocument();
    expect(screen.getByText('Done')).toBeInTheDocument();
  });

  it('renders the heading as a real heading when headingLevel is set', async () => {
    await renderTemplate(
      '<mui-timeline><mui-timeline-item heading="Role" headingLevel="3" /><mui-timeline-item heading="Plain" /></mui-timeline>',
      { imports: [Timeline, TimelineItem] },
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Role' })).toBeInTheDocument();
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });
});
