import { Component, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { type PostTag } from '../post-catalog';

/** The topics of a post as small labels. */
@Component({
  selector: 'app-post-tags',
  imports: [TranslocoDirective],
  template: `
    <ul
      *transloco="let t; prefix: 'blog'"
      class="flex flex-wrap gap-2"
      [attr.aria-label]="t('tagsLabel')"
    >
      @for (tag of tags(); track tag) {
        <li class="tag-pill">{{ t('tags.' + tag) }}</li>
      }
    </ul>
  `,
})
export class PostTags {
  readonly tags = input.required<readonly PostTag[]>();
}
