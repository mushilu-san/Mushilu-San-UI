import { fireEvent, screen, waitFor } from '@testing-library/angular';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { CodeBlock } from './code-block';

const tpl = '<div muiCodeBlock copyLabel="Copy code" [innerHTML]="html"></div>';
const html = '<p>x</p><pre class="shiki" style="--shiki-light: red"><code>npm i</code></pre>';

describe('CodeBlock', () => {
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  const render = () => renderTemplate(tpl, { imports: [CodeBlock], componentProperties: { html } });

  it('wraps each pre in an LTR frame and keeps its class and style', async () => {
    // Static markup: Angular's [innerHTML] sanitizer strips style attributes on its own.
    await renderTemplate(`<div muiCodeBlock>${html}</div>`, { imports: [CodeBlock] });
    const pre = document.querySelector('pre') as HTMLElement;
    await waitFor(() => expect(pre.parentElement).toHaveClass('mui-code-block'));
    expect(pre.parentElement).toHaveAttribute('dir', 'ltr');
    expect(pre).toHaveClass('shiki');
    expect(pre.getAttribute('style')).toContain('--shiki-light');
  });

  it('copies the code with the translated button', async () => {
    await render();
    fireEvent.click(await screen.findByRole('button', { name: 'Copy code' }));
    expect(writeText).toHaveBeenCalledWith('npm i');
  });

  it('decorates pre elements added later', async () => {
    await render();
    await screen.findByRole('button', { name: 'Copy code' });
    document.querySelector('[muiCodeBlock]')?.append(document.createElement('pre'));
    await waitFor(() => expect(screen.getAllByRole('button')).toHaveLength(2));
  });
});
