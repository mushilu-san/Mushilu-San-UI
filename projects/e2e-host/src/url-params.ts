/** `theme:dark;direction:rtl` → `{ theme: 'dark', direction: 'rtl' }`. */
export function parsePairs(value: string | null): Record<string, string> {
  const pairs = (value ?? '').split(';').filter((pair) => pair.includes(':'));
  return Object.fromEntries(
    pairs.map((pair) => {
      const colon = pair.indexOf(':');
      return [pair.slice(0, colon).trim(), pair.slice(colon + 1)];
    }),
  );
}

/** Story args from the URL: `true`, `false`, `null` and numbers are typed, the rest are strings. */
export function parseArgs(value: string | null): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(parsePairs(value)).map(([key, raw]) => [key, parseValue(raw)]),
  );
}

function parseValue(raw: string): unknown {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (raw === 'null') return null;
  return raw.trim() !== '' && Number.isFinite(Number(raw)) ? Number(raw) : raw;
}
