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

/**
 * The filter shows this many topics until the visitor asks for more, thus
 * it stays one or two lines on a phone as the number of topics grows.
 */
export const COLLAPSED_TAG_COUNT = 6;

/**
 * The topics the filter shows. When collapsed, the first ones, plus the
 * chosen topic if it is not among them.
 */
export function visibleFilterTags(
  tags: readonly PostTag[],
  selected: PostTag | null,
  expanded: boolean,
): readonly PostTag[] {
  if (expanded || tags.length <= COLLAPSED_TAG_COUNT) {
    return tags;
  }

  const first = tags.slice(0, COLLAPSED_TAG_COUNT);

  return selected === null || first.includes(selected)
    ? first
    : [...first, selected];
}

function postCount(tag: PostTag): number {
  return BLOG_POSTS.filter((post) => post.tags.includes(tag)).length;
}

@Component({
  selector: 'app-blog',
  imports: [PageHeader, PostRow, TranslocoDirective],
  templateUrl: './blog.html',
})
export class BlogComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  readonly posts = BLOG_POSTS;
  /**
   * Only the topics that at least one post has, the most used first. The
   * sort is stable, thus equal topics keep the order of POST_TAGS.
   */
  readonly tags = POST_TAGS.filter((tag) => postCount(tag) > 0).sort(
    (first, second) => postCount(second) - postCount(first),
  );
  /** The filter has more topics than it shows while collapsed. */
  readonly canExpand = this.tags.length > COLLAPSED_TAG_COUNT;
  readonly expanded = signal(false);
  readonly selectedTag = signal<PostTag | null>(null);
  readonly visibleTags = computed(() =>
    visibleFilterTags(this.tags, this.selectedTag(), this.expanded()),
  );
  readonly hiddenTagCount = computed(
    () => this.tags.length - this.visibleTags().length,
  );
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

  toggleExpanded(): void {
    this.expanded.update((expanded) => !expanded);
  }

  select(tag: PostTag | null): void {
    this.selectedTag.set(tag);
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [TAG_PARAMETER]: tag },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      // The list changes in place, so the page keeps its scroll position.
      scroll: 'manual',
    });
  }
}
