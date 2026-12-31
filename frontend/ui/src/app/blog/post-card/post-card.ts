import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { injectActiveLanguage } from '../../localization/active-language';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';
import { ShortDate } from '../../shared/short-date/short-date';
import { type BlogPostPreview } from '../post-catalog';
import { postTitleTransitionName } from '../post-title-transition';

/** One post in a column, for a short list next to other content. */
@Component({
  selector: 'app-post-card',
  imports: [LocalizePathPipe, RouterLink, ShortDate, TranslocoDirective],
  templateUrl: './post-card.html',
})
export class PostCard {
  readonly post = input.required<BlogPostPreview>();
  /** A few words above the title, for example why the post is here. */
  readonly kicker = input('');

  readonly language = injectActiveLanguage();
  readonly link = computed(() => `/${Route.BLOG}/${this.post().slug}`);
  readonly transitionName = computed(() =>
    postTitleTransitionName(this.post().slug),
  );
}
