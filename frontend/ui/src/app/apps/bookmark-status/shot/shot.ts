import {
  IMAGE_LOADER,
  type ImageLoaderConfig,
  NgOptimizedImage,
} from '@angular/common';
import { Component, computed, input } from '@angular/core';

import { BOOKMARK_STATUS_ASSET_BASE } from '../bookmark-status.copy';
import type { Theme } from '../../../config/themes-array';

/*
 * Every shot has a 1x file and an @2x file. With this loader,
 * NgOptimizedImage writes the "1x, 2x" srcset itself. Its preload link for a
 * priority shot then names both files, so a dense screen downloads only the
 * @2x file, not both.
 */
export function shotLoader({ src, width, loaderParams }: ImageLoaderConfig) {
  const baseWidth = loaderParams?.['baseWidth'] as number | undefined;

  if (width && baseWidth && width > baseWidth) {
    return src.replace(/\.webp$/, '@2x.webp');
  }

  return src;
}

@Component({
  selector: 'app-bookmark-status-shot',
  imports: [NgOptimizedImage],
  providers: [{ provide: IMAGE_LOADER, useValue: shotLoader }],
  templateUrl: './shot.html',
  styleUrl: './shot.css',
  host: {
    '[class]': 'hostClass()',
  },
})
export class BookmarkStatusShot {
  readonly name = input.required<string>();
  readonly theme = input.required<Theme>();
  readonly alt = input.required<string>();
  readonly width = input.required<number>();
  readonly height = input.required<number>();
  readonly frameClass = input('');
  readonly eager = input(false);
  readonly priority = input(false);

  readonly imageLoading = computed((): 'eager' | 'lazy' | undefined => {
    if (this.priority()) {
      return undefined;
    }

    if (this.eager()) {
      return 'eager';
    }

    return 'lazy';
  });

  readonly hostClass = computed(() => {
    return `bookmark-status-frame ${this.frameClass()}`.trim();
  });

  readonly source = computed(() => {
    const variant = this.theme() === 'dark' ? 'dark' : 'light';
    const file = `${this.name()}-${variant}`;
    const base = `${BOOKMARK_STATUS_ASSET_BASE}/shots/${file}`;

    return `${base}.webp`;
  });
}
