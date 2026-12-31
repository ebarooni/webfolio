import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../testing/localization-testing';
import { Route } from '../config/route';
import { About } from './about';

describe('About', () => {
  let fixture: ComponentFixture<About>;

  function texts(selector: string): string[] {
    return fixture.debugElement
      .queryAll(By.css(selector))
      .map((element) =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [About, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(About);
    fixture.detectChanges();
  });

  it('should show the sections in reading order', () => {
    expect(texts('h1')).toEqual(['I like the part where web meets native.']);
    expect(texts('h2')).toEqual([
      'Experience',
      'What I work with',
      'Need a plugin, an app, or a second pair of hands?',
    ]);
  });

  it('should link to the contact screen and to the projects', () => {
    const links = fixture.debugElement
      .queryAll(By.css('h1 ~ div a'))
      .map((link) =>
        (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
      );

    expect(links).toEqual([`/${Route.CONTACT}`, `/${Route.PROJECTS}`]);
  });
});
