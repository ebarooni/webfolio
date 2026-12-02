import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { Capacitor9MigrationPost } from './capacitor-9-migration';
import { Capacitor9MigrationPostDe } from './capacitor-9-migration-de';
import { Capacitor9MigrationPostNl } from './capacitor-9-migration-nl';

const TRANSLATIONS = [
  { component: Capacitor9MigrationPost, prefix: '' },
  { component: Capacitor9MigrationPostDe, prefix: '/de' },
  { component: Capacitor9MigrationPostNl, prefix: '/nl' },
] as const;

// The methods whose resolved keys changed in the Capacitor 9 release.
const CHANGED_METHODS = [
  'listCalendars()',
  'getDefaultCalendar()',
  'checkAllPermissions()',
  'requestAllPermissions()',
  'deleteEventsById()',
  'deleteRemindersById()',
  'getRemindersLists()',
  'getDefaultRemindersList()',
] as const;

describe('Capacitor9MigrationPost', () => {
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

      it('lists every method with new result keys', () => {
        const rows = render()
          .debugElement.queryAll(By.css('tbody th code'))
          .map((cell) => (cell.nativeElement as HTMLElement).textContent);

        expect(rows).toEqual(expect.arrayContaining([...CHANGED_METHODS]));
      });

      it('shows the install commands and the code before and after', () => {
        const content = text(render());

        expect(content).toContain(
          'npm install @ebarooni/capacitor-calendar@latest',
        );
        expect(content).toContain(
          'npm install @ebarooni/capacitor-calendar@latest-8',
        );
        expect(content).toContain(
          'const { result: calendars } = await CapacitorCalendar.listCalendars();',
        );
        expect(content).toContain(
          'const { calendars } = await CapacitorCalendar.listCalendars();',
        );
        expect(content).toContain('event.location == null');
      });

      it('links the guides, the plugin page and the release notes', () => {
        const links = render()
          .debugElement.queryAll(By.css('a'))
          .map((link) =>
            (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
          );

        expect(links).toEqual(
          expect.arrayContaining([
            `${prefix}/blog/add-events-to-native-calendar-capacitor`,
            `${prefix}/blog/create-and-edit-calendars-ionic-capacitor`,
            `${prefix}/plugins/capacitor-calendar`,
            'https://capacitorjs.com/docs/updating/9-0',
            'https://github.com/ebarooni/capacitor-calendar/blob/main/BREAKING.md',
            'https://github.com/ebarooni/capacitor-calendar/blob/main/CHANGELOG.md',
          ]),
        );
      });
    });
  }
});
