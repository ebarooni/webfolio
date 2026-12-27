import { BLOG_POSTS, type BlogPostPreview, type PostTag } from './post-catalog';

const POST_COUNT_ON_HOME = 3;
const NEXT_POST_COUNT = 2;

// A guide can be about anything, so this tag says nothing about the topic.
const TOPIC_FREE_TAGS: ReadonlySet<PostTag> = new Set<PostTag>(['guide']);

export type NextPost = Readonly<{
  kind: 'related' | 'different';
  post: BlogPostPreview;
}>;

function sharedTopicCount(
  first: BlogPostPreview,
  second: BlogPostPreview,
): number {
  return first.tags.filter(
    (tag) => !TOPIC_FREE_TAGS.has(tag) && second.tags.includes(tag),
  ).length;
}

/**
 * What to read after a post: the newest post with the most common topics,
 * then the newest one about something else. A post without a related one
 * gets two different ones.
 */
export function nextPosts(current: BlogPostPreview): readonly NextPost[] {
  const others = BLOG_POSTS.filter((post) => post.id !== current.id).map(
    (post) => ({ post, shared: sharedTopicCount(current, post) }),
  );
  const mostShared = Math.max(...others.map(({ shared }) => shared));
  const related = others
    .filter(({ shared }) => shared > 0 && shared === mostShared)
    .slice(0, 1)
    .map(({ post }): NextPost => ({ kind: 'related', post }));
  const different = others
    .filter(({ shared }) => shared === 0)
    .map(({ post }): NextPost => ({ kind: 'different', post }));

  return [...related, ...different].slice(0, NEXT_POST_COUNT);
}

/**
 * The newest posts for the home page. The last place goes to the newest
 * post on another topic, so the list does not look like a single theme.
 */
export function postsForHome(): readonly BlogPostPreview[] {
  const newest = BLOG_POSTS.slice(0, POST_COUNT_ON_HOME - 1);
  const rest = BLOG_POSTS.slice(POST_COUNT_ON_HOME - 1);
  const last =
    rest.find((post) =>
      newest.every((newPost) => sharedTopicCount(newPost, post) === 0),
    ) ?? rest[0];

  return [...newest, last];
}
