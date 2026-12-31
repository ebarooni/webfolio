import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { localizationTestingModule } from '../../testing/localization-testing';
import { Contact } from './contact';
import { ContactForm, ContactFormData } from './contact-form/contact-form';

describe('Contact', () => {
  const data: ContactFormData = {
    email: 'max@example.com',
    message: 'Hello',
    name: 'Max Mustermann',
    website: '',
    fax: '',
    duration: 8000,
  };

  let fixture: ComponentFixture<Contact>;
  let httpTestingController: HttpTestingController;

  function form(): ContactForm {
    return fixture.debugElement.query(By.directive(ContactForm))
      .componentInstance as ContactForm;
  }

  function submit(): void {
    form().formSubmitted.emit(data);
    fixture.detectChanges();
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Contact, localizationTestingModule()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Contact);
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should show the headline of the screen', () => {
    const headline = fixture.debugElement.query(By.css('h1'))
      .nativeElement as HTMLElement;

    expect(headline.textContent.trim()).toBe(
      'Want to work together, or just say hello?',
    );
  });

  it('should say what happens after the message', () => {
    const steps = fixture.debugElement
      .queryAll(By.css('ol strong'))
      .map((step) => (step.nativeElement as HTMLElement).textContent.trim());

    expect(steps).toEqual(['You write.', 'I answer.', 'We talk.']);
  });

  it('should link to the profiles as safe external links', () => {
    const links = fixture.debugElement
      .queryAll(By.css('section a'))
      .map((link) => link.nativeElement as HTMLAnchorElement);

    expect(links.map((link) => link.textContent.trim())).toEqual([
      'GitHub',
      'LinkedIn',
    ]);
    expect(links.every((link) => link.rel.includes('noopener'))).toBe(true);
  });

  it('should send the form data and report success', () => {
    submit();

    expect(form().isSubmitting()).toBe(true);

    const request = httpTestingController.expectOne('/api/v1/contact-form');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(data);

    request.flush({});
    fixture.detectChanges();

    expect(form().isSubmitting()).toBe(false);
    expect(form().status()).toBe('sent');
  });

  it('should report a failure when the server refuses the message', () => {
    submit();

    httpTestingController
      .expectOne('/api/v1/contact-form')
      .flush(null, { status: 503, statusText: 'Service Unavailable' });
    fixture.detectChanges();

    expect(form().isSubmitting()).toBe(false);
    expect(form().status()).toBe('failed');
  });

  it('should not send a second request while one is in progress', () => {
    submit();
    submit();

    httpTestingController.expectOne('/api/v1/contact-form').flush({});
  });

  it('should wait until the form was open long enough before it sends', () => {
    vi.useFakeTimers();

    try {
      form().formSubmitted.emit({ ...data, duration: 1200 });
      fixture.detectChanges();

      expect(form().isSubmitting()).toBe(true);
      httpTestingController.expectNone('/api/v1/contact-form');

      vi.advanceTimersByTime(1800);

      const request = httpTestingController.expectOne('/api/v1/contact-form');
      expect(request.request.body).toEqual({ ...data, duration: 3000 });
      request.flush({});
    } finally {
      vi.useRealTimers();
    }
  });
});
