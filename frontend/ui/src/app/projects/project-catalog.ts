// The description of a project is translated text. Its key is the id.
export type CatalogProject = Readonly<{
  id: string;
  title: string;
  tags: readonly string[];
  href: string;
}>;

/**
 * The small projects. The two products have their own components, see
 * PluginFeature and BookmarkFeature.
 */
export const PROJECTS: readonly CatalogProject[] = [
  {
    id: 'webfolio',
    title: 'Webfolio',
    href: 'https://github.com/ebarooni/webfolio',
    tags: ['Angular', 'Tailwind CSS', 'Quarkus'],
  },
  {
    id: 'web-configs',
    title: 'Web Configs',
    href: 'https://github.com/ebarooni/dev-tools',
    tags: ['ESLint', 'Prettier', 'Stylelint'],
  },
  {
    id: 'repo-sync',
    title: 'Repo Sync',
    href: 'https://gist.github.com/ebarooni/c268a88bf8e09175b5017a176f46b31e',
    tags: ['GitHub', 'GitLab', 'CI/CD'],
  },
  {
    id: 'spotify-auth',
    title: 'Spotify Auth Integration',
    href: 'https://github.com/ebarooni/spotify-web-api-playground',
    tags: ['Angular', 'Spotify API'],
  },
];
