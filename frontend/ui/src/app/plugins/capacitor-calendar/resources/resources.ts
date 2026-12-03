import { Component } from '@angular/core';

import { ArrowIcon } from '../../../shared/components/arrow-icon/arrow-icon';
import { RESOURCES } from '../capacitor-calendar.content';
import { injectCopy } from '../../../localization/localized-copy';
import { SectionHeading } from '../section-heading/section-heading';
import { RESOURCES_COPY } from './resources.copy';

/** Links to each topic in the plugin repository and docs. */
@Component({
  selector: 'app-capacitor-calendar-resources',
  imports: [ArrowIcon, SectionHeading],
  templateUrl: './resources.html',
  styleUrl: './resources.css',
})
export class CapacitorCalendarResources {
  readonly resources = RESOURCES;
  readonly copy = injectCopy(RESOURCES_COPY);

  /**
   * Splits off the last word, so the arrow never wraps to a line of its
   * own. The template keeps the last word and the arrow together.
   */
  titleParts(title: string): { lead: string; last: string } {
    const index = title.lastIndexOf(' ') + 1;

    return { lead: title.slice(0, index), last: title.slice(index) };
  }
}
