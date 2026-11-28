import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { PageHeader } from '../shared/components/page-header/page-header';
import { BLOG_POSTS, POST_TAGS, type PostTag } from './post-catalog';
import { PostRow } from './post-row/post-row';

const TAG_PARAMETER = 'tag';
const TAG_SEPARATOR = ',';

/**
 * The filter shows this many topics until the visitor asks for more, thus
 * it stays one or two lines on a phone as the number of topics grows.
 */
export const COLLAPSED_TAG_COUNT = 6;

/**
 * The topics in the address, for example "?tag=capacitor,ionic". Unknown
 * and repeated values are left out. The result has the order of POST_TAGS.
 */
export function parseTagParameter(value: string | null): readonly PostTag[] {
  const values = (value ?? '').split(TAG_SEPARATOR).map((part) => part.trim());

  return POST_TAGS.filter((tag) => values.includes(tag));
}

/** The address value for the topics, or null for no filter. */
export function tagParameter(tags: readonly PostTag[]): string | null {
  return tags.length === 0
    ? null
    : POST_TAGS.filter((tag) => tags.includes(tag)).join(TAG_SEPARATOR);
}

/** The posts that have every chosen topic. No topic means every post. */
export function postsWithTags<T extends { tags: readonly PostTag[] }>(
  posts: readonly T[],
  tags: readonly PostTag[],
): readonly T[] {
  return posts.filter((post) => tags.every((tag) => post.tags.includes(tag)));
}

/**
 * The topics the filter shows. When collapsed, the first ones, plus the
 * chosen topics that are not among them.
 */
export function visibleFilterTags(
  tags: readonly PostTag[],
  selected: readonly PostTag[],
  expanded: boolean,
): readonly PostTag[] {
  if (expanded || tags.length <= COLLAPSED_TAG_COUNT) {
    return tags;
  }

  const first = tags.slice(0, COLLAPSED_TAG_COUNT);

  return [
    ...first,
    ...tags.filter((tag) => !first.includes(tag) && selected.includes(tag)),
  ];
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
  private readonly allButton =
    viewChild.required<ElementRef<HTMLButtonElement>>('allButton');

  readonly expanded = signal(false);
  readonly selectedTags = signal<readonly PostTag[]>([]);
  readonly visibleTags = computed(() =>
    visibleFilterTags(this.tags, this.selectedTags(), this.expanded()),
  );
  readonly hiddenTagCount = computed(
    () => this.tags.length - this.visibleTags().length,
  );
  readonly visiblePosts = computed(() =>
    postsWithTags(this.posts, this.selectedTags()),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);

    // The prerendered page lists every post. The filter from the address
    // applies after the first render, thus hydration finds the same list.
    afterNextRender(() => {
      this.route.queryParamMap
        .pipe(takeUntilDestroyed(destroyRef))
        .subscribe((parameters) => {
          this.selectedTags.set(
            parseTagParameter(parameters.get(TAG_PARAMETER)),
          );
        });
    });
  }

  isSelected(tag: PostTag): boolean {
    return this.selectedTags().includes(tag);
  }

  toggleExpanded(): void {
    this.expanded.update((expanded) => !expanded);
  }

  /** Adds the topic to the filter, or takes it out again. */
  toggle(tag: PostTag): void {
    const selected = this.selectedTags();

    this.apply(
      selected.includes(tag)
        ? selected.filter((candidate) => candidate !== tag)
        : [...selected, tag],
    );
  }

  clear(): void {
    this.apply([]);
  }

  /**
   * The button in the empty list goes away when the filter clears. Focus
   * moves to "All", so keyboard users keep their place.
   */
  clearFromEmptyState(): void {
    this.clear();
    this.allButton().nativeElement.focus();
  }

  private apply(tags: readonly PostTag[]): void {
    const parameter = tagParameter(tags);

    this.selectedTags.set(parseTagParameter(parameter));
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { [TAG_PARAMETER]: parameter },
      queryParamsHandling: 'merge',
      replaceUrl: true,
      // The list changes in place, so the page keeps its scroll position.
      scroll: 'manual',
    });
  }
}
