import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import {
  dutchTranslation,
  localizationTestingModule,
  postText,
} from '../../../../testing/localization-testing';
import { postsAbout } from '../../../blog/post-catalog';
import { SiteLanguage } from '../../../localization/site-language';
import { CapacitorCalendarGuides } from './guides';
import { GUIDES_COPY } from './guides.copy';

describe('CapacitorCalendarGuides', () => {
  let fixture: ComponentFixture<CapacitorCalendarGuides>;
  const posts = postsAbout('capacitor-calendar');

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  function cards(): HTMLElement[] {
    return [...root().querySelectorAll<HTMLElement>('article')];
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CapacitorCalendarGuides, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CapacitorCalendarGuides);
    fixture.detectChanges();
  });

  afterEach(() => {
    fixture.destroy();
  });

  it('shows one card for each post about the plugin, newest first', () => {
    expect(posts.length).toBeGreaterThan(0);
    expect(
      cards().map((card) => card.querySelector('h3 a')?.textContent),
    ).toEqual(posts.map((post) => postText(post.slug).title));
  });

  it('gives each card one link, named by the post title', () => {
    for (const [index, card] of cards().entries()) {
      const links = card.querySelectorAll('a');

      expect(links).toHaveLength(1);
      expect(links[0].getAttribute('href')).toBe(`/blog/${posts[index].slug}`);
    }
  });

  it('shows the date, the read time, the summary and the topics', () => {
    const [card] = cards();
    const [post] = posts;

    expect(card.querySelector('time')?.getAttribute('datetime')).toBe(
      post.date.toISOString(),
    );
    expect(card.textContent).toContain(`${post.readTime} min read`);
    expect(card.textContent).toContain(postText(post.slug).summary);
    expect(card.querySelectorAll('app-post-tags li')).toHaveLength(
      post.tags.length,
    );
  });

  it('marks only the newest post', () => {
    expect(cards()[0].textContent).toContain(GUIDES_COPY.en.newest);
    expect(
      cards()
        .slice(1)
        .some((card) => card.textContent.includes(GUIDES_COPY.en.newest)),
    ).toBe(false);
  });

  it('lets the newest card fill a row only when the count is odd', () => {
    const featured = root().querySelectorAll('li.featured');

    expect(featured).toHaveLength(posts.length % 2);
  });

  it('links all Capacitor posts on the blog', () => {
    const link = root().querySelector<HTMLAnchorElement>('.all-posts');

    expect(link?.getAttribute('href')).toBe('/blog?tag=capacitor');
  });

  it('shows the texts and the links in the language of the address', async () => {
    await TestBed.inject(SiteLanguage).activate('nl');
    fixture.detectChanges();

    expect(root().textContent).toContain(GUIDES_COPY.nl.title);
    expect(cards()[0].querySelector('h3 a')?.getAttribute('href')).toBe(
      `/nl/blog/${posts[0].slug}`,
    );
    expect(cards()[0].querySelector('h3 a')?.textContent).toBe(
      postText(posts[0].slug, dutchTranslation).title,
    );
  });
});
