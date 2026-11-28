import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  localizationTestingModule,
  postText,
} from '../../testing/localization-testing';
import { BlogComponent, COLLAPSED_TAG_COUNT, visibleFilterTags } from './blog';
import { BLOG_POSTS, POST_TAGS, type PostTag } from './post-catalog';

describe('BlogComponent', () => {
  let fixture: ComponentFixture<BlogComponent>;

  function filterButtons(): HTMLButtonElement[] {
    return fixture.debugElement
      .queryAll(By.css('[role="group"] button'))
      .map((button) => button.nativeElement as HTMLButtonElement);
  }

  function button(name: string): HTMLButtonElement {
    return filterButtons().find(
      (candidate) => candidate.textContent.trim() === name,
    )!;
  }

  async function settle(): Promise<void> {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function rows(): HTMLAnchorElement[] {
    return fixture.debugElement
      .queryAll(By.css('li a'))
      .map((row) => row.nativeElement as HTMLAnchorElement);
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BlogComponent, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogComponent);
    fixture.detectChanges();
  });

  it('should show the number of posts in the header', () => {
    const eyebrow = fixture.debugElement.query(By.css('app-page-header p'))
      .nativeElement as HTMLElement;

    expect(eyebrow.textContent.trim()).toBe(
      `Writing · ${BLOG_POSTS.length} posts`,
    );
  });

  it('should link every post to its own page, newest first', () => {
    expect(rows().map((row) => row.getAttribute('href'))).toEqual(
      BLOG_POSTS.map((post) => `/blog/${post.slug}`),
    );
  });

  it('should show the title, the summary and the read time of a post', () => {
    const text = rows()[0].textContent;

    expect(text).toContain(postText(BLOG_POSTS[0].slug).title);
    expect(text).toContain(postText(BLOG_POSTS[0].slug).summary);
    expect(text).toContain('6 min read');
  });

  it('should format the dates for the active language', () => {
    expect(rows()[0].textContent).toContain('Nov 28, 2026');

    TestBed.inject(TranslocoService).setActiveLang('de');
    fixture.detectChanges();

    expect(rows()[0].textContent).toContain('28. Nov. 2026');
    expect(rows()[0].textContent).toContain('6 Min. Lesezeit');
  });

  it('should show the topics of each post', () => {
    const tags = rows()[0].querySelectorAll('.tag-pill');

    expect([...tags].map((tag) => tag.textContent.trim())).toEqual([
      'Guide',
      'Capacitor',
      'Ionic',
    ]);
  });

  it('should list every post until a topic is chosen', () => {
    expect(button('All').getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toHaveLength(BLOG_POSTS.length);
  });

  it('should show only the posts with the chosen topic', async () => {
    button('Capacitor').click();
    await settle();

    expect(button('Capacitor').getAttribute('aria-pressed')).toBe('true');
    expect(button('All').getAttribute('aria-pressed')).toBe('false');
    expect(rows().map((row) => row.getAttribute('href'))).toEqual(
      BLOG_POSTS.filter((post) => post.tags.includes('capacitor')).map(
        (post) => `/blog/${post.slug}`,
      ),
    );
    expect(TestBed.inject(Router).url).toBe('/?tag=capacitor');
  });

  it('should take the topic from the address', async () => {
    await TestBed.inject(Router).navigateByUrl('/?tag=hosting');
    await settle();

    expect(button('Hosting').getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toHaveLength(
      BLOG_POSTS.filter((post) => post.tags.includes('hosting')).length,
    );
  });

  it('should ignore an unknown topic in the address', async () => {
    await TestBed.inject(Router).navigateByUrl('/?tag=unknown');
    await settle();

    expect(button('All').getAttribute('aria-pressed')).toBe('true');
    expect(rows()).toHaveLength(BLOG_POSTS.length);
  });

  it('should show all posts again', async () => {
    button('Ionic').click();
    await settle();
    button('All').click();
    await settle();

    expect(rows()).toHaveLength(BLOG_POSTS.length);
    expect(TestBed.inject(Router).url).toBe('/');
  });

  it('should order the filter by the number of posts per topic', () => {
    const names = filterButtons().map((button) => button.textContent.trim());

    expect(names[0]).toBe('All');
    expect(names[1]).toBe('Guide');
    expect(filterButtons()).toHaveLength(
      POST_TAGS.filter((tag) =>
        BLOG_POSTS.some((post) => post.tags.includes(tag)),
      ).length + 1,
    );
  });
});

describe('visibleFilterTags', () => {
  // More topics than the filter shows before "more".
  const many = Array.from(
    { length: COLLAPSED_TAG_COUNT + 4 },
    (_, index) => `tag-${index}` as PostTag,
  );

  it('should show every topic while they fit', () => {
    const few = many.slice(0, COLLAPSED_TAG_COUNT);

    expect(visibleFilterTags(few, null, false)).toEqual(few);
  });

  it('should show only the first topics when collapsed', () => {
    expect(visibleFilterTags(many, null, false)).toEqual(
      many.slice(0, COLLAPSED_TAG_COUNT),
    );
  });

  it('should keep a chosen hidden topic visible', () => {
    const hidden = many[many.length - 1];

    expect(visibleFilterTags(many, hidden, false)).toEqual([
      ...many.slice(0, COLLAPSED_TAG_COUNT),
      hidden,
    ]);
  });

  it('should show every topic when expanded', () => {
    expect(visibleFilterTags(many, null, true)).toEqual(many);
  });
});
