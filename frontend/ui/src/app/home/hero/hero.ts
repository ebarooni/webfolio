import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { ArrowIcon } from '../../shared/components/arrow-icon/arrow-icon';
import { CalendarEvent } from '../../shared/components/calendar-event/calendar-event';
import { ArrowLink } from '../../shared/components/arrow-link/arrow-link';
import { Button } from '../../shared/components/button/button';
import { Portrait } from '../../shared/components/portrait/portrait';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';

@Component({
  selector: 'app-home-hero',
  imports: [
    LocalizePathPipe,
    ArrowIcon,
    ArrowLink,
    Button,
    CalendarEvent,
    Portrait,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './hero.html',
})
export class HomeHero {
  readonly projectsLink = `/${Route.PROJECTS}`;
  readonly contactLink = `/${Route.CONTACT}`;
}
