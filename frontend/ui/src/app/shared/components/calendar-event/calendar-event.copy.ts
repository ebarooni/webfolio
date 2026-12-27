import { CopyShape, LocalizedCopy } from '../../../localization/localized-copy';

const en = {
  calendar: 'Calendar',
  weekday: 'Mon',
  saved: 'Saved',
} as const;

export const CALENDAR_EVENT_COPY: LocalizedCopy<CopyShape<typeof en>> = {
  en,
  de: { calendar: 'Kalender', weekday: 'Mo', saved: 'Gespeichert' },
  nl: { calendar: 'Agenda', weekday: 'ma', saved: 'Opgeslagen' },
};
