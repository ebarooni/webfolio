import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';
import { BookmarkFeature } from '../../projects/bookmark-feature/bookmark-feature';
import { PluginFeature } from '../../projects/plugin-feature/plugin-feature';
import { ArrowLink } from '../../shared/components/arrow-link/arrow-link';

@Component({
  selector: 'app-selected-work',
  imports: [
    BookmarkFeature,
    ArrowLink,
    LocalizePathPipe,
    PluginFeature,
    RouterLink,
    TranslocoDirective,
  ],
  templateUrl: './selected-work.html',
})
export class SelectedWork {
  readonly projectsLink = `/${Route.PROJECTS}`;
}
