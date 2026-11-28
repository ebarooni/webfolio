import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { CalendarManagementPost } from './calendar-management';
import { CalendarManagementPostDe } from './calendar-management-de';
import { CalendarManagementPostNl } from './calendar-management-nl';

const TRANSLATIONS = [
  { component: CalendarManagementPost, prefix: '' },
  { component: CalendarManagementPostDe, prefix: '/de' },
  { component: CalendarManagementPostNl, prefix: '/nl' },
] as const;

describe('CalendarManagementPost', () => {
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

      it('shows the calendar calls', () => {
        const content = text(render());

        expect(content).toContain('CapacitorCalendar.createCalendar({');
        expect(content).toContain('CapacitorCalendar.modifyCalendar({');
        expect(content).toContain('CapacitorCalendar.deleteCalendar({ id })');
        expect(content).toContain('CapacitorCalendar.listCalendars()');
        expect(content).toContain('calendarId: id');
      });

      it('links the first guide and the plugin page in its language', () => {
        const links = render()
          .debugElement.queryAll(By.css('a'))
          .map((link) =>
            (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
          );

        expect(links).toEqual(
          expect.arrayContaining([
            `${prefix}/blog/add-events-to-native-calendar-capacitor`,
            `${prefix}/plugins/capacitor-calendar`,
            'https://ebarooni.github.io/capacitor-calendar/',
            'https://github.com/ebarooni/capacitor-calendar',
          ]),
        );
      });

      // The plugin docs are the source for anything that changes per release.
      it('states no plugin version', () => {
        expect(text(render())).not.toMatch(/\bv?\d+\.\d+\.\d+\b/);
      });
    });
  }
});
