import { Component, computed, inject } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { SiteLanguage } from '../../localization/site-language';
import { PluginStatsStore } from '../../shared/plugin-stats/plugin-stats-store';

const CAREER_START_YEAR = 2021;

/**
 * Three facts below the hero. The exact number of downloads is in the
 * plugin feature, so this one is rounded and easy to read.
 */
@Component({
  selector: 'app-proof',
  imports: [TranslocoDirective],
  templateUrl: './proof.html',
})
export class Proof {
  private readonly language = inject(SiteLanguage).current;
  private readonly pluginStats = inject(PluginStatsStore);

  readonly years = new Date().getFullYear() - CAREER_START_YEAR;
  readonly isWaiting = this.pluginStats.isWaiting;

  readonly downloads = computed(() => {
    const count = this.pluginStats.monthlyDownloads();

    return count === null
      ? null
      : new Intl.NumberFormat(this.language(), {
          maximumSignificantDigits: 3,
        }).format(count);
  });
}
