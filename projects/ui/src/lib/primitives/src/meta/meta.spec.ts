import { screen } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { Meta } from './meta';

describe('Meta', () => {
  it('projects each item without adding separator text', async () => {
    await renderTemplate('<mui-meta data-testid="m"><span>A</span><span>B</span></mui-meta>', {
      imports: [Meta],
    });
    expect(screen.getByTestId('m').textContent).toBe('AB');
  });
});
