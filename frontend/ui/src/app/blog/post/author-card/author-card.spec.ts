import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../../testing/localization-testing';
import { Route } from '../../../config/route';
import { BLOG_POSTS, Posts } from '../../post-catalog';
import { AuthorCard } from './author-card';

describe('AuthorCard', () => {
  it.each([
    { id: Posts.CALENDAR_MCP, text: 'I maintain the plugin in this guide.' },
    { id: Posts.VPS_HOSTING, text: 'I build web and mobile products' },
  ])('should offer help that fits the post ($text)', async ({ id, text }) => {
    await TestBed.configureTestingModule({
      imports: [AuthorCard, localizationTestingModule()],
      providers: [provideRouter([])],
    }).compileComponents();

    const fixture = TestBed.createComponent(AuthorCard);
    fixture.componentRef.setInput(
      'post',
      BLOG_POSTS.find((post) => post.id === id),
    );
    fixture.detectChanges();

    const link = fixture.debugElement.query(By.css('a'))
      .nativeElement as HTMLAnchorElement;

    expect((fixture.nativeElement as HTMLElement).textContent).toContain(text);
    expect(link.getAttribute('href')).toBe(`/${Route.CONTACT}`);
  });
});
