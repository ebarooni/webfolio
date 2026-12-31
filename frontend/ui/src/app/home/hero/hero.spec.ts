import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { Route } from '../../config/route';
import { HomeHero } from './hero';

describe('HomeHero', () => {
  let fixture: ComponentFixture<HomeHero>;

  function text(selector: string): string {
    const element = fixture.debugElement.query(By.css(selector))
      .nativeElement as HTMLElement;

    return element.textContent.replace(/\s+/g, ' ').trim();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeHero, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeHero);
    fixture.detectChanges();
  });

  it('should render the headline as one sentence', () => {
    expect(text('h1')).toBe(
      'Hi, I am Ehsan. I build cross-platform apps that feel native.',
    );
  });

  it('should set the platform font on the accent words', () => {
    const accent = fixture.debugElement.query(By.css('h1 span'))
      .nativeElement as HTMLElement;

    expect(accent.textContent.trim()).toBe('feel native');
    // The class takes its font from data-platform, see index.html.
    expect(accent.classList).toContain('native-font');
    expect(accent.style.fontFamily).toBe('');
  });

  it('should link to the projects and to the contact screen', () => {
    const links = fixture.debugElement
      .queryAll(By.css('section a'))
      .map((link) =>
        (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
      );

    expect(links).toEqual([`/${Route.PROJECTS}`, `/${Route.CONTACT}`]);
  });

  it('should show the name and the role next to the small portrait', () => {
    expect(text('app-portrait + p strong')).toBe('Ehsan Barooni');
    expect(text('app-portrait + p span')).toBe('Full stack software engineer');
  });

  it('should show the portrait once, with a decorative event card', () => {
    const portraits = fixture.debugElement.queryAll(By.css('app-portrait img'));

    expect(portraits).toHaveLength(1);
    expect((portraits[0].nativeElement as HTMLImageElement).alt).toBe(
      'Portrait of Ehsan Barooni',
    );
    expect(text('app-calendar-event[aria-hidden="true"]')).toContain(
      'Coffee with Ehsan',
    );
  });
});
