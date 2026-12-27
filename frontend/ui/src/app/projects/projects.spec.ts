import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { signal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../testing/localization-testing';
import { AppStore } from '../store/app/app.store';
import { PROJECTS } from './project-catalog';
import { Projects } from './projects';

describe('Projects', () => {
  let fixture: ComponentFixture<Projects>;

  function texts(selector: string): string[] {
    return fixture.debugElement
      .queryAll(By.css(selector))
      .map((element) =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Projects, localizationTestingModule()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AppStore, useValue: { theme: signal('light') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Projects);
    fixture.detectChanges();
  });

  it('should show the headline', () => {
    expect(texts('h1')).toEqual(['Things I have built and shipped.']);
  });

  it('should show the plugin before the app', () => {
    expect(texts('app-plugin-feature h3, app-bookmark-feature h3')).toEqual([
      'Capacitor Calendar',
      'Bookmark Status',
    ]);
  });

  it('should list every smaller project', () => {
    const titles = texts('li h3').map((title) =>
      title.replace(/\s*\(.*\)$/s, ''),
    );

    expect(titles).toEqual(PROJECTS.map((project) => project.title));
  });
});
