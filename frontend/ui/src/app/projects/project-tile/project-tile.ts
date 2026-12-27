import { Component, computed, input } from '@angular/core';
import { TranslocoDirective } from '@jsverse/transloco';

import { ArrowIcon } from '../../shared/components/arrow-icon/arrow-icon';
import { type CatalogProject } from '../project-catalog';

const TAG_SEPARATOR = ' · ';

/** One small project in the grid of the work page. */
@Component({
  selector: 'app-project-tile',
  imports: [ArrowIcon, TranslocoDirective],
  templateUrl: './project-tile.html',
})
export class ProjectTile {
  readonly project = input.required<CatalogProject>();

  readonly tags = computed(() => this.project().tags.join(TAG_SEPARATOR));
}
