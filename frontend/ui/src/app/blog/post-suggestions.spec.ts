import { describe, expect, it } from 'vitest';

import { BLOG_POSTS, type BlogPostPreview, Posts } from './post-catalog';
import { nextPosts, postsForHome } from './post-suggestions';

function postWithId(id: Posts): BlogPostPreview {
  return BLOG_POSTS.find((post) => post.id === id)!;
}

describe('post suggestions', () => {
  it('should suggest a related post and then a different one', () => {
    const suggestions = nextPosts(postWithId(Posts.CAPACITOR_9_MIGRATION));

    expect(suggestions.map(({ kind }) => kind)).toEqual([
      'related',
      'different',
    ]);
    expect(suggestions[0].post.tags).toContain('capacitor');
    expect(suggestions[1].post.tags).not.toContain('capacitor');
  });

  it('should not count the guide tag as a common topic', () => {
    const suggestions = nextPosts(postWithId(Posts.VPS_HOSTING));

    expect(suggestions.map(({ kind }) => kind)).toEqual([
      'different',
      'different',
    ]);
  });

  it('should never suggest the post itself', () => {
    for (const post of BLOG_POSTS) {
      const ids = nextPosts(post).map((suggestion) => suggestion.post.id);

      expect(ids).toHaveLength(2);
      expect(new Set([post.id, ...ids]).size).toBe(3);
    }
  });

  it('should show the two newest posts and another topic on the home page', () => {
    const posts = postsForHome();

    expect(posts).toHaveLength(3);
    expect(posts.slice(0, 2)).toEqual(BLOG_POSTS.slice(0, 2));
    expect(new Set(posts.map((post) => post.id)).size).toBe(3);
  });
});
