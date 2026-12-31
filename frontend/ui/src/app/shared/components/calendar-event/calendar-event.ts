import { Component, input } from '@angular/core';

import { injectCopy } from '../../../localization/localized-copy';
import { CALENDAR_EVENT_COPY } from './calendar-event.copy';

/**
 * A drawing of the card that a phone shows for a new calendar event. It
 * is decoration, so it is hidden from screen readers.
 */
@Component({
  selector: 'app-calendar-event',
  templateUrl: './calendar-event.html',
  styleUrl: './calendar-event.css',
  host: {
    'aria-hidden': 'true',
    class: 'calendar-colors block',
  },
})
export class CalendarEvent {
  readonly title = input.required<string>();
  readonly details = input.required<readonly string[]>();

  readonly copy = injectCopy(CALENDAR_EVENT_COPY);
}
