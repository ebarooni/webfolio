import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter, fromEvent } from 'rxjs';

import { Route } from '../../config/route';
import { ArrowIcon } from '../../shared/components/arrow-icon/arrow-icon';
import { AppStore } from '../../store/app/app.store';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';

const BOOKMARK_STATUS_ASSETS = 'apps/safari-bookmark-status';

/** Bookmark Status with a real screenshot, as the second product. */
@Component({
  selector: 'app-bookmark-feature',
  imports: [
    LocalizePathPipe,
    ArrowIcon,
    NgOptimizedImage,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './bookmark-feature.html',
})
export class BookmarkFeature {
  private readonly theme = inject(AppStore).theme;

  readonly appLink = `/${Route.APPS_BOOKMARK_STATUS}`;
  readonly appIconSource = `${BOOKMARK_STATUS_ASSETS}/brand/app-icon-256.webp`;

  // The toolbar button turns blue as it does in the real app.
  readonly isBookmarked = signal(false);

  readonly toolbarIconSource = computed(() => {
    const color = this.isBookmarked() ? 'blue' : 'grey';

    return `${BOOKMARK_STATUS_ASSETS}/brand/toolbar-${color}-32.png`;
  });

  // The file is 1280 pixels wide. The card shows it at most about 640 CSS
  // pixels wide, so it is sharp on dense screens too. The @2x file is twice
  // as wide again and only adds download time.
  readonly screenshotSource = computed(
    () => `${BOOKMARK_STATUS_ASSETS}/shots/hero-tree-${this.theme()}.webp`,
  );

  constructor() {
    // The page can see the bookmark shortcut. It cannot see the bookmark.
    fromEvent<KeyboardEvent>(inject(DOCUMENT), 'keydown')
      .pipe(
        filter(
          (event) =>
            (event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'd',
        ),
        takeUntilDestroyed(),
      )
      .subscribe(() => {
        this.isBookmarked.set(true);
      });
  }
}
