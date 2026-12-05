import { fireEvent } from '@testing-library/angular';
import { describe, expect, it } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { ResizableHandle } from './resizable-handle';
import { ResizablePanel } from './resizable-panel';
import { ResizablePanelGroup } from './resizable-panel-group';

const IMPORTS = [ResizablePanelGroup, ResizablePanel, ResizableHandle];

// A may grow to 90, but B may not shrink below 40: the pair always totals 100.
const TEMPLATE = `
  <mui-resizable-panel-group style="width:600px;height:400px;">
    <mui-resizable-panel [defaultSize]="60" [minSize]="10" [maxSize]="90">A</mui-resizable-panel>
    <mui-resizable-handle />
    <mui-resizable-panel [defaultSize]="40" [minSize]="40" [maxSize]="90">B</mui-resizable-panel>
  </mui-resizable-panel-group>
`;

function sizes(): number[] {
  return Array.from(document.querySelectorAll<HTMLElement>('mui-resizable-panel')).map((p) =>
    parseFloat(p.style.flexBasis),
  );
}

describe('Resizable panel limits', () => {
  it('does not let panels total more than 100% when the neighbour hits its minSize', async () => {
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    const handle = document.querySelector('mui-resizable-handle') as HTMLElement;
    fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true });
    fireEvent.keyDown(handle, { key: 'ArrowRight', shiftKey: true });
    const [a, b] = sizes();
    expect(b).toBeGreaterThanOrEqual(40);
    expect(a + b).toBeCloseTo(100);
  });

  it('shrinking A is also limited by B maxSize without breaking the total', async () => {
    await renderTemplate(TEMPLATE, { imports: IMPORTS });
    const handle = document.querySelector('mui-resizable-handle') as HTMLElement;
    for (let i = 0; i < 8; i++) fireEvent.keyDown(handle, { key: 'ArrowLeft', shiftKey: true });
    const [a, b] = sizes();
    expect(a).toBeGreaterThanOrEqual(10);
    expect(b).toBeLessThanOrEqual(90);
    expect(a + b).toBeCloseTo(100);
  });
});
