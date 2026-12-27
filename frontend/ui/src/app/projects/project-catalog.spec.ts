import { describe, expect, it } from 'vitest';

import { PROJECTS } from './project-catalog';

describe('project catalog', () => {
  it('should give every project a unique id', () => {
    const ids = PROJECTS.map((project) => project.id);

    expect(new Set(ids).size).toBe(ids.length);
  });

  it('should link every project to its own page, not to a profile', () => {
    for (const project of PROJECTS) {
      const { pathname } = new URL(project.href);

      expect(pathname.split('/').filter(Boolean)).toHaveLength(2);
    }
  });
});
