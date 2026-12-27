import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';
import { SiteLanguage } from '../../localization/site-language';
import { HeroVisual } from '../../plugins/capacitor-calendar/hero-visual/hero-visual';
import { ArrowIcon } from '../../shared/components/arrow-icon/arrow-icon';
import { Button } from '../../shared/components/button/button';
import { PluginStatsStore } from '../../shared/plugin-stats/plugin-stats-store';

// A no-break space is as high as a number.
const NO_NUMBER_YET = '\u00a0';

/**
 * Capacitor Calendar as the first product. The card holds no number that
 * changes with a release. The downloads come from the server on each visit.
 */
@Component({
  selector: 'app-plugin-feature',
  imports: [
    ArrowIcon,
    Button,
    HeroVisual,
    LocalizePathPipe,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './plugin-feature.html',
  styleUrl: './plugin-feature.css',
  host: {
    class: 'calendar-colors',
  },
})
export class PluginFeature {
  private readonly language = inject(SiteLanguage).current;
  private readonly pluginStats = inject(PluginStatsStore);

  readonly pluginLink = `/${Route.PLUGINS_CAPACITOR_CALENDAR}`;
  readonly isWaiting = this.pluginStats.isWaiting;

  // An empty text keeps the exact room of the number, so the page does not
  // jump when it arrives. Null means that nobody knows the number.
  readonly downloads = computed(() => {
    if (this.isWaiting()) {
      return NO_NUMBER_YET;
    }

    const count = this.pluginStats.monthlyDownloads();

    return count === null
      ? null
      : new Intl.NumberFormat(this.language()).format(count);
  });
}
