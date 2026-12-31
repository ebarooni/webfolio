import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { PostCard } from '../../blog/post-card/post-card';
import { postsForHome } from '../../blog/post-suggestions';
import { Route } from '../../config/route';
import { ArrowLink } from '../../shared/components/arrow-link/arrow-link';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';

@Component({
  selector: 'app-latest-posts',
  imports: [
    LocalizePathPipe,
    ArrowLink,
    PostCard,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './latest-posts.html',
})
export class LatestPosts {
  readonly blogLink = `/${Route.BLOG}`;
  readonly posts = postsForHome();
}
