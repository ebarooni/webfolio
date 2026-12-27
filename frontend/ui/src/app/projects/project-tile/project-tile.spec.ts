import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { beforeEach, describe, expect, it } from 'vitest';

import { localizationTestingModule } from '../../../testing/localization-testing';
import { PROJECTS } from '../project-catalog';
import { ProjectTile } from './project-tile';

describe('ProjectTile', () => {
  let fixture: ComponentFixture<ProjectTile>;

  function link(): HTMLAnchorElement {
    return fixture.debugElement.query(By.css('a'))
      .nativeElement as HTMLAnchorElement;
  }

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProjectTile, localizationTestingModule()],
    }).compileComponents();

    fixture = TestBed.createComponent(ProjectTile);
    fixture.componentRef.setInput('project', PROJECTS[0]);
    fixture.detectChanges();
  });

  it('should open the project as a safe link in a new tab', () => {
    expect(link().getAttribute('href')).toBe(PROJECTS[0].href);
    expect(link().target).toBe('_blank');
    expect(link().rel).toContain('noopener');
    expect(link().textContent).toContain('opens in a new tab');
  });

  it('should show the title, the translated description and the tags', () => {
    expect(link().textContent).toContain('Webfolio');
    expect(link().textContent).toContain('This website, built with Angular');
    expect(link().textContent).toContain('Angular · Tailwind CSS · Quarkus');
  });
});
