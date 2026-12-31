import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { Experience } from './experience';

describe('Experience', () => {
  let fixture: ComponentFixture<Experience>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Experience, localizationTestingModule()],
    }).compileComponents();

    fixture = TestBed.createComponent(Experience);
    fixture.detectChanges();
  });

  it('should render every translated entry', () => {
    const titles = fixture.debugElement
      .queryAll(By.css('h3'))
      .map((title) => (title.nativeElement as HTMLElement).textContent.trim());

    expect(titles).toEqual([
      'Full stack software engineer',
      'Freelance plugin developer, Capawesome',
      'B.Sc. Industrial Engineering',
    ]);
  });
});
