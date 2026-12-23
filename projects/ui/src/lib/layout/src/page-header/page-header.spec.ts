import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { PageHeader } from './page-header';

describe('PageHeader', () => {
  it('renders a level 1 heading, description and actions', async () => {
    await renderTemplate(
      '<mui-page-header heading="Users" description="Everyone"><button muiPageActions>Add</button></mui-page-header>',
      { imports: [PageHeader] },
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Users' })).toBeInTheDocument();
    expect(screen.getByText('Everyone')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Add' }).closest('.actions')).not.toBeNull();
  });
});

describe('PageHeader level', () => {
  it('uses the given heading level', async () => {
    await renderTemplate('<mui-page-header heading="Sub" level="2" />', { imports: [PageHeader] });
    expect(screen.getByRole('heading', { level: 2, name: 'Sub' })).toBeInTheDocument();
  });
});

describe('PageHeader element', () => {
  it('renders a native heading element', async () => {
    await renderTemplate('<mui-page-header heading="Real" level="3" />', { imports: [PageHeader] });
    expect(screen.getByRole('heading', { name: 'Real' }).tagName).toBe('H3');
  });
});
