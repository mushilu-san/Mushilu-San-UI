import { afterAll, describe, expect, it, vi } from 'vitest';
import { renderComponent } from '../../../../core/testing';

// chart.js is an optional peer: when it is not installed the chart reports it and the app keeps running.
// The loader caches its import in module state, and other specs may already have loaded chart.js in
// the same worker, so mock the peer and load a fresh copy of the component after resetting modules.
describe('Chart without the optional chart.js peer', () => {
  afterAll(() => {
    vi.doUnmock('chart.js');
    vi.resetModules();
  });

  it('logs a clear install hint instead of throwing', async () => {
    vi.resetModules();
    vi.doMock('chart.js', () => {
      throw new Error('Cannot find module chart.js');
    });
    const { Chart } = await import('./chart');
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    await renderComponent(Chart, {
      inputs: { data: { labels: ['a'], datasets: [{ data: [1] }] } },
    });
    await vi.waitFor(() => expect(error).toHaveBeenCalled(), { timeout: 4000 });
    expect(String(error.mock.calls[0][0])).toContain('npm install chart.js');
    error.mockRestore();
  });
});
