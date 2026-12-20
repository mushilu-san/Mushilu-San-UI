const locks = new WeakMap<Document, { count: number; overflow: string; paddingRight: string }>();

/**
 * Locks page scrolling while a modal is open (native `<dialog>.showModal()` does not stop the
 * page behind from scrolling). Ref-counted per document, so nested/stacked modals share one lock.
 * Compensates for the scrollbar width to avoid layout shift. Returns an idempotent release function.
 */
export function lockScroll(doc: Document): () => void {
  const root = doc.documentElement;
  let state = locks.get(doc);
  if (!state) {
    state = { count: 0, overflow: root.style.overflow, paddingRight: root.style.paddingRight };
    locks.set(doc, state);
  }
  if (state.count === 0) {
    const view = doc.defaultView;
    const scrollbar = view ? view.innerWidth - root.clientWidth : 0;
    root.style.overflow = 'hidden';
    if (scrollbar > 0) {
      const current = parseFloat(view?.getComputedStyle(root).paddingRight ?? '0') || 0;
      root.style.paddingRight = `${current + scrollbar}px`;
    }
  }
  state.count++;
  let released = false;
  return () => {
    if (released) return;
    released = true;
    const s = locks.get(doc);
    if (!s) return;
    s.count--;
    if (s.count <= 0) {
      root.style.overflow = s.overflow;
      root.style.paddingRight = s.paddingRight;
      locks.delete(doc);
    }
  };
}
