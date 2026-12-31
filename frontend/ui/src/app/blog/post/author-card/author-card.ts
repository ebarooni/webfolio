import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../../config/route';
import { LocalizePathPipe } from '../../../localization/localize-path.pipe';
import { ArrowIcon } from '../../../shared/components/arrow-icon/arrow-icon';
import { Button } from '../../../shared/components/button/button';
import { Portrait } from '../../../shared/components/portrait/portrait';
import { type BlogPostPreview } from '../../post-catalog';

/**
 * Who wrote the post and how to get help. Most readers come from a search
 * engine and never see the home page.
 */
@Component({
  selector: 'app-author-card',
  imports: [
    ArrowIcon,
    Button,
    LocalizePathPipe,
    Portrait,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './author-card.html',
})
export class AuthorCard {
  readonly post = input.required<BlogPostPreview>();

  readonly contactLink = `/${Route.CONTACT}`;
  readonly textKey = computed(() =>
    this.post().products?.includes('capacitor-calendar') ? 'plugin' : 'general',
  );
}
