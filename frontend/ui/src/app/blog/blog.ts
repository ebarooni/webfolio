import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { PageHeader } from '../shared/components/page-header/page-header';
import { BLOG_POSTS, isPostTag, POST_TAGS, type PostTag } from './post-catalog';
import { PostRow } from './post-row/post-row';

const TAG_PARAMETER = 'tag';

@Component({
  selector: 'app-blog',
  imports: [PageHeader, PostRow, TranslocoDirective],
  templateUrl: './blog.html',
})
export class BlogComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly posts = BLOG_POSTS;
  /** Only the topics that at least one post has. */
  readonly tags = POST_TAGS.filter((tag) =>
    BLOG_POSTS.some((post) => post.tags.includes(tag)),
  );
  readonly selectedTag = signal<PostTag | null>(null);
  readonly visiblePosts = computed(() => {
    const tag = this.selectedTag();

    return tag === null
      ? this.posts
      : this.posts.filter((post) => post.tags.includes(tag));
  });

  constructor() {
    const destroyRef = inject(DestroyRef);

    // The prerendered page lists every post. The filter from the address
    // applies after the first render, thus hydration finds the same list.
    afterNextRender(() => {
      this.route.queryParamMap
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe((parameters) => {
          const tag = parameters.get(TAG_PARAMETER);
          this.selectedTag.set(isPostTag(tag) ? tag : null);
        });
    });
  }

  select(tag: PostTag | null): void {
    this.selectedTag.set(tag);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [TAG_PARAMETER]: tag },
      queryParamsHandling: 'merge',
      replaceUrl: true,
    });
  }
}
