import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import {
  localizationTestingModule,
  postText,
} from '../../../../testing/localization-testing';
import { Route } from '../../../config/route';
import { BLOG_POSTS } from '../../post-catalog';
import { nextPosts } from '../../post-suggestions';
import { NextPosts } from './next-posts';

describe('NextPosts', () => {
  it('should link to each suggested post and say why it is there', async () => {
    await TestBed.configureTestingModule({
      imports: [NextPosts, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(NextPosts);
    fixture.componentRef.setInput('post', BLOG_POSTS[0]);
    fixture.detectChanges();

    const links = fixture.debugElement
      .queryAll(By.css('a'))
      .map((link) => link.nativeElement as HTMLAnchorElement);
    const suggestions = nextPosts(BLOG_POSTS[0]);

    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      suggestions.map(({ post }) => `/${Route.BLOG}/${post.slug}`),
    );
    expect(links[0].textContent).toContain('Same topic');
    expect(links[0].textContent).toContain(
      postText(suggestions[0].post.slug).title,
    );
    expect(links[1].textContent).toContain('Something different');
  });
});
