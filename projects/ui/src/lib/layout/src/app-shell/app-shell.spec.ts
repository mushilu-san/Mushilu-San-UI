import { screen, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { AppShell } from './app-shell';

const ITEMS = [
  { key: 'roster', label: 'חיילים' },
  { key: 'attendance', label: 'נוכחות', href: '#/attendance' },
];

async function shell(extra = '', props: Record<string, unknown> = {}) {
  return renderTemplate(
    `<mui-app-shell [navItems]="items" [(current)]="cur" heading="פלוגה ג" ${extra} (navigate)="nav($event)">
       <span muiShellBrand>לוגו</span><button muiShellActions type="button">יציאה</button>
       <p>תוכן העמוד</p>
     </mui-app-shell>`,
    { imports: [AppShell], componentProperties: { items: ITEMS, cur: 'roster', nav: vi.fn(), ...props } },
  );
}

describe('AppShell', () => {
  it('defaults to rtl and he-IL; dir and lang inputs override', async () => {
    const { container } = await shell();
    const host = container.querySelector('mui-app-shell')!;
    expect(host.getAttribute('dir')).toBe('rtl');
    expect(host.getAttribute('lang')).toBe('he-IL');
  });

  it('honours dir="ltr" and lang', async () => {
    const { container } = await shell('dir="ltr" lang="en-US"');
    const host = container.querySelector('mui-app-shell')!;
    expect(host.getAttribute('dir')).toBe('ltr');
    expect(host.getAttribute('lang')).toBe('en-US');
  });

  it('projects brand, actions and page content; shows the heading', async () => {
    await shell();
    expect(screen.getByText('לוגו')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'יציאה' })).toBeInTheDocument();
    expect(screen.getByText('תוכן העמוד')).toBeInTheDocument();
    expect(screen.getByText('פלוגה ג')).toBeInTheDocument();
  });

  it('renders two labelled navigation landmarks with the same entries', async () => {
    await shell();
    // The bottom bar is display:none until the narrow media query applies, so query the DOM directly.
    const navs = Array.from(document.querySelectorAll<HTMLElement>('nav[aria-label="ניווט ראשי"]'));
    expect(navs).toHaveLength(2);
    for (const nav of navs) {
      expect(within(nav).getByRole('button', { name: 'חיילים', hidden: true })).toBeInTheDocument();
      expect(within(nav).getByRole('link', { name: 'נוכחות', hidden: true })).toHaveAttribute('href', '#/attendance');
    }
  });

  it('marks the current entry with aria-current and updates it on pick, emitting navigate', async () => {
    const nav = vi.fn();
    await shell('', { nav });
    const [side] = screen.getAllByRole('navigation');
    expect(within(side!).getByRole('button', { name: 'חיילים' })).toHaveAttribute('aria-current', 'page');
    const link = within(side!).getByRole('link', { name: 'נוכחות' });
    link.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(link);
    expect(nav).toHaveBeenCalledWith(expect.objectContaining({ item: ITEMS[1] }));
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(within(side!).getByRole('button', { name: 'חיילים' })).not.toHaveAttribute('aria-current');
  });

  it('skip link moves focus to main', async () => {
    await shell();
    const skip = screen.getByRole('link', { name: 'דלג לתוכן הראשי' });
    skip.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(skip);
    expect(screen.getByRole('main')).toHaveFocus();
  });
});
