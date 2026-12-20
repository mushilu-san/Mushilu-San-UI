export interface DragCallbacks {
  onMove?: (event: PointerEvent) => void;
  onEnd?: (event: PointerEvent) => void;
  /** The browser took the gesture away (`pointercancel`, e.g. it started a scroll). Not a commit: do not treat as `onEnd`. */
  onCancel?: (event: PointerEvent) => void;
}

export interface DragSession {
  destroy(): void;
}

export function createDrag(doc: Document, callbacks: DragCallbacks): DragSession {
  const detach = (): void => {
    doc.removeEventListener('pointermove', onMove);
    doc.removeEventListener('pointerup', onUp);
    doc.removeEventListener('pointercancel', onCancel);
  };
  const onMove = (e: PointerEvent): void => callbacks.onMove?.(e);
  const onUp = (e: PointerEvent): void => {
    detach();
    callbacks.onEnd?.(e);
  };
  const onCancel = (e: PointerEvent): void => {
    detach();
    callbacks.onCancel?.(e);
  };

  doc.addEventListener('pointermove', onMove);
  doc.addEventListener('pointerup', onUp);
  doc.addEventListener('pointercancel', onCancel);

  return { destroy: detach };
}
