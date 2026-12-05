import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { fireEvent, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderTemplate } from '../../../../core/testing';
import { FileUpload } from './file-upload';

const file = (name: string, type = 'text/plain', size = 4) =>
  new File(['x'.repeat(size)], name, { type });

async function setup(attrs = '', extra: Record<string, unknown> = {}) {
  const control = new FormControl<File[]>([]);
  const rejected = vi.fn();
  await renderTemplate(
    `<mui-file-upload label="Attach" [formControl]="control" (rejected)="rejected($event)" ${attrs} />`,
    {
      imports: [FileUpload, ReactiveFormsModule],
      componentProperties: { control, rejected, ...extra },
    },
  );
  const input = document.querySelector<HTMLInputElement>('input[type=file]')!;
  const zone = document.querySelector('[part="dropzone"]')!;
  const drop = (...files: File[]) => fireEvent.drop(zone, { dataTransfer: { files } });
  return { control, rejected, input, drop, user: userEvent.setup({ applyAccept: false }) };
}

describe('FileUpload', () => {
  it('names the input from the label', async () => {
    const { input } = await setup();
    expect(screen.getByLabelText(/Attach/)).toBe(input);
  });

  it('takes files from the picker and removes them', async () => {
    const { control, input, user } = await setup('multiple');
    await user.upload(input, [file('a.txt'), file('b.txt')]);
    expect(control.value?.map((f) => f.name)).toEqual(['a.txt', 'b.txt']);
    await user.click(screen.getByRole('button', { name: 'Remove a.txt' }));
    expect(control.value?.map((f) => f.name)).toEqual(['b.txt']);
  });

  it('keeps one file without multiple', async () => {
    const { control, drop } = await setup();
    drop(file('a.txt'));
    drop(file('b.txt'), file('c.txt'));
    expect(control.value?.map((f) => f.name)).toEqual(['b.txt']);
  });

  it('rejects wrong type, size and count', async () => {
    const { control, rejected, drop } = await setup(
      'multiple accept=".txt,image/*" maxSize="10" maxFiles="1"',
    );
    drop(
      file('a.pdf', 'application/pdf'),
      file('big.txt', 'text/plain', 20),
      file('ok.png', 'image/png'),
      file('extra.txt'),
    );
    expect(control.value?.map((f) => f.name)).toEqual(['ok.png']);
    expect(rejected.mock.calls[0]?.[0].map((r: { reason: string }) => r.reason)).toEqual([
      'type',
      'size',
      'count',
    ]);
    expect(await screen.findByText('a.pdf: file type not allowed')).toBeInTheDocument();
  });

  it('shows progress per file', async () => {
    const a = file('a.txt');
    const { drop } = await setup('[progress]="progress"', { progress: new Map([[a, 40]]) });
    drop(a);
    expect(
      await screen.findByRole('progressbar', { name: 'Upload progress of a.txt' }),
    ).toHaveAttribute('value', '40');
  });

  it('ignores drops while disabled', async () => {
    const { control, drop, input } = await setup();
    control.disable();
    drop(file('a.txt'));
    expect(control.value).toEqual([]);
    expect(await screen.findByLabelText(/Attach/)).toBe(input);
  });
});
