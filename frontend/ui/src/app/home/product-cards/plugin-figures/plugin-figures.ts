import { isPlatformBrowser } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Component, computed, inject, PLATFORM_ID } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { SiteLanguage } from '../../../localization/site-language';
import { parsePluginStats } from './plugin-stats';

export const PLUGIN_STATS_URL = '/api/v1/plugin-stats';

// A no-break space is as high as a number.
const NO_NUMBER_YET = '\u00a0';

/*
 * The npm downloads and GitHub stars of Capacitor Calendar. The server
 * knows the numbers, so the browser never connects to npm or GitHub. A
 * number that is not known is left out.
 */
@Component({
  selector: 'app-plugin-figures',
  imports: [TranslocoDirective],
  templateUrl: './plugin-figures.html',
  styleUrl: './plugin-figures.css',
  host: {
    '[class.is-empty]': 'figures().length === 0',
    '[class.is-waiting]': 'isWaiting()',
  },
})
export class PluginFigures {
  private readonly language = inject(SiteLanguage).current;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // A prerendered page would keep the numbers of the build day.
  private readonly stats = httpResource(
    () => (this.isBrowser ? PLUGIN_STATS_URL : undefined),
    { parse: parsePluginStats },
  );

  // The prerendered page waits too.
  readonly isWaiting = computed(
    () => !this.isBrowser || this.stats.isLoading(),
  );

  readonly figures = computed(() => {
    // Hidden labels keep the exact room of the figures, on one line or on
    // two, so the page does not jump when the numbers arrive.
    if (this.isWaiting()) {
      return [
        { id: 'downloads', text: NO_NUMBER_YET },
        { id: 'stars', text: NO_NUMBER_YET },
      ];
    }

    if (!this.stats.hasValue()) {
      return [];
    }

    const { monthlyDownloads, stars } = this.stats.value();
    const numberFormat = new Intl.NumberFormat(this.language());

    return [
      { id: 'downloads', count: monthlyDownloads },
      { id: 'stars', count: stars },
    ].flatMap(({ id, count }) =>
      count === null ? [] : [{ id, text: numberFormat.format(count) }],
    );
  });
}
