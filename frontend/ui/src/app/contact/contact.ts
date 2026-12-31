import { HttpClient } from '@angular/common/http';
import { Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { TranslocoDirective } from '@jsverse/transloco';
import { finalize, switchMap, timer } from 'rxjs';

import { SOCIAL_LINKS, type SocialId } from '../config/social-links';
import { ArrowIcon } from '../shared/components/arrow-icon/arrow-icon';
import { PageIntro } from '../shared/components/page-intro/page-intro';
import {
  ContactForm,
  ContactFormData,
  MIN_FILL_TIME_MS,
  SubmissionStatus,
} from './contact-form/contact-form';

const PROFILE_IDS: ReadonlySet<SocialId> = new Set<SocialId>([
  'linkedin',
  'github',
]);

@Component({
  selector: 'app-contact',
  imports: [ArrowIcon, ContactForm, PageIntro, TranslocoDirective],
  templateUrl: './contact.html',
})
export class Contact {
  private readonly http = inject(HttpClient);
  private readonly destroyRef = inject(DestroyRef);

  readonly stepKeys: readonly string[] = ['write', 'answer', 'talk'];

  // The footer has the other profiles.
  readonly links = SOCIAL_LINKS.filter(({ id }) => PROFILE_IDS.has(id));
  readonly isSubmitting = signal(false);
  readonly status = signal<SubmissionStatus>('idle');

  submitForm(data: ContactFormData): void {
    if (this.isSubmitting()) {
      return;
    }

    this.isSubmitting.set(true);
    this.status.set('idle');

    // The backend drops messages that come too soon after the form opened.
    // A person who is that fast waits a moment, with the sending state shown.
    const wait = Math.max(0, MIN_FILL_TIME_MS - data.duration);
    const body = { ...data, duration: data.duration + wait };
    const request = this.http.post('/api/v1/contact-form', body);

    (wait > 0 ? timer(wait).pipe(switchMap(() => request)) : request)
      .pipe(
        finalize(() => {
          this.isSubmitting.set(false);
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe({
        next: () => {
          this.status.set('sent');
        },
        error: () => {
          this.status.set('failed');
        },
      });
  }
}
