import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { ApplicationRef, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';

import { PLUGIN_STATS_URL, PluginStatsStore } from './plugin-stats-store';

describe('PluginStatsStore', () => {
  let store: PluginStatsStore;
  let httpTestingController: HttpTestingController;

  function create(platform = 'browser'): void {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
    store = TestBed.inject(PluginStatsStore);
    TestBed.tick();
  }

  async function settle(): Promise<void> {
    await TestBed.inject(ApplicationRef).whenStable();
  }

  it('should wait until the server answers', async () => {
    create();

    expect(store.isWaiting()).toBe(true);
    expect(store.monthlyDownloads()).toBeNull();

    httpTestingController
      .expectOne(PLUGIN_STATS_URL)
      .flush({ monthlyDownloads: 12345, stars: 87 });
    await settle();

    expect(store.isWaiting()).toBe(false);
    expect(store.monthlyDownloads()).toBe(12345);
  });

  it.each([
    { monthlyDownloads: null },
    { monthlyDownloads: 0 },
    { monthlyDownloads: '12345' },
  ])('should not know the number for %o', async (body) => {
    create();
    httpTestingController.expectOne(PLUGIN_STATS_URL).flush(body);
    await settle();

    expect(store.isWaiting()).toBe(false);
    expect(store.monthlyDownloads()).toBeNull();
  });

  it('should not know the number when the server fails', async () => {
    create();
    httpTestingController
      .expectOne(PLUGIN_STATS_URL)
      .flush('', { status: 503, statusText: 'Service Unavailable' });
    await settle();

    expect(store.isWaiting()).toBe(false);
    expect(store.monthlyDownloads()).toBeNull();
  });

  it('should not ask for the number while the page is prerendered', () => {
    create('server');

    httpTestingController.expectNone(PLUGIN_STATS_URL);
    expect(store.isWaiting()).toBe(true);
  });
});
