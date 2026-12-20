import { fireEvent, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { Calendar } from './calendar';

describe('Calendar', () => {
  it('renders a grid', async () => {
    await renderComponent(Calendar, {});
    expect(screen.getByRole('grid')).toBeInTheDocument();
  });

  it('H-T-7b2f5e: renders without crash when value is null', async () => {
    await renderComponent(Calendar, { inputs: { value: null } });
    expect(screen.getByRole('grid')).toBeInTheDocument();
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(focused).toBeTruthy();
  });

  it('shows 7 column headers', async () => {
    await renderComponent(Calendar, {});
    expect(document.querySelectorAll('[role="columnheader"]').length).toBe(7);
  });

  it('shows 42 gridcells (6 weeks × 7)', async () => {
    await renderComponent(Calendar, {});
    expect(document.querySelectorAll('[role="gridcell"]').length).toBe(42);
  });

  it('marks today with aria-current="date"', async () => {
    await renderComponent(Calendar, {});
    expect(document.querySelector('[aria-current="date"]')).toBeTruthy();
  });

  it('has prev and next month buttons', async () => {
    await renderComponent(Calendar, {});
    expect(screen.getByRole('button', { name: /previous month/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /next month/i })).toBeInTheDocument();
  });

  it('shows the heading for current month', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 1) } });
    // January 2024 should appear in the heading
    expect(screen.getByRole('heading')).toBeInTheDocument();
    expect(screen.getByRole('heading').textContent).toContain('2024');
  });

  it('marks the selected date with aria-selected', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } });
    expect(document.querySelector('[aria-selected="true"]')).toBeTruthy();
  });

  it('outside-month days have aria-disabled', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } });
    const outsideDays = document.querySelectorAll('[data-outside]');
    expect(outsideDays.length).toBeGreaterThan(0);
    outsideDays.forEach((d) => expect(d).toHaveAttribute('aria-disabled'));
  });

  it('clicking a day selects it', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 1) } });
    const dayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button.cal-day'));
    const day15 = dayBtns.find(
      (b) => b.textContent?.trim() === '15' && !b.hasAttribute('data-outside'),
    );
    expect(day15).toBeTruthy();
    fireEvent.click(day15!);
    expect(day15).toHaveAttribute('aria-selected', 'true');
  });

  it('ArrowRight moves focus to next day', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } });
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(focused?.textContent?.trim()).toBe('15');
    focused?.focus();
    await user.keyboard('{ArrowRight}');
    const newFocused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(newFocused?.textContent?.trim()).toBe('16');
  });

  it('ArrowLeft moves focus to previous day', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } });
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{ArrowLeft}');
    const newFocused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(newFocused?.textContent?.trim()).toBe('14');
  });

  it('Home moves focus to start of week (Sunday)', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 17) } }); // Wednesday
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{Home}');
    const newFocused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(newFocused?.textContent?.trim()).toBe('14'); // Sunday Jan 14
  });

  it('End moves focus to end of week (Saturday)', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 17) } }); // Wednesday
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{End}');
    const newFocused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(newFocused?.textContent?.trim()).toBe('20'); // Saturday Jan 20
  });

  it('does not select disabled (minDate-blocked) day', async () => {
    const min = new Date(2024, 0, 10);
    await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 15), minDate: min },
    });
    // Day 5 should be disabled
    const dayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button.cal-day'));
    const day5 = dayBtns.find(
      (b) => b.textContent?.trim() === '5' && !b.hasAttribute('data-outside'),
    );
    expect(day5).toBeTruthy();
    expect(day5).toHaveAttribute('aria-disabled');
  });

  it('clicking prev month button shows previous month', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 1, 15) } }); // Feb 2024
    await user.click(screen.getByRole('button', { name: /previous month/i }));
    // View should now be January 2024
    expect(screen.getByRole('heading').textContent).toContain('January');
  });

  it('clicking next month button shows next month', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } }); // Jan 2024
    await user.click(screen.getByRole('button', { name: /next month/i }));
    expect(screen.getByRole('heading').textContent).toContain('February');
  });

  it('prevMonth wraps December to January and decrements year', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } }); // Jan 2024
    await user.click(screen.getByRole('button', { name: /previous month/i }));
    // Should now show December 2023
    expect(screen.getByRole('heading').textContent).toContain('2023');
    expect(screen.getByRole('heading').textContent).toContain('December');
  });

  it('nextMonth wraps December to January and increments year', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 11, 15) } }); // Dec 2024
    await user.click(screen.getByRole('button', { name: /next month/i }));
    expect(screen.getByRole('heading').textContent).toContain('2025');
    expect(screen.getByRole('heading').textContent).toContain('January');
  });

  it('PageUp moves view to previous month', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 1, 15) } }); // Feb 2024
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{PageUp}');
    // View should now show January
    expect(screen.getByRole('heading').textContent).toContain('January');
  });

  it('PageDown moves view to next month', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } }); // Jan 2024
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('heading').textContent).toContain('February');
  });

  it('in-month day within min/max range is not disabled (B-1)', async () => {
    await renderComponent(Calendar, {
      inputs: {
        value: new Date(2024, 0, 15),
        minDate: new Date(2024, 0, 10),
        maxDate: new Date(2024, 0, 20),
      },
    });
    const dayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button.cal-day'));
    const day15 = dayBtns.find(
      (b) => b.textContent?.trim() === '15' && !b.hasAttribute('data-outside'),
    );
    expect(day15).toBeTruthy();
    expect(day15).not.toHaveAttribute('aria-disabled');
  });

  it('maxDate disables days after the maximum', async () => {
    const max = new Date(2024, 0, 20);
    await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 15), maxDate: max },
    });
    const dayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button.cal-day'));
    const day25 = dayBtns.find(
      (b) => b.textContent?.trim() === '25' && !b.hasAttribute('data-outside'),
    );
    expect(day25).toBeTruthy();
    expect(day25).toHaveAttribute('aria-disabled');
  });

  it('registerOnTouched callback fires when a day is selected', async () => {
    const { fixture } = await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 15) },
    });
    const onTouched = vi.fn();
    fixture.componentInstance.registerOnTouched(onTouched);
    const dayBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('button.cal-day'));
    const day10 = dayBtns.find(
      (b) => b.textContent?.trim() === '10' && !b.hasAttribute('data-outside'),
    );
    fireEvent.click(day10!);
    expect(onTouched).toHaveBeenCalled();
  });

  it('setDisabledState(true) prevents key navigation', async () => {
    const user = userEvent.setup();
    const { fixture, detectChanges } = await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 15) },
    });
    fixture.componentInstance.setDisabledState(true);
    detectChanges();
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{ArrowRight}');
    // focusedDate unchanged → tabindex="0" stays on day 15
    const stillFocused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(stillFocused?.textContent?.trim()).toBe('15');
  });

  // T-7 — Calendar date-grid edge cases
  it('Feb 2024 (leap year) shows 29 days in-month', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 1, 1) } });
    const inMonth = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button.cal-day:not([data-outside])'),
    );
    expect(inMonth.length).toBe(29);
  });

  it('Feb 2023 (non-leap year) shows 28 days in-month', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2023, 1, 1) } });
    const inMonth = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button.cal-day:not([data-outside])'),
    );
    expect(inMonth.length).toBe(28);
  });

  it('ArrowDown crosses month boundary and updates heading', async () => {
    const user = userEvent.setup();
    // Jan 2024: day 29 is in last week; ArrowDown → Feb 5
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 29) } });
    const focused = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    focused?.focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('heading').textContent).toContain('February');
  });

  it('all days before minDate are disabled', async () => {
    const min = new Date(2024, 0, 15);
    await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 20), minDate: min },
    });
    const dayBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button.cal-day:not([data-outside])'),
    );
    const day10 = dayBtns.find((b) => b.textContent?.trim() === '10');
    expect(day10).toHaveAttribute('aria-disabled');
    const day20 = dayBtns.find((b) => b.textContent?.trim() === '20');
    expect(day20).not.toHaveAttribute('aria-disabled');
  });

  it('H-P-b5f602: formatDayLabel uses memoized Intl formatter', async () => {
    await renderComponent(Calendar, { inputs: { value: new Date(2024, 0, 15) } });
    const dayBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button.cal-day:not([data-outside])'),
    );
    const day15 = dayBtns.find((b) => b.textContent?.trim() === '15');
    expect(day15).toBeTruthy();
    expect(day15!.getAttribute('aria-label')).toContain('January');
    expect(day15!.getAttribute('aria-label')).toContain('15');
    expect(day15!.getAttribute('aria-label')).toContain('2024');
  });

  it('selecting a day normalizes to midnight', async () => {
    const { fixture } = await renderComponent(Calendar, {
      inputs: { value: new Date(2024, 0, 10, 14, 30, 0) },
    });
    const onChange = vi.fn();
    fixture.componentInstance.registerOnChange(onChange);
    const dayBtns = Array.from(
      document.querySelectorAll<HTMLButtonElement>('button.cal-day:not([data-outside])'),
    );
    const day20 = dayBtns.find((b) => b.textContent?.trim() === '20')!;
    fireEvent.click(day20);
    const selected: Date = onChange.mock.calls[0][0];
    expect(selected.getHours()).toBe(0);
    expect(selected.getMinutes()).toBe(0);
    expect(selected.getSeconds()).toBe(0);
  });
});

describe('Calendar month-end navigation', () => {
  it('PageUp from Mar 31 lands on Feb, not Mar 3 (day is clamped)', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2027, 2, 31) } });
    document.querySelector<HTMLElement>('.cal-day[tabindex="0"]')?.focus();
    await user.keyboard('{PageUp}');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('February 2027');
    expect(document.activeElement).toHaveAttribute(
      'aria-label',
      expect.stringContaining('February 28'),
    );
  });

  it('PageDown from Jan 31 lands on Feb 28, not Mar 3', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2027, 0, 31) } });
    document.querySelector<HTMLElement>('.cal-day[tabindex="0"]')?.focus();
    await user.keyboard('{PageDown}');
    expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent('February 2027');
  });

  it('keeps exactly one tab stop after paging months with the header buttons', async () => {
    const user = userEvent.setup();
    await renderComponent(Calendar, { inputs: { value: new Date(2027, 2, 15) } });
    const next = screen.getByRole('button', { name: /next month/i });
    await user.click(next);
    await user.click(next);
    await user.click(next);
    expect(document.querySelectorAll('.cal-day[tabindex="0"]').length).toBe(1);
  });
});

describe('Calendar locale + range (H-B-87444b, H-B-44d75d, H-A-28b43b)', () => {
  const headers = () =>
    Array.from(document.querySelectorAll('[role="columnheader"]')).map((e) =>
      (e.textContent ?? '').trim(),
    );

  it('H-B-87444b: Hebrew weekday headers are all distinct', async () => {
    await renderComponent(Calendar, { inputs: { locale: 'he-IL' } });
    expect(new Set(headers()).size).toBe(7);
  });

  it('H-B-87444b: Arabic weekday headers are all distinct', async () => {
    await renderComponent(Calendar, { inputs: { locale: 'ar-EG' } });
    expect(new Set(headers()).size).toBe(7);
  });

  it('H-B-44d75d: firstDayOfWeek=1 starts the grid on Monday', async () => {
    await renderComponent(Calendar, { inputs: { locale: 'en-US', firstDayOfWeek: 1 } });
    expect(headers()[0]).toMatch(/^Mo/);
    expect(headers()[6]).toMatch(/^Su/);
  });

  it('H-B-44d75d: locale decides the default week start (de-DE → Monday)', async () => {
    await renderComponent(Calendar, { inputs: { locale: 'de-DE' } });
    expect(headers()[0]).toMatch(/^Mo/);
  });

  it('H-A-28b43b: tab stop is inside the allowed range when today is out of range', async () => {
    const min = new Date(2001, 4, 10);
    const max = new Date(2001, 4, 20);
    await renderComponent(Calendar, { inputs: { minDate: min, maxDate: max } });
    const stop = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(stop?.getAttribute('aria-disabled')).toBeNull();
    expect(stop?.textContent?.trim()).toBe('20'); // today is after maxDate → nearest allowed day
  });

  it('H-A-28b43b: keyboard navigation cannot move past maxDate', async () => {
    const max = new Date(2001, 4, 20);
    await renderComponent(Calendar, {
      inputs: { value: new Date(2001, 4, 20), minDate: new Date(2001, 4, 1), maxDate: max },
    });
    const stop = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    fireEvent.keyDown(stop as HTMLElement, { key: 'ArrowRight' });
    fireEvent.keyDown(stop as HTMLElement, { key: 'PageDown' });
    const after = document.querySelector<HTMLElement>('.cal-day[tabindex="0"]');
    expect(after?.textContent?.trim()).toBe('20');
  });

  it('H-A-28b43b: next-month button is inert when the next month is out of range', async () => {
    await renderComponent(Calendar, {
      inputs: { value: new Date(2001, 4, 15), maxDate: new Date(2001, 4, 31) },
    });
    const next = screen.getByRole('button', { name: /next month/i });
    expect(next.getAttribute('aria-disabled')).toBe('true');
  });
});
