import { Language } from '../config/languages';

export enum Posts {
  ASTRO_TO_ANGULAR,
  VPS_HOSTING,
  CAPACITOR_CALENDAR,
  CALENDAR_MANAGEMENT,
  CAPACITOR_9_MIGRATION,
  CALENDAR_MCP,
}

/**
 * The topics a post can have. The order here is the order of the filter
 * on the blog page and of the tags on a post. The names are in the
 * localization files, under blog.tags.<tag>.
 */
export const POST_TAGS = [
  'guide',
  'capacitor',
  'ionic',
  'angular',
  'hosting',
  'ai',
] as const;

export const MAX_TAGS_PER_POST = 4;

export type PostTag = (typeof POST_TAGS)[number];

/**
 * The products that have their own landing page. A post about one of
 * them shows on that page, so a new post needs no change there.
 */
export const POST_PRODUCTS = ['capacitor-calendar'] as const;

export type PostProduct = (typeof POST_PRODUCTS)[number];

/**
 * The known topics among the values, once each, in the order of
 * POST_TAGS. Anything else is left out.
 */
export function inTagOrder(values: readonly string[]): readonly PostTag[] {
  return POST_TAGS.filter((tag) => values.includes(tag));
}

// The title and the summary of each post are in the localization files,
// under blog.posts.<slug>.
export type BlogPostPreview = Readonly<{
  date: Date;
  id: Posts;
  /**
   * The languages that have a translation of the text. English is always
   * one. Other languages show the English text with a notice, and search
   * engines get the English page as the canonical one.
   */
  languages: readonly Language[];
  /** The products the post is about. Leave it out for other posts. */
  products?: readonly PostProduct[];
  readTime: number;
  slug: string;
  /**
   * The topics of the post, one to MAX_TAGS_PER_POST, in the order of
   * POST_TAGS. A short list keeps the post rows calm.
   */
  tags: readonly PostTag[];
  /**
   * The day of the last real change to the text. Search engines read it
   * from the structured data and the sitemap. Leave it out until then.
   */
  updated?: Date;
}>;

const UNSORTED_POSTS: readonly BlogPostPreview[] = [
  {
    date: new Date('2024-12-01'),
    id: Posts.ASTRO_TO_ANGULAR,
    languages: ['en', 'de', 'nl'],
    readTime: 3,
    slug: 'from-astro-to-angular',
    tags: ['angular'],
  },
  {
    date: new Date('2026-04-04'),
    id: Posts.VPS_HOSTING,
    languages: ['en', 'de', 'nl'],
    readTime: 10,
    slug: 'moving-away-from-firebase-hosting',
    tags: ['guide', 'hosting'],
  },
  {
    date: new Date('2026-11-20'),
    id: Posts.CAPACITOR_CALENDAR,
    languages: ['en', 'de', 'nl'],
    products: ['capacitor-calendar'],
    readTime: 5,
    slug: 'add-events-to-native-calendar-capacitor',
    tags: ['guide', 'capacitor', 'ionic'],
  },
  {
    date: new Date('2026-11-28'),
    id: Posts.CALENDAR_MANAGEMENT,
    languages: ['en', 'de', 'nl'],
    products: ['capacitor-calendar'],
    readTime: 6,
    slug: 'create-and-edit-calendars-ionic-capacitor',
    tags: ['guide', 'capacitor', 'ionic'],
    updated: new Date('2026-12-02'),
  },
  {
    date: new Date('2026-12-02'),
    id: Posts.CAPACITOR_9_MIGRATION,
    languages: ['en', 'de', 'nl'],
    products: ['capacitor-calendar'],
    readTime: 6,
    slug: 'migrate-capacitor-calendar-plugin-to-capacitor-9',
    tags: ['guide', 'capacitor', 'ionic'],
  },
  {
    date: new Date('2026-12-18'),
    id: Posts.CALENDAR_MCP,
    languages: ['en', 'de', 'nl'],
    products: ['capacitor-calendar'],
    readTime: 5,
    slug: 'capacitor-calendar-mcp-server-ai-coding-assistants',
    tags: ['guide', 'capacitor', 'ionic', 'ai'],
  },
];

export const BLOG_POSTS: readonly BlogPostPreview[] = [...UNSORTED_POSTS].sort(
  (first, second) => second.date.getTime() - first.date.getTime(),
);

export function findPostBySlug(slug: string): BlogPostPreview | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

/** The posts about one product, newest first. */
export function postsAbout(product: PostProduct): readonly BlogPostPreview[] {
  return BLOG_POSTS.filter((post) => post.products?.includes(product));
}
