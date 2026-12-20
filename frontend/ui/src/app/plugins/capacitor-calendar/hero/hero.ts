import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

import { postsAbout } from '../../../blog/post-catalog';
import { Route } from '../../../config/route';
import { ArrowIcon } from '../../../shared/components/arrow-icon/arrow-icon';
import { Button } from '../../../shared/components/button/button';
import { BrandIcon } from '../brand-icon/brand-icon';
import {
  HERO_INSTALL_COMMAND,
  LIVE_BADGES,
  PLUGIN_LINKS,
} from '../capacitor-calendar.content';
import { HeroVisual } from '../hero-visual/hero-visual';
import { injectCopy } from '../../../localization/localized-copy';
import { HERO_COPY } from './hero.copy';
import { GUIDES_SECTION_ID } from '../guides/guides';
import { InstallCommand } from '../install-command/install-command';
import { LocalizePathPipe } from '../../../localization/localize-path.pipe';

@Component({
  selector: 'app-capacitor-calendar-hero',
  imports: [
    LocalizePathPipe,
    ArrowIcon,
    BrandIcon,
    Button,
    HeroVisual,
    InstallCommand,
    RouterLink,
  ],
  templateUrl: './hero.html',
  styleUrl: './hero.css',
})
export class CapacitorCalendarHero {
  readonly copy = injectCopy(HERO_COPY);
  readonly links = PLUGIN_LINKS;
  readonly badges = LIVE_BADGES;
  readonly installCommand = HERO_INSTALL_COMMAND;
  readonly pageLink = `/${Route.PLUGINS_CAPACITOR_CALENDAR}`;
  readonly projectsLink = `/${Route.PROJECTS}`;
  /** A short way down to the blog posts, so visitors see that they exist. */
  readonly guideCount = postsAbout('capacitor-calendar').length;
  readonly guidesId = GUIDES_SECTION_ID;
}
