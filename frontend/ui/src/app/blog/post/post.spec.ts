import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { beforeEach, describe, expect, it } from 'vitest';

import { TranslocoService } from '@jsverse/transloco';

import {
  dutchTranslation,
  germanTranslation,
  localizationTestingModule,
  postText,
} from '../../../testing/localization-testing';
import { BLOG_POSTS } from '../post-catalog';
import { BlogPost } from './post';

describe('BlogPost', () => {
  const vpsPost = BLOG_POSTS.find(
    (post) => post.slug === 'moving-away-from-firebase-hosting',
  )!;
  const astroPost = BLOG_POSTS.find(
    (post) => post.slug === 'from-astro-to-angular',
  )!;

  let fixture: ComponentFixture<BlogPost>;
  let parameters: BehaviorSubject<ReturnType<typeof convertToParamMap>>;

  function text(selector: string): string {
    return (
      fixture.debugElement.query(By.css(selector)).nativeElement as HTMLElement
    ).textContent
      .replace(/\s+/g, ' ')
      .trim();
  }

  async function openPost(slug: string): Promise<void> {
    parameters.next(convertToParamMap({ slug }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  beforeEach(async () => {
    parameters = new BehaviorSubject(convertToParamMap({ slug: vpsPost.slug }));

    await TestBed.configureTestingModule({
      imports: [BlogPost, localizationTestingModule()],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { paramMap: parameters.asObservable() },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(BlogPost);
    await openPost(vpsPost.slug);
  });

  it('should show the title, the date and the read time of the post', () => {
    expect(text('h1')).toBe(postText(vpsPost.slug).title);
    expect(text('header .meta-label')).toBe('Apr 4, 2026 · 10 min read');
  });

  it('should link back to the list of posts', () => {
    const back = fixture.debugElement.query(By.css('header a'))
      .nativeElement as HTMLAnchorElement;

    expect(back.getAttribute('href')).toBe('/blog');
    expect(back.textContent.trim()).toBe('All posts');
  });

  it('should link each topic to the filtered list of posts', () => {
    const tags = fixture.debugElement
      .queryAll(By.css('header .tag-pill'))
      .map((tag) => tag.nativeElement as HTMLAnchorElement);

    expect(tags.map((tag) => tag.textContent.trim())).toEqual([
      'Guide',
      'Hosting',
    ]);
    expect(tags.map((tag) => tag.getAttribute('href'))).toEqual([
      '/blog?tag=guide',
      '/blog?tag=hosting',
    ]);
  });

  it('should render the content of the post', () => {
    expect(
      fixture.debugElement.query(By.css('app-vps-hosting')),
    ).not.toBeNull();
    expect(
      fixture.debugElement.query(By.css('app-astro-to-angular')),
    ).toBeNull();
  });

  it('should list the section titles and give each section an anchor', () => {
    const links = fixture.debugElement
      .queryAll(By.css('nav details a'))
      .map((link) => link.nativeElement as HTMLAnchorElement);

    expect(links[0].textContent.trim()).toBe('Why I Left Firebase Hosting');
    expect(links[0].getAttribute('href')).toContain(
      '#why-i-left-firebase-hosting',
    );
    expect(
      fixture.debugElement.query(By.css('#why-i-left-firebase-hosting')),
    ).not.toBeNull();
  });

  it('should show the other post after the address changes', async () => {
    await openPost(astroPost.slug);

    expect(text('h1')).toBe(postText(astroPost.slug).title);
    expect(
      fixture.debugElement.query(By.css('app-astro-to-angular')),
    ).not.toBeNull();
  });

  it('should show the post, its summary and its contents in German', async () => {
    TestBed.inject(TranslocoService).setActiveLang('de');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const germanText = postText(vpsPost.slug, germanTranslation);
    const firstLink = fixture.debugElement.query(By.css('nav ol a'))
      .nativeElement as HTMLAnchorElement;

    expect(text('h1')).toBe(germanText.title);
    expect(text('header p.text-lead')).toBe(germanText.summary);
    expect(
      fixture.debugElement.query(By.css('app-vps-hosting-de')),
    ).not.toBeNull();
    expect(firstLink.textContent.trim()).toBe(
      'Warum ich Firebase Hosting verlassen habe',
    );
    expect(firstLink.getAttribute('href')).toContain(
      '#warum-ich-firebase-hosting-verlassen-habe',
    );
  });

  it('should show the post and its contents in Dutch', async () => {
    TestBed.inject(TranslocoService).setActiveLang('nl');
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const dutchText = postText(vpsPost.slug, dutchTranslation);
    const firstLink = fixture.debugElement.query(By.css('nav ol a'))
      .nativeElement as HTMLAnchorElement;

    expect(text('h1')).toBe(dutchText.title);
    expect(text('header p.text-lead')).toBe(dutchText.summary);
    expect(
      fixture.debugElement.query(By.css('app-vps-hosting-nl')),
    ).not.toBeNull();
    expect(firstLink.textContent.trim()).toBe(
      'Waarom ik Firebase Hosting heb verlaten',
    );
  });

  it('should render nothing for an unknown post', async () => {
    await openPost('unknown');

    expect(fixture.debugElement.query(By.css('h1'))).toBeNull();
  });
});
