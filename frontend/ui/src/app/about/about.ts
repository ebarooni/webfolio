import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../config/route';
import { LocalizePathPipe } from '../localization/localize-path.pipe';
import { ArrowIcon } from '../shared/components/arrow-icon/arrow-icon';
import { ArrowLink } from '../shared/components/arrow-link/arrow-link';
import { Button } from '../shared/components/button/button';
import { ContactPanel } from '../shared/components/contact-panel/contact-panel';
import { Portrait } from '../shared/components/portrait/portrait';
import { Experience } from './experience/experience';

@Component({
  selector: 'app-about',
  imports: [
    ArrowIcon,
    ArrowLink,
    Button,
    ContactPanel,
    Experience,
    LocalizePathPipe,
    Portrait,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './about.html',
  host: {
    class: 'flex flex-1 flex-col',
  },
})
export class About {
  readonly contactLink = `/${Route.CONTACT}`;
  readonly projectsLink = `/${Route.PROJECTS}`;
  readonly toolKeys: readonly string[] = ['interfaces', 'native', 'services'];
}
