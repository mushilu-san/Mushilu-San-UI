import { screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { AppShell } from './app-shell';

const ITEMS = [
  { key: 'roster', label: 'Soldiers' },
  { key: 'attendance', label: 'Attendance', href: '#/attendance' },
];

async function shell(extra = '', props: Record<string, unknown> = {}) {
  return renderTemplate(
    `<mui-app-shell [navItems]="items" [(current)]="cur" heading="Company C" ${extra} (navigate)="nav($event)">
       <span muiShellBrand>Logo</span><button muiShellActions type="button">Sign out</button>
       <p>Page content</p>
     </mui-app-shell>`,
    {
      imports: [AppShell],
      componentProperties: { items: ITEMS, cur: 'roster', nav: vi.fn(), ...props },
    },
  );
}

describe('AppShell', () => {
  it('leaves dir and lang to the page by default', async () => {
    const { container } = await shell();
    const host = container.querySelector('mui-app-shell')!;
    expect(host.hasAttribute('dir')).toBe(false);
    expect(host.hasAttribute('lang')).toBe(false);
  });

  it('sets dir and lang when given', async () => {
    const { container } = await shell('dir="rtl" lang="he-IL"');
    const host = container.querySelector('mui-app-shell')!;
    expect(host.getAttribute('dir')).toBe('rtl');
    expect(host.getAttribute('lang')).toBe('he-IL');
  });

  it('projects brand, actions and page content; shows the heading', async () => {
    await shell();
    expect(screen.getByText('Logo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Sign out' })).toBeInTheDocument();
    expect(screen.getByText('Page content')).toBeInTheDocument();
    expect(screen.getByText('Company C')).toBeInTheDocument();
  });

  it('renders two labelled navigation landmarks with the same entries', async () => {
    await shell();
    // The bottom bar is display:none until the narrow media query applies, so query the DOM directly.
    const navs = Array.from(
      document.querySelectorAll<HTMLElement>('nav[aria-label="Main navigation"]'),
    );
    expect(navs).toHaveLength(2);
    for (const nav of navs) {
      expect(
        within(nav).getByRole('button', { name: 'Soldiers', hidden: true }),
      ).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'Attendance', hidden: true })).toHaveAttribute(
        'href',
        '#/attendance',
      );
    }
  });

  it('marks the current entry with aria-current and updates it on pick, emitting navigate', async () => {
    const nav = vi.fn();
    await shell('', { nav });
    const [side] = screen.getAllByRole('navigation');
    expect(within(side!).getByRole('button', { name: 'Soldiers' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    const link = within(side!).getByRole('link', { name: 'Attendance' });
    link.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(link);
    expect(nav).toHaveBeenCalledWith(expect.objectContaining({ item: ITEMS[1] }));
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(within(side!).getByRole('button', { name: 'Soldiers' })).not.toHaveAttribute(
      'aria-current',
    );
  });

  it('skip link moves focus to main', async () => {
    await shell();
    const skip = screen.getByRole('link', { name: 'Skip to main content' });
    await userEvent.click(skip);
    expect(screen.getByRole('main')).toHaveFocus();
    expect(location.hash).toBe(''); // the skip link must not change the URL
  });
});
