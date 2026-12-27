import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../../config/route';
import { ArrowIcon } from '../arrow-icon/arrow-icon';
import { Button } from '../button/button';
import { LocalizePathPipe } from '../../../localization/localize-path.pipe';

/** The last section of a page. It invites the visitor to write. */
@Component({
  selector: 'app-contact-panel',
  imports: [
    LocalizePathPipe,
    ArrowIcon,
    Button,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './contact-panel.html',
})
export class ContactPanel {
  readonly contactLink = `/${Route.CONTACT}`;
}
