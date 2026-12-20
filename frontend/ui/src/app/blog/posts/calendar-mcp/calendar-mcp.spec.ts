import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { CalendarMcpPost } from './calendar-mcp';
import { CalendarMcpPostDe } from './calendar-mcp-de';
import { CalendarMcpPostNl } from './calendar-mcp-nl';

const TRANSLATIONS = [
  { component: CalendarMcpPost, prefix: '' },
  { component: CalendarMcpPostDe, prefix: '/de' },
  { component: CalendarMcpPostNl, prefix: '/nl' },
] as const;

// Everything the MCP server offers, as its README lists it.
const SERVER_FEATURES = [
  'getMethod',
  'listMethods',
  'searchMethods',
  'validateAndroidManifest',
  'validateInfoPlist',
  'docs://permissions/android',
  'docs://permissions/ios',
  'docs://web-behavior',
  'docs://error-codes',
  'docs://migration/9',
  'choose-access-level',
  'debug-permission-denied',
  'setup-for-platform',
] as const;

const IMAGE = 'ghcr.io/ebarooni/capacitor-calendar-mcp:';

describe('CalendarMcpPost', () => {
  for (const { component, prefix } of TRANSLATIONS) {
    describe(component.name, () => {
      function render(): ComponentFixture<unknown> {
        const fixture = TestBed.createComponent<unknown>(component);
        fixture.detectChanges();
        return fixture;
      }

      function text(fixture: ComponentFixture<unknown>): string {
        return (fixture.nativeElement as HTMLElement).textContent;
      }

      it('leaves the article title to the post page', () => {
        expect(render().debugElement.query(By.css('h1'))).toBeNull();
      });

      it('lists every tool, resource and prompt of the server', () => {
        const rows = render()
          .debugElement.queryAll(By.css('tbody th code'))
          .map((cell) => (cell.nativeElement as HTMLElement).textContent);

        expect(rows).toEqual([...SERVER_FEATURES]);
      });

      it('pins one image version in every docker command', () => {
        const versions = [
          ...text(render()).matchAll(/capacitor-calendar-mcp:(\d+\.\d+\.\d+)/g),
        ].map((match) => match[1]);

        expect(versions.length).toBe(2);
        expect(new Set(versions).size).toBe(1);
        expect(versions[0]).toMatch(/^\d+\.\d+\.\d+$/);
        expect(text(render())).toContain(IMAGE);
      });

      it('names the plugin and server versions it is based on', () => {
        const fixture = render();
        const note = (
          fixture.debugElement.query(By.css('p strong')).parent
            ?.nativeElement as HTMLElement
        ).textContent;
        const image = /capacitor-calendar-mcp:(\d+\.\d+\.\d+)/.exec(
          text(fixture),
        )?.[1];

        expect(note).toMatch(/\b9\.\d+\.\d+\b/);
        expect(image).toBeDefined();
        expect(note).toContain(image);
      });

      it('shows the setup of each client with the same URL', () => {
        const content = text(render());

        expect(content).toContain(
          `claude mcp add-json capacitor-calendar '{"type":"http","url":"http://localhost:8080/mcp"}'`,
        );
        expect(content).toContain('"mcpServers": {');
        expect(content).toContain('"servers": {');
        expect(
          content.match(/"url": "http:\/\/localhost:8080\/mcp"/g),
        ).toHaveLength(2);
      });

      it('links the guides, the plugin page and the server README', () => {
        const links = render()
          .debugElement.queryAll(By.css('a'))
          .map((link) =>
            (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
          );

        expect(links).toEqual(
          expect.arrayContaining([
            `${prefix}/blog/add-events-to-native-calendar-capacitor`,
            `${prefix}/blog/create-and-edit-calendars-ionic-capacitor`,
            `${prefix}/blog/migrate-capacitor-calendar-plugin-to-capacitor-9`,
            `${prefix}/plugins/capacitor-calendar`,
            'https://modelcontextprotocol.io',
            'https://www.npmjs.com/package/@ebarooni/capacitor-calendar',
            'https://github.com/ebarooni/capacitor-calendar/blob/main/mcp/README.md',
            'https://github.com/ebarooni/capacitor-calendar/pkgs/container/capacitor-calendar-mcp',
          ]),
        );
      });
    });
  }
});
