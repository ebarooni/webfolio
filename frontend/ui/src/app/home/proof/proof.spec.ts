import { signal, type WritableSignal } from '@angular/core';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { PluginStatsStore } from '../../shared/plugin-stats/plugin-stats-store';
import { Proof } from './proof';

describe('Proof', () => {
  let fixture: ComponentFixture<Proof>;
  let monthlyDownloads: WritableSignal<number | null>;

  function facts(): string[] {
    return fixture.debugElement
      .queryAll(By.css('strong'))
      .map((fact) => (fact.nativeElement as HTMLElement).textContent.trim());
  }

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 12));
    monthlyDownloads = signal<number | null>(433_037);

    await TestBed.configureTestingModule({
      imports: [Proof, localizationTestingModule()],
      providers: [
        {
          provide: PluginStatsStore,
          useValue: { isWaiting: signal(false), monthlyDownloads },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Proof);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should show the rounded downloads, the app and the years', () => {
    expect(facts()).toEqual([
      '433,000 downloads a month',
      'A Mac app of my own',
      '5+ years',
    ]);
  });

  it('should name the plugin when nobody knows the downloads', () => {
    monthlyDownloads.set(null);
    fixture.detectChanges();

    expect(facts()[0]).toBe('Open source plugin');
  });
});
