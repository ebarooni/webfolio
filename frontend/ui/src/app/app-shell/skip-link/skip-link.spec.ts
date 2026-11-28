import { Component } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { SkipLink } from './skip-link';

@Component({ template: '' })
class EmptyPage {}

@Component({
  imports: [SkipLink],
  template: `
    <app-skip-link targetId="content" />
    <main id="content" tabindex="-1">Content</main>
  `,
})
class SkipLinkHost {}

describe('SkipLink', () => {
  let fixture: ComponentFixture<SkipLinkHost>;

  function link(): HTMLAnchorElement {
    return fixture.debugElement.query(By.css('a'))
      .nativeElement as HTMLAnchorElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkipLinkHost, localizationTestingModule()],
      providers: [provideRouter([{ path: '**', component: EmptyPage }])],
    }).compileComponents();

    fixture = TestBed.createComponent(SkipLinkHost);
    document.body.append(fixture.nativeElement as HTMLElement);
    await TestBed.inject(Router).navigateByUrl('/de/projects?tab=1#top');
    fixture.detectChanges();
  });

  afterEach(() => {
    (fixture.nativeElement as HTMLElement).remove();
  });

  it('should have a translated text', () => {
    expect(link().textContent.trim()).toBe('Skip to content');
  });

  // The page has <base href="/">, so "#content" alone would open the home page.
  it('should point to the content of the current page', () => {
    expect(link().getAttribute('href')).toBe('/de/projects?tab=1#content');
  });

  it('should move the focus to the content', () => {
    const event = new MouseEvent('click', { cancelable: true });
    link().dispatchEvent(event);

    expect(event.defaultPrevented).toBe(true);
    expect(document.activeElement?.id).toBe('content');
  });
});
