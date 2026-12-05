import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { List } from './list';
import { ListItem } from './list-item';

describe('List', () => {
  it('has list semantics and projects start and end content', async () => {
    await renderTemplate(
      '<mui-list aria-label="Files"><mui-list-item title="a.ts" description="1 KB"><span muiListStart>S</span><button muiListEnd>Open</button></mui-list-item></mui-list>',
      { imports: [List, ListItem] },
    );
    expect(screen.getByRole('list', { name: 'Files' })).toBeInTheDocument();
    const item = screen.getByRole('listitem');
    expect(item).toHaveTextContent(/S\s*a\.ts\s*1 KB\s*Open/);
  });
});
