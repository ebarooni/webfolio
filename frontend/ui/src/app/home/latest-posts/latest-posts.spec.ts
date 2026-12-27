import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  localizationTestingModule,
  postText,
} from '../../../testing/localization-testing';
import { BLOG_POSTS } from '../../blog/post-catalog';
import { postsForHome } from '../../blog/post-suggestions';
import { Route } from '../../config/route';
import { LatestPosts } from './latest-posts';

describe('LatestPosts', () => {
  let fixture: ComponentFixture<LatestPosts>;

  function rowTexts(): string[] {
    return fixture.debugElement
      .queryAll(By.css('li a'))
      .map((row) =>
        (row.nativeElement as HTMLElement).textContent
          .replace(/\s+/g, ' ')
          .trim(),
      );
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LatestPosts, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(LatestPosts);
    fixture.detectChanges();
  });

  it('should show the newest posts', () => {
    expect(rowTexts()).toHaveLength(3);
    expect(rowTexts()[0]).toContain(postText(BLOG_POSTS[0].slug).title);
    expect(rowTexts()[0]).toContain('5 min read');
  });

  it('should link the header to the blog and every card to its post', () => {
    const links = fixture.debugElement
      .queryAll(By.css('a'))
      .map((link) =>
        (link.nativeElement as HTMLAnchorElement).getAttribute('href'),
      );

    expect(links).toEqual([
      `/${Route.BLOG}`,
      ...postsForHome().map((post) => `/${Route.BLOG}/${post.slug}`),
    ]);
  });

  it('should format the dates for the active language', () => {
    expect(rowTexts()[0]).toContain('Dec 18, 2026');

    TestBed.inject(TranslocoService).setActiveLang('de');
    fixture.detectChanges();

    expect(rowTexts()[0]).toContain('18. Dez. 2026');
    expect(rowTexts()[0]).toContain('5 Min. Lesezeit');
  });
});
