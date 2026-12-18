import { Type } from '@angular/core';

import { Language } from '../../config/languages';
import { Posts } from '../post-catalog';
import { AstroToAngular } from './astro-to-angular/astro-to-angular';
import { AstroToAngularDe } from './astro-to-angular/astro-to-angular-de';
import { AstroToAngularNl } from './astro-to-angular/astro-to-angular-nl';
import { CalendarMcpPost } from './calendar-mcp/calendar-mcp';
import { CalendarMcpPostDe } from './calendar-mcp/calendar-mcp-de';
import { CalendarMcpPostNl } from './calendar-mcp/calendar-mcp-nl';
import { CalendarManagementPost } from './calendar-management/calendar-management';
import { CalendarManagementPostDe } from './calendar-management/calendar-management-de';
import { CalendarManagementPostNl } from './calendar-management/calendar-management-nl';
import { Capacitor9MigrationPost } from './capacitor-9-migration/capacitor-9-migration';
import { Capacitor9MigrationPostDe } from './capacitor-9-migration/capacitor-9-migration-de';
import { Capacitor9MigrationPostNl } from './capacitor-9-migration/capacitor-9-migration-nl';
import { CapacitorCalendarPost } from './capacitor-calendar/capacitor-calendar';
import { CapacitorCalendarPostDe } from './capacitor-calendar/capacitor-calendar-de';
import { CapacitorCalendarPostNl } from './capacitor-calendar/capacitor-calendar-nl';
import { VpsHosting } from './vps-hosting/vps-hosting';
import { VpsHostingDe } from './vps-hosting/vps-hosting-de';
import { VpsHostingNl } from './vps-hosting/vps-hosting-nl';

type PostTranslations = Readonly<
  { en: Type<unknown> } & Partial<Record<Language, Type<unknown>>>
>;

/**
 * The component with the text of each post, in each language that has a
 * translation. English is required. List the same languages under
 * "languages" in post-catalog.ts.
 */
export const POST_CONTENT: Readonly<Record<Posts, PostTranslations>> = {
  [Posts.ASTRO_TO_ANGULAR]: {
    de: AstroToAngularDe,
    en: AstroToAngular,
    nl: AstroToAngularNl,
  },
  [Posts.CALENDAR_MANAGEMENT]: {
    de: CalendarManagementPostDe,
    en: CalendarManagementPost,
    nl: CalendarManagementPostNl,
  },
  [Posts.CALENDAR_MCP]: {
    de: CalendarMcpPostDe,
    en: CalendarMcpPost,
    nl: CalendarMcpPostNl,
  },
  [Posts.CAPACITOR_9_MIGRATION]: {
    de: Capacitor9MigrationPostDe,
    en: Capacitor9MigrationPost,
    nl: Capacitor9MigrationPostNl,
  },
  [Posts.CAPACITOR_CALENDAR]: {
    de: CapacitorCalendarPostDe,
    en: CapacitorCalendarPost,
    nl: CapacitorCalendarPostNl,
  },
  [Posts.VPS_HOSTING]: {
    de: VpsHostingDe,
    en: VpsHosting,
    nl: VpsHostingNl,
  },
};
