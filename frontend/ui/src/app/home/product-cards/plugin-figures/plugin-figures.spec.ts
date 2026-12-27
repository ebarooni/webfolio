import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { PLATFORM_ID } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../../testing/localization-testing';
import { SiteLanguage } from '../../../localization/site-language';
import { PLUGIN_STATS_URL, PluginFigures } from './plugin-figures';

describe('PluginFigures', () => {
  let fixture: ComponentFixture<PluginFigures>;
  let httpTestingController: HttpTestingController;

  function create(platform = 'browser'): void {
    TestBed.configureTestingModule({
      imports: [PluginFigures, localizationTestingModule()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(PluginFigures);
    fixture.detectChanges();
  }

  async function answer(body: object): Promise<void> {
    httpTestingController.expectOne(PLUGIN_STATS_URL).flush(body);
    await fixture.whenStable();
  }

  function texts(selector: string): string[] {
    return fixture.debugElement
      .queryAll(By.css(selector))
      .map((element) =>
        (element.nativeElement as HTMLElement).textContent.trim(),
      );
  }

  function isWaiting(): boolean {
    return (fixture.nativeElement as HTMLElement).classList.contains(
      'is-waiting',
    );
  }

  it('should show both numbers with their labels', async () => {
    create();
    await answer({ monthlyDownloads: 12345, stars: 87 });

    expect(isWaiting()).toBe(false);
    expect(texts('dd')).toEqual(['12,345', '87']);
    expect(texts('dt')).toEqual(['npm downloads/month', 'GitHub stars']);
  });

  it('should keep the room of the figures until the numbers arrive', () => {
    create();

    expect(isWaiting()).toBe(true);
    expect(texts('dt')).toEqual(['npm downloads/month', 'GitHub stars']);
    expect(texts('dd')).toEqual(['', '']);
  });

  it.each(['de', 'nl'] as const)(
    'should write the numbers the %s way',
    async (language) => {
      create();
      await TestBed.inject(SiteLanguage).activate(language);
      await answer({ monthlyDownloads: 12345, stars: 87 });

      expect(texts('dd')).toEqual(['12.345', '87']);
    },
  );

  it('should leave out a number that is not known', async () => {
    create();
    await answer({ monthlyDownloads: null, stars: 87 });

    expect(texts('dt')).toEqual(['GitHub stars']);
  });

  it.each([
    { monthlyDownloads: null, stars: null },
    { monthlyDownloads: 0, stars: 0 },
    { monthlyDownloads: '12345' },
  ])('should show nothing for %o', async (body) => {
    create();
    await answer(body);

    expect(texts('dl')).toEqual([]);
    expect(isWaiting()).toBe(false);
  });

  it('should show nothing when the server fails', async () => {
    create();
    httpTestingController
      .expectOne(PLUGIN_STATS_URL)
      .flush('', { status: 503, statusText: 'Service Unavailable' });
    await fixture.whenStable();

    expect(texts('dl')).toEqual([]);
    expect(isWaiting()).toBe(false);
  });

  it('should not ask for numbers while the page is prerendered', () => {
    create('server');

    httpTestingController.expectNone(PLUGIN_STATS_URL);
    expect(isWaiting()).toBe(true);
  });
});
