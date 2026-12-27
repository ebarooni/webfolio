import { Component } from '@angular/core';

import { ContactPanel } from '../shared/components/contact-panel/contact-panel';
import { Focus } from './focus/focus';
import { HomeHero } from './hero/hero';
import { LatestPosts } from './latest-posts/latest-posts';
import { Proof } from './proof/proof';
import { SelectedWork } from './selected-work/selected-work';

@Component({
  selector: 'app-home',
  templateUrl: './home.html',
  imports: [ContactPanel, Focus, HomeHero, LatestPosts, Proof, SelectedWork],
  host: {
    class: 'flex flex-1 flex-col',
  },
})
export class Home {}
