import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { injectActiveLanguage } from '../../localization/active-language';
import { ShortDate } from '../../shared/short-date/short-date';
import { type BlogPostPreview } from '../post-catalog';
import { PostTags } from '../post-tags/post-tags';
import { postTitleTransitionName } from '../post-title-transition';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';

/**
 * One post in the list on the blog page, with its summary and topics. Use
 * PostCard for a short list on another page.
 */
@Component({
  selector: 'app-post-row',
  imports: [
    LocalizePathPipe,
    PostTags,
    RouterLink,
    ShortDate,
    TranslocoDirective,
  ],
  templateUrl: './post-row.html',
})
export class PostRow {
  readonly post = input.required<BlogPostPreview>();

  readonly language = injectActiveLanguage();
  readonly link = computed(() => `/${Route.BLOG}/${this.post().slug}`);
  readonly transitionName = computed(() =>
    postTitleTransitionName(this.post().slug),
  );
}
