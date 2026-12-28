import { parsePairs } from './url-params';

/**
 * Controls for browsing a story by hand. Only added with `&toolbar=1`, so the E2E specs see
 * nothing but the story. Every control rewrites the URL and reloads, which keeps it shareable.
 */
export function addToolbar(params: URLSearchParams): void {
  const globals = parsePairs(params.get('globals'));
  const reload = (changes: Record<string, string>): void => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) next.set(key, value);
    location.search = next.toString();
  };
  const toggle = (label: string, key: string, on: string, off: string): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-pressed', String(globals[key] === on));
    button.onclick = () => {
      const value = globals[key] === on ? off : on;
      reload({
        globals: Object.entries({ ...globals, [key]: value })
          .map((pair) => pair.join(':'))
          .join(';'),
      });
    };
    return button;
  };

  const all = document.createElement('a');
  all.href = location.pathname;
  all.textContent = 'All stories';

  const args = document.createElement('input');
  args.name = 'args';
  args.value = params.get('args') ?? '';
  args.placeholder = 'variant:ghost;disabled:true';
  args.setAttribute('aria-label', 'Story args');

  const form = document.createElement('form');
  form.className = 'story-toolbar';
  form.onsubmit = (event) => {
    event.preventDefault();
    reload({ args: args.value });
  };
  const apply = document.createElement('button');
  apply.textContent = 'Apply';
  form.append(
    all,
    toggle('Dark', 'theme', 'dark', 'light'),
    toggle('RTL', 'direction', 'rtl', 'ltr'),
    args,
    apply,
  );
  document.body.append(form);
}
