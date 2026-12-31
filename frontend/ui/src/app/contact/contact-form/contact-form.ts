import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';

import { Route } from '../../config/route';
import { LocalizePathPipe } from '../../localization/localize-path.pipe';
import { ArrowIcon } from '../../shared/components/arrow-icon/arrow-icon';
import { Button } from '../../shared/components/button/button';
import { FormField } from '../../shared/components/form-field/form-field';
import { StatusMessage } from '../../shared/components/status-message/status-message';

// A name starts with a letter of any script. Letters, marks, spaces,
// apostrophes, hyphens and periods can follow, as in "Daniël", "Łukasz",
// "D’Angelo" or "Dr. Jane van 't Hof". The backend also allows 100 characters.
const NAME_PATTERN = /^\p{L}[\p{L}\p{M}'’. -]*$/u;
const MAX_NAME_LENGTH = 100;

// A host name with at least one dot, with or without "https://", and an
// optional path. Same rule as the backend (ContactFormRequest.WEBSITE_PATTERN).
const WEBSITE_PATTERN =
  /^((https?:\/\/)?[^\s/?#.]+(\.[^\s/?#.]+)+([/?#]\S*)?)?$/i;
const MAX_WEBSITE_LENGTH = 200;

// Spaces around a pasted address are not an error: the form sends it trimmed.
function websiteValidator(control: AbstractControl<string>) {
  return WEBSITE_PATTERN.test(control.value.trim()) ? null : { website: true };
}

/**
 * The backend drops a message that was sent sooner than this after the form
 * opened (contact-form.min-fill-time). A script that posts at once looks like
 * that. The contact screen waits for the rest of this time before it sends, so
 * a fast person is never dropped.
 */
export const MIN_FILL_TIME_MS = 3000;

export type SubmissionStatus = 'idle' | 'sent' | 'failed';

export interface ContactFormData {
  email: string;
  message: string;
  name: string;
  /** Optional. An empty text when the sender left it out. */
  website: string;
  /** Bot check: the hidden trap field. People do not see it, so only a bot fills it in. */
  fax: string;
  /** Bot check: milliseconds from the moment the form opened to the submit. */
  duration: number;
}

@Component({
  imports: [
    ArrowIcon,
    Button,
    FormField,
    LocalizePathPipe,
    ReactiveFormsModule,
    RouterLink,
    StatusMessage,
    TranslocoDirective,
  ],
  selector: 'app-contact-form',
  templateUrl: './contact-form.html',
})
export class ContactForm {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly invalidNotice =
    viewChild<ElementRef<HTMLElement>>('invalidNotice');

  readonly isSubmitting = input(false);
  readonly status = input<SubmissionStatus>('idle');
  readonly formSubmitted = output<ContactFormData>();

  readonly maxMessageLength = 1000;
  readonly privacyLink = `/${Route.PRIVACY}`;

  readonly contactForm = this.fb.group({
    name: this.fb.control('', {
      validators: [
        (control) => Validators.required(control),
        Validators.pattern(NAME_PATTERN),
        Validators.minLength(2),
        Validators.maxLength(MAX_NAME_LENGTH),
      ],
      updateOn: 'blur',
    }),
    email: this.fb.control('', {
      validators: [
        (control) => Validators.required(control),
        (control) => Validators.email(control),
      ],
      updateOn: 'blur',
    }),
    website: this.fb.control('', {
      validators: [websiteValidator, Validators.maxLength(MAX_WEBSITE_LENGTH)],
      updateOn: 'blur',
    }),
    message: this.fb.control('', {
      validators: [
        (control) => Validators.required(control),
        Validators.minLength(2),
        Validators.maxLength(this.maxMessageLength),
      ],
    }),
  });

  // Bot check, not part of the form group: it has no rules, and setValue in
  // tests and a reset must not touch it.
  readonly trapControl = this.fb.control('');

  // Set when the form is created in the browser. The prerendered form is not
  // used for this: hydration creates the component again.
  private openedAt = performance.now();

  readonly nameControl = this.contactForm.controls.name;
  readonly emailControl = this.contactForm.controls.email;
  readonly websiteControl = this.contactForm.controls.website;
  readonly messageControl = this.contactForm.controls.message;

  readonly message = toSignal(this.messageControl.valueChanges, {
    initialValue: '',
  });

  private readonly wasRefused = signal(false);
  private readonly formStatus = toSignal(this.contactForm.statusChanges, {
    initialValue: this.contactForm.status,
  });

  readonly showsInvalidNotice = computed(
    () => this.wasRefused() && this.formStatus() === 'INVALID',
  );

  constructor() {
    // The text stays in the form until the server has accepted it.
    effect(() => {
      if (this.status() === 'sent') {
        this.contactForm.reset({
          email: '',
          message: '',
          name: '',
          website: '',
        });
        this.trapControl.reset('');
        this.openedAt = performance.now();
      }
    });
  }

  isInvalid(control: AbstractControl): boolean {
    return control.invalid && (control.touched || control.dirty);
  }

  submit(): void {
    if (this.isSubmitting()) {
      return;
    }

    if (this.contactForm.invalid) {
      this.contactForm.markAllAsTouched();
      this.wasRefused.set(true);
      this.showFirstInvalidField();
      return;
    }

    this.wasRefused.set(false);

    const { email, name, message, website } = this.contactForm.getRawValue();

    const sanitizedMessage = message
      .trim()
      // eslint-disable-next-line no-control-regex
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .replace(/[^\S\r\n]+/g, ' ')
      .replace(/^[ \t]+|[ \t]+$/gm, '');

    this.formSubmitted.emit({
      email,
      name,
      message: sanitizedMessage,
      website: website.trim(),
      fax: this.trapControl.value,
      duration: Math.round(performance.now() - this.openedAt),
    });
  }

  // On a phone, the first fields can be above the screen when the visitor
  // presses the button. The notice shows too when there is room for both.
  private showFirstInvalidField(): void {
    afterNextRender(
      {
        write: () => {
          const field = this.host.nativeElement.querySelector<HTMLElement>(
            '[aria-invalid="true"]',
          );

          field?.focus({ preventScroll: true });
          this.invalidNotice()?.nativeElement.scrollIntoView({
            block: 'nearest',
          });
          field?.scrollIntoView({ block: 'nearest' });
        },
      },
      { injector: this.injector },
    );
  }
}
