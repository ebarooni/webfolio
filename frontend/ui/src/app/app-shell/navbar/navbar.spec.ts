import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import type { Language } from '../../config/languages';
import type { Theme } from '../../config/themes-array';
import { LanguageSwitch } from '../language-switch/language-switch';
import { ThemeSwitch } from '../theme-switch/theme-switch';
import { Navbar } from './navbar';

describe('Navbar', () => {
  let fixture: ComponentFixture<Navbar>;
  let component: Navbar;

  function linkTexts(): string[] {
    return fixture.debugElement
      .queryAll(By.css('nav a'))
      .map((link) =>
        (link.nativeElement as HTMLAnchorElement).textContent.trim(),
      );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Navbar, localizationTestingModule()],
      // The language links navigate. Every address is a page here.
      providers: [provideRouter([{ path: '**', children: [] }])],
    }).compileComponents();

    fixture = TestBed.createComponent(Navbar);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('selectedTheme', 'light');
    fixture.componentRef.setInput('selectedLanguage', 'en');
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render every link once', () => {
    expect(fixture.debugElement.queryAll(By.css('nav'))).toHaveLength(1);
    expect(linkTexts()).toEqual(['Work', 'Writing', 'About', 'Contact']);
  });

  it('should mark the about entry on its page', async () => {
    const aboutLink = fixture.debugElement
      .queryAll(By.css('nav a'))
      .map((link) => link.nativeElement as HTMLAnchorElement)
      .find((link) => link.textContent.trim() === 'About');

    expect(aboutLink?.getAttribute('href')).toBe('/about');
    expect(aboutLink?.getAttribute('aria-current')).toBeNull();

    await TestBed.inject(Router).navigateByUrl('/about');
    fixture.detectChanges();

    expect(aboutLink?.getAttribute('aria-current')).toBe('page');
  });

  it('should go to one row after a scroll and back at the top', () => {
    function scrollTo(position: number): void {
      vi.spyOn(window, 'scrollY', 'get').mockReturnValue(position);
      window.dispatchEvent(new Event('scroll'));
      fixture.detectChanges();
    }

    expect(component.isCondensed()).toBe(false);

    scrollTo(400);
    expect(component.isCondensed()).toBe(true);

    scrollTo(0);
    expect(component.isCondensed()).toBe(false);
    vi.restoreAllMocks();
  });

  it('should pass the inputs to both switches', () => {
    const themeSwitch = fixture.debugElement.query(By.directive(ThemeSwitch))
      .componentInstance as ThemeSwitch;
    const languageSwitch = fixture.debugElement.query(
      By.directive(LanguageSwitch),
    ).componentInstance as LanguageSwitch;

    expect(themeSwitch.theme()).toBe('light');
    expect(languageSwitch.language()).toBe('en');
  });

  it('should forward the events of both switches', () => {
    const themeChanged = vi.fn<(theme: Theme) => void>();
    const languageChanged = vi.fn<(language: Language) => void>();
    component.themeChanged.subscribe(themeChanged);
    component.languageChanged.subscribe(languageChanged);

    fixture.debugElement
      .query(By.css('app-theme-switch button'))
      .triggerEventHandler('click');
    fixture.debugElement
      .query(By.css('app-language-switch button'))
      .triggerEventHandler('click');
    fixture.detectChanges();
    fixture.debugElement
      .query(By.css('app-language-switch [lang="nl"]'))
      .triggerEventHandler('click', new MouseEvent('click'));

    expect(themeChanged).toHaveBeenCalledExactlyOnceWith('dark');
    expect(languageChanged).toHaveBeenCalledExactlyOnceWith('nl');
  });
});
