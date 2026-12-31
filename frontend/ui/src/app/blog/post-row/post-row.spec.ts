import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it } from 'vitest';

import {
  localizationTestingModule,
  postText,
} from '../../../testing/localization-testing';
import { BLOG_POSTS } from '../post-catalog';
import { PostRow } from './post-row';

describe('PostRow', () => {
  let fixture: ComponentFixture<PostRow>;
  const post = BLOG_POSTS[0];

  function root(): HTMLElement {
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PostRow, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(PostRow);
    fixture.componentRef.setInput('post', post);
    fixture.detectChanges();
  });

  it('links to the post page', () => {
    expect(root().querySelector('a')?.getAttribute('href')).toBe(
      `/blog/${post.slug}`,
    );
  });

  it('shows the date, the title and the read time', () => {
    expect(root().querySelector('time')?.getAttribute('datetime')).toBe(
      post.date.toISOString(),
    );
    expect(root().querySelector('h2')?.textContent.trim()).toBe(
      postText(post.slug).title,
    );
    expect(root().textContent).toContain(`${post.readTime} min read`);
  });

  it('gives the title the transition name of the post', () => {
    const title = root().querySelector<HTMLElement>('h2');

    expect(title?.style.viewTransitionName).toBe(`post-title-${post.slug}`);
  });

  it('shows the summary', () => {
    expect(root().textContent).toContain(postText(post.slug).summary);
  });
});
