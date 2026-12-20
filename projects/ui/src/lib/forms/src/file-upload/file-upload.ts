import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ViewEncapsulation,
  booleanAttribute,
  computed,
  forwardRef,
  inject,
  input,
  model,
  numberAttribute,
  output,
  signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { injectLabels, useCva } from '@mushilu-san/ui';
import type { FileRejection } from './file-upload.types';

let nextId = 0;

/** Mirrors the native `accept` attribute: extensions, MIME types and `type/*`. */
function matchesAccept(file: File, accept: string): boolean {
  const rules = accept
    .split(',')
    .map((r) => r.trim().toLowerCase())
    .filter(Boolean);
  if (!rules.length) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

/**
 * FileUpload — dropzone with click to browse, validation, previews and per-file progress.
 * Validation here is for usability only; the server must check files again.
 */
@Component({
  selector: 'mui-file-upload',
  standalone: true,
  templateUrl: './file-upload.html',
  styleUrl: './file-upload.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.Emulated,
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => FileUpload), multi: true },
  ],
  host: {
    '[attr.part]': '"root"',
    '[attr.data-disabled]': 'isDisabled() || null',
  },
})
export class FileUpload implements ControlValueAccessor {
  protected readonly l = injectLabels();
  /** Chosen files. Two-way bindable with `[(value)]`. */
  value = model<File[]>([]);
  /** Accessible name and visible text of the dropzone. */
  label = input('Drop files here or click to browse');
  /** Allowed types, as in the native `accept` attribute. */
  accept = input('');
  /** Largest allowed file in bytes. `0` means no limit. */
  maxSize = input(0, { transform: numberAttribute });
  /** Largest number of files when `multiple`. `0` means no limit. */
  maxFiles = input(0, { transform: numberAttribute });
  /** Allows more than one file. */
  multiple = input(false, { transform: booleanAttribute });
  /** Upload progress (0 to 100) per file. */
  progress = input<ReadonlyMap<File, number>>(new Map());
  /** Disables the dropzone and remove buttons. */
  disabled = input(false, { transform: booleanAttribute });

  /** Emits the files that failed validation. */
  readonly rejected = output<FileRejection[]>();

  protected readonly hintId = `mui-file-hint-${++nextId}`;
  protected readonly dragging = signal(false);
  protected readonly errors = signal<string[]>([]);
  private readonly _cva = useCva<File[]>(this.disabled);
  protected readonly isDisabled = this._cva.isDisabled;
  private readonly urls = new Map<File, string>();

  protected readonly items = computed(() => {
    const files = this.value();
    const current = new Set(files);
    for (const [file, url] of this.urls) {
      if (!current.has(file)) {
        URL.revokeObjectURL(url);
        this.urls.delete(file);
      }
    }
    return files.map((file) => ({
      file,
      preview: this.previewUrl(file),
      size: this.format(file.size),
    }));
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      for (const url of this.urls.values()) URL.revokeObjectURL(url);
    });
  }

  protected onPick(event: Event): void {
    const field = event.currentTarget as HTMLInputElement;
    this.add(Array.from(field.files ?? []));
    field.value = '';
    this._cva.onTouched();
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (!this.isDisabled()) this.dragging.set(true);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    if (this.isDisabled()) return;
    this.add(Array.from(event.dataTransfer?.files ?? []));
    this._cva.onTouched();
  }

  protected remove(file: File): void {
    if (this.isDisabled()) return;
    this.commit(this.value().filter((f) => f !== file));
  }

  private add(files: File[]): void {
    if (!files.length) return;
    const limit = this.multiple() ? this.maxFiles() || Infinity : 1;
    const next = this.multiple() ? [...this.value()] : [];
    const rejections: FileRejection[] = [];
    for (const file of files) {
      if (!matchesAccept(file, this.accept())) rejections.push({ file, reason: 'type' });
      else if (this.maxSize() && file.size > this.maxSize())
        rejections.push({ file, reason: 'size' });
      else if (next.length >= limit) rejections.push({ file, reason: 'count' });
      else next.push(file);
    }
    const messages = {
      type: 'file type not allowed',
      size: `larger than ${this.format(this.maxSize())}`,
      count: 'too many files',
    };
    this.errors.set(rejections.map((r) => `${r.file.name}: ${messages[r.reason]}`));
    if (rejections.length) this.rejected.emit(rejections);
    if (rejections.length < files.length) this.commit(next);
  }

  private previewUrl(file: File): string | null {
    if (!file.type.startsWith('image/') || typeof URL.createObjectURL !== 'function') return null;
    const url = this.urls.get(file) ?? URL.createObjectURL(file);
    this.urls.set(file, url);
    return url;
  }

  private format(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  }

  private commit(next: File[]): void {
    this.value.set(next);
    this._cva.onChange(next);
  }

  writeValue(v: File[] | null): void {
    this.value.set(v ?? []);
    this.errors.set([]);
  }
  registerOnChange(fn: (v: File[]) => void): void {
    this._cva.registerOnChange(fn);
  }
  registerOnTouched(fn: () => void): void {
    this._cva.registerOnTouched(fn);
  }
  setDisabledState(isDisabled: boolean): void {
    this._cva.setDisabledState(isDisabled);
  }
}
