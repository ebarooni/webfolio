import { signal } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { Route } from '../../config/route';
import { AppStore } from '../../store/app/app.store';
import { SelectedWork } from './selected-work';

describe('SelectedWork', () => {
  let fixture: ComponentFixture<SelectedWork>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SelectedWork, localizationTestingModule()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: AppStore, useValue: { theme: signal('light') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SelectedWork);
    fixture.detectChanges();
  });

  it('should show the plugin before the app', () => {
    const links = fixture.debugElement
      .queryAll(By.css('article a'))
      .map((link) => link.nativeElement as HTMLAnchorElement);

    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      `/${Route.PLUGINS_CAPACITOR_CALENDAR}`,
      `/${Route.APPS_BOOKMARK_STATUS}`,
    ]);
  });

  it('should link to all projects', () => {
    const allProjects = fixture.debugElement.query(By.css('header a'))
      .nativeElement as HTMLAnchorElement;

    expect(allProjects.getAttribute('href')).toBe(`/${Route.PROJECTS}`);
  });
});
