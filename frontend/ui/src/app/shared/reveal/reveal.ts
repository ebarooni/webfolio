import { DOCUMENT, isPlatformServer } from '@angular/common';
import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  PLATFORM_ID,
} from '@angular/core';

// Marks an element in the prerendered HTML. The browser has painted it
// before the app starts.
export const PRERENDERED_ATTRIBUTE = 'data-reveal-prerendered';

@Directive({
  selector: '[appReveal]',
  host: {
    '[style.--bookmark-status-reveal-delay]': 'revealDelay()',
  },
})
export class Reveal implements AfterViewInit {
  private readonly elementRef = inject(ElementRef<HTMLElement>);
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly revealDelay = input('0ms');

  private readonly onServer = isPlatformServer(inject(PLATFORM_ID));

  constructor() {
    if (this.onServer) {
      const element = this.elementRef.nativeElement as HTMLElement;
      element.setAttribute(PRERENDERED_ATTRIBUTE, '');
    }
  }

  ngAfterViewInit(): void {
    // The prerendered HTML keeps the mark. Only the browser reads it.
    if (this.onServer) {
      return;
    }

    const view = this.document.defaultView;
    const element = this.elementRef.nativeElement as HTMLElement;
    const prerendered = element.hasAttribute(PRERENDERED_ATTRIBUTE);
    element.removeAttribute(PRERENDERED_ATTRIBUTE);

    if (!view) {
      return;
    }

    const motionQuery = view.matchMedia?.('(prefers-reduced-motion: reduce)');
    const reducedMotion = motionQuery?.matches ?? false;

    if (reducedMotion || typeof view.IntersectionObserver !== 'function') {
      return;
    }

    // The visitor already sees a prerendered element on the screen. To hide
    // it and fade it in again makes it blink and delays the largest paint.
    if (prerendered && isOnScreen(element, view)) {
      return;
    }

    element.classList.add('bookmark-status-reveal-pending');

    let revealed = false;
    let timeoutId = 0;

    const finish = (observer: IntersectionObserver): void => {
      if (revealed) {
        return;
      }

      revealed = true;
      element.classList.add('bookmark-status-revealed');
      observer.unobserve(element);
      view.clearTimeout(timeoutId);
    };

    const observer = new view.IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          finish(observer);
        }
      },
      {
        rootMargin: '0px 0px -8% 0px',
        threshold: 0.12,
      },
    );

    observer.observe(element);
    timeoutId = view.setTimeout(() => {
      finish(observer);
    }, 1500);

    this.destroyRef.onDestroy(() => {
      view.clearTimeout(timeoutId);
      observer.disconnect();
    });
  }
}

function isOnScreen(element: HTMLElement, view: Window): boolean {
  const bounds = element.getBoundingClientRect();

  return bounds.top < view.innerHeight && bounds.bottom > 0;
}
