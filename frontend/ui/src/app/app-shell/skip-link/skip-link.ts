import { Component, DOCUMENT, inject, input } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { filter, map } from 'rxjs';

/*
 * The first stop for the Tab key. It lets keyboard and screen reader users
 * go past the navbar to the page content. The page has <base href="/">, so
 * a bare "#id" link would open the home page. The link holds the full
 * address of the current page instead.
 */
@Component({
  selector: 'app-skip-link',
  imports: [TranslocoDirective],
  templateUrl: './skip-link.html',
  styleUrl: './skip-link.css',
})
export class SkipLink {
  private readonly document = inject(DOCUMENT);
  private readonly router = inject(Router);

  readonly targetId = input.required<string>();

  private readonly path = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );

  href(): string {
    const [path] = this.path().split('#');

    return `${path}#${this.targetId()}`;
  }

  // Focus moves to the content, so the next Tab starts there.
  skip(event: Event): void {
    const target = this.document.getElementById(this.targetId());

    if (!target) {
      return;
    }

    event.preventDefault();
    target.focus();
  }
}
