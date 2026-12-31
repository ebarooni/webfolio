import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, inject, input, output, PLATFORM_ID } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { distinctUntilChanged, EMPTY, fromEvent, map, startWith } from 'rxjs';

import { Language } from '../../config/languages';
import { Route } from '../../config/route';
import { Theme } from '../../config/themes-array';
import { Brand } from '../brand/brand';
import { LanguageSwitch } from '../language-switch/language-switch';
import { ThemeSwitch } from '../theme-switch/theme-switch';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';

// About the height of the two rows on a small screen, in pixels.
const CONDENSE_AFTER_SCROLL = 96;

type NavItem = Readonly<{
  labelKey: string;
  link: string;
}>;

@Component({
  selector: 'app-navbar',
  imports: [
    LocalizePathPipe,
    Brand,
    LanguageSwitch,
    RouterLink,
    RouterLinkActive,
    ThemeSwitch,
    TranslocoDirective,
  ],
  templateUrl: './navbar.html',
})
export class Navbar {
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  // Two rows take much of a phone screen, so a reader gets only one. The
  // language and the theme come back at the top. Large screens have one
  // row at all times.
  readonly isCondensed = toSignal(this.scrolledPastTop(), {
    initialValue: false,
  });

  readonly selectedTheme = input.required<Theme>();
  readonly selectedLanguage = input.required<Language>();
  readonly themeChanged = output<Theme>();
  readonly languageChanged = output<Language>();

  readonly navItems: readonly NavItem[] = [
    { labelKey: 'work', link: `/${Route.PROJECTS}` },
    { labelKey: 'writing', link: `/${Route.BLOG}` },
    { labelKey: 'about', link: `/${Route.ABOUT}` },
    { labelKey: 'contact', link: `/${Route.CONTACT}` },
  ];

  private scrolledPastTop() {
    const { window } = this;

    if (!this.isBrowser || !window) {
      return EMPTY;
    }

    return fromEvent(window, 'scroll', { passive: true }).pipe(
      startWith(null),
      map(() => window.scrollY > CONDENSE_AFTER_SCROLL),
      distinctUntilChanged(),
    );
  }
}
