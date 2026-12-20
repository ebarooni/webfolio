import { describe, expect, it } from 'vitest';

import {
  BLOG_POSTS,
  findPostBySlug,
  inTagOrder,
  MAX_TAGS_PER_POST,
  Posts,
  postsAbout,
} from './post-catalog';

describe('post catalog', () => {
  it('should list the newest post first', () => {
    const times = BLOG_POSTS.map((post) => post.date.getTime());

    expect(times).toEqual([...times].sort((a, b) => b - a));
  });

  it('should give every post a unique slug that is safe in a URL', () => {
    const slugs = BLOG_POSTS.map((post) => post.slug);

    expect(new Set(slugs).size).toBe(slugs.length);
    expect(slugs.every((slug) => /^[a-z0-9-]+$/.test(slug))).toBe(true);
  });

  it('should give every post at least one topic, in the order of the filter', () => {
    for (const post of BLOG_POSTS) {
      expect(post.tags.length).toBeGreaterThan(0);
      expect(post.tags.length).toBeLessThanOrEqual(MAX_TAGS_PER_POST);
      expect(new Set(post.tags).size).toBe(post.tags.length);
      expect(post.tags).toEqual(inTagOrder(post.tags));
    }
  });

  it('should find a post by its slug', () => {
    expect(findPostBySlug(BLOG_POSTS[0].slug)).toBe(BLOG_POSTS[0]);
  });

  it('should find no post for an unknown slug', () => {
    expect(findPostBySlug('unknown')).toBeUndefined();
  });

  it('should list the posts about a product, newest first', () => {
    const ids = postsAbout('capacitor-calendar').map((post) => post.id);

    expect(ids).toEqual(
      expect.arrayContaining([
        Posts.CAPACITOR_CALENDAR,
        Posts.CALENDAR_MANAGEMENT,
        Posts.CAPACITOR_9_MIGRATION,
        Posts.CALENDAR_MCP,
      ]),
    );
    expect(ids).not.toContain(Posts.VPS_HOSTING);
    expect(postsAbout('capacitor-calendar')).toEqual(
      BLOG_POSTS.filter((post) => ids.includes(post.id)),
    );
  });
});
