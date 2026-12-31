import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { type BlogPostPreview } from '../../post-catalog';
import { PostCard } from '../../post-card/post-card';
import { nextPosts } from '../../post-suggestions';

@Component({
  selector: 'app-next-posts',
  imports: [PostCard, TranslocoDirective],
  templateUrl: './next-posts.html',
})
export class NextPosts {
  readonly post = input.required<BlogPostPreview>();

  readonly suggestions = computed(() => nextPosts(this.post()));
}
