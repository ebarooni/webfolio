import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { postsAbout } from '../../../blog/post-catalog';
import { PostTags } from '../../../blog/post-tags/post-tags';
import { Route } from '../../../config/route';
import { injectActiveLanguage } from '../../../localization/active-language';
import { LocalizePathPipe } from '../../../localization/localize-path.pipe';
import { injectCopy } from '../../../localization/localized-copy';
import { ArrowIcon } from '../../../shared/components/arrow-icon/arrow-icon';
import { ShortDate } from '../../../shared/short-date/short-date';
import { SectionHeading } from '../section-heading/section-heading';
import { GUIDES_COPY } from './guides.copy';

/** The section id. The hero links to it. */
export const GUIDES_SECTION_ID = 'guides';

/**
 * The blog posts about the plugin, as cards. The list comes from the post
 * catalog, so a new post with the product shows here without a change.
 */
@Component({
  selector: 'app-capacitor-calendar-guides',
  imports: [
    ArrowIcon,
    LocalizePathPipe,
    PostTags,
    RouterLink,
    SectionHeading,
    ShortDate,
    TranslocoDirective,
  ],
  templateUrl: './guides.html',
  styleUrl: './guides.css',
})
export class CapacitorCalendarGuides {
  readonly copy = injectCopy(GUIDES_COPY);
  readonly language = injectActiveLanguage();
  readonly posts = postsAbout('capacitor-calendar');
  readonly sectionId = GUIDES_SECTION_ID;
  readonly blogLink = `/${Route.BLOG}`;
  readonly postLinkBase = `/${Route.BLOG}/`;
  /**
   * With an odd number of posts, the newest card spans the full row. Then
   * the two-column grid has no gap at the end.
   */
  readonly featureNewest = this.posts.length % 2 === 1;
}
