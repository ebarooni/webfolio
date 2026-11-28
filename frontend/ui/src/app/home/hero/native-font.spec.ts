import { describe, expect, it } from 'vitest';

// The specs run in Node. A module name in a variable keeps the Node module
// out of the browser types of this project.
const NODE_FS = 'node:fs';
const { readFileSync } = (await import(NODE_FS)) as {
  readFileSync: (path: string, encoding: 'utf8') => string;
};
const INDEX_HTML = readFileSync('src/index.html', 'utf8');
const STYLES = readFileSync('src/styles.css', 'utf8');

/** The inline script of index.html that sets data-platform. */
function platformScript(): string {
  const scripts = [...INDEX_HTML.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  const script = scripts.find(([, code]) => code.includes('data-platform'));
  if (!script) {
    throw new Error('index.html has no platform script');
  }
  return script[1];
}

/** Runs the script as a page load with the given user agent would. */
function platformFor(userAgent: string): string | null {
  const attributes = new Map<string, string>();
  const fakeDocument = {
    documentElement: {
      setAttribute: (name: string, value: string) =>
        attributes.set(name, value),
    },
  };

  // The script sees these stand-ins in place of the browser globals.
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const run = new Function('navigator', 'document', platformScript()) as (
    navigator: { userAgent: string },
    document: typeof fakeDocument,
  ) => void;
  run({ userAgent }, fakeDocument);

  return attributes.get('data-platform') ?? null;
}

describe('platform script in index.html', () => {
  it.each([
    {
      name: 'Mac',
      userAgent: 'Mozilla/5.0 (Macintosh)',
      platform: 'apple',
      font: 'ui-rounded',
    },
    {
      name: 'iPhone',
      userAgent: 'Mozilla/5.0 (iPhone)',
      platform: 'apple',
      font: 'ui-rounded',
    },
    {
      name: 'Android',
      userAgent: 'Mozilla/5.0 (Linux; Android 16)',
      platform: 'android',
      font: 'Roboto',
    },
    {
      name: 'Windows',
      userAgent: 'Mozilla/5.0 (Windows NT 10.0)',
      platform: 'windows',
      font: 'Segoe UI',
    },
  ])(
    'should pick a typical font for $name',
    ({ userAgent, platform, font }) => {
      expect(platformFor(userAgent)).toBe(platform);

      const rule = new RegExp(
        `\\[data-platform="${platform}"\\] \\.native-font \\{[^}]*${font}`,
      );
      expect(STYLES).toMatch(rule);
    },
  );

  it('should use the default font on other platforms', () => {
    expect(platformFor('Mozilla/5.0 (X11; Linux x86_64)')).toBe('other');
    expect(STYLES).toMatch(/\n\.native-font \{[^}]*Ubuntu/);
  });
});
