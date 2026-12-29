import { isPlatformBrowser } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { computed, inject, Injectable, PLATFORM_ID } from '@angular/core';

import { parsePluginStats } from './plugin-stats';

export const PLUGIN_STATS_URL = '/api/v1/plugin-stats';

/**
 * The npm downloads of Capacitor Calendar. The server knows the number, so
 * the browser never connects to npm. The Home and Work pages both show it,
 * and one request is enough for the whole visit.
 */
@Injectable({ providedIn: 'root' })
export class PluginStatsStore {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // A prerendered page would keep the number of the build day.
  private readonly stats = httpResource(
    () => (this.isBrowser ? PLUGIN_STATS_URL : undefined),
    { parse: parsePluginStats },
  );

  // The prerendered page waits too.
  readonly isWaiting = computed(
    () => !this.isBrowser || this.stats.isLoading(),
  );

  /** Null while the number is loading and when it is not known. */
  readonly monthlyDownloads = computed(() =>
    this.stats.hasValue() ? this.stats.value().monthlyDownloads : null,
  );
}
