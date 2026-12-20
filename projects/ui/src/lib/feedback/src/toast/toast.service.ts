import { Injectable, signal } from '@angular/core';
import type { ToastOptions, ToastRef } from './toast.types';

const DEFAULT_DURATION = 5000;
/**
 * Maximum number of toasts rendered at once. When exceeded, the oldest `info`/`success` toast is
 * dropped first so unseen `warning`/`danger` toasts are kept; only if there are none is the oldest dropped.
 */
const MAX_TOASTS = 5;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private nextId = 0;

  private readonly _toasts = signal<ToastRef[]>([]);
  /** The currently visible toasts, oldest first. */
  readonly toasts = this._toasts.asReadonly();

  show(message: string, options: ToastOptions = {}): ToastRef {
    const ref: ToastRef = {
      id: this.nextId++,
      message,
      variant: options.variant ?? 'info',
      duration: options.duration ?? DEFAULT_DURATION,
      title: options.title,
    };
    this._toasts.update((list) => {
      const next = [...list, ref];
      while (next.length > MAX_TOASTS) {
        const droppable = next.findIndex((t) => t.variant === 'info' || t.variant === 'success');
        next.splice(droppable === -1 ? 0 : droppable, 1);
      }
      return next;
    });
    return ref;
  }

  info(message: string, options?: Omit<ToastOptions, 'variant'>): ToastRef {
    return this.show(message, { ...options, variant: 'info' });
  }

  success(message: string, options?: Omit<ToastOptions, 'variant'>): ToastRef {
    return this.show(message, { ...options, variant: 'success' });
  }

  warning(message: string, options?: Omit<ToastOptions, 'variant'>): ToastRef {
    return this.show(message, { ...options, variant: 'warning' });
  }

  danger(message: string, options?: Omit<ToastOptions, 'variant'>): ToastRef {
    return this.show(message, { ...options, variant: 'danger' });
  }

  dismiss(id: number): void {
    this._toasts.update((list) => list.filter((t) => t.id !== id));
  }

  clear(): void {
    this._toasts.set([]);
  }
}
