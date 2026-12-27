import { Component } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { ContactPanel } from '../shared/components/contact-panel/contact-panel';
import { PageHeader } from '../shared/components/page-header/page-header';
import { BookmarkFeature } from './bookmark-feature/bookmark-feature';
import { PluginFeature } from './plugin-feature/plugin-feature';
import { PROJECTS } from './project-catalog';
import { ProjectTile } from './project-tile/project-tile';

@Component({
  selector: 'app-projects',
  imports: [
    BookmarkFeature,
    ContactPanel,
    PageHeader,
    PluginFeature,
    ProjectTile,
    TranslocoDirective,
  ],
  templateUrl: './projects.html',
})
export class Projects {
  readonly smallerProjects = PROJECTS;
}
