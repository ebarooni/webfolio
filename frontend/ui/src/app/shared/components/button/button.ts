import { Component, input } from '@angular/core';

export type ButtonTone = 'ink' | 'inverted';

/**
 * The main action of a section. It is a link when it opens a page and a
 * button when it does an action in the page. The look is the same. Use the
 * inverted tone on an ink surface.
 */
@Component({
  selector: 'a[appButton], button[appButton]',
  templateUrl: './button.html',
  host: {
    class:
      'focus-ring inline-flex min-h-13 cursor-pointer items-center justify-center gap-2.5 rounded-[0.875rem] px-6 font-semibold transition-opacity hover:opacity-85 disabled:opacity-50 disabled:not-aria-busy:cursor-not-allowed aria-busy:cursor-progress motion-reduce:transition-none',
    '[class.bg-ink]': "tone() === 'ink'",
    '[class.text-base-100]': "tone() === 'ink'",
    '[class.bg-base-100]': "tone() === 'inverted'",
    '[class.text-ink]': "tone() === 'inverted'",
  },
})
export class Button {
  readonly tone = input<ButtonTone>('ink');
}
