import { signal, type WritableSignal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { Route } from '../../config/route';
import { SiteLanguage } from '../../localization/site-language';
import { PluginStatsStore } from '../../shared/plugin-stats/plugin-stats-store';
import { PluginFeature } from './plugin-feature';

describe('PluginFeature', () => {
  let fixture: ComponentFixture<PluginFeature>;
  let isWaiting: WritableSignal<boolean>;
  let monthlyDownloads: WritableSignal<number | null>;

  function figure(): HTMLElement | undefined {
    return fixture.debugElement.query(By.css('.figure'))?.nativeElement as
      HTMLElement | undefined;
  }

  function number(): string | undefined {
    return figure()?.querySelector('.figure-number')?.textContent.trim();
  }

  beforeEach(async () => {
    isWaiting = signal(false);
    monthlyDownloads = signal<number | null>(12345);

    await TestBed.configureTestingModule({
      imports: [PluginFeature, localizationTestingModule()],
      providers: [
        provideRouter([]),
        {
          provide: PluginStatsStore,
          useValue: { isWaiting, monthlyDownloads },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PluginFeature);
    fixture.detectChanges();
  });

  it('should link to the plugin page', () => {
    const link = fixture.debugElement.query(By.css('a'))
      .nativeElement as HTMLAnchorElement;

    expect(link.getAttribute('href')).toBe(
      `/${Route.PLUGINS_CAPACITOR_CALENDAR}`,
    );
  });

  it('should show the downloads with their label', () => {
    expect(number()).toBe('12,345');
    expect(figure()?.textContent).toContain(
      'npm downloads in the last 30 days',
    );
  });

  it.each(['de', 'nl'] as const)(
    'should write the number the %s way',
    async (language) => {
      await TestBed.inject(SiteLanguage).activate(language);
      fixture.detectChanges();

      expect(number()).toBe('12.345');
    },
  );

  it('should keep the room of the number until it arrives', () => {
    isWaiting.set(true);
    fixture.detectChanges();

    expect(number()).toBe('');
    expect(figure()?.classList).toContain('is-waiting');
  });

  it('should leave out the number when nobody knows it', () => {
    monthlyDownloads.set(null);
    fixture.detectChanges();

    expect(figure()).toBeUndefined();
  });
});
