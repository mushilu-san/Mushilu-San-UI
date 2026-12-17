import { describe, expect, it, vi } from 'vitest';
import { renderComponent } from '../../../../core/testing';
import { Chart } from './chart';

// chart.js is an optional peer: when it is not installed the chart reports it and the app keeps running.
vi.mock('chart.js', () => {
  throw new Error('Cannot find module chart.js');
});

describe('Chart without the optional chart.js peer', () => {
  it('logs a clear install hint instead of throwing', async () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await renderComponent(Chart, {
      inputs: { data: { labels: ['a'], datasets: [{ data: [1] }] } },
    });
    await vi.waitFor(() => expect(error).toHaveBeenCalled(), { timeout: 5000 });
    expect(String(error.mock.calls[0][0])).toContain('npm install chart.js');
    error.mockRestore();
  });
});
