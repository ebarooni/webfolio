import { CopyShape, LocalizedCopy } from '../../../localization/localized-copy';

const en = {
  label: 'From the blog',
  title: 'Guides and articles.',
  lead: 'Step-by-step guides that go further than the reference, with code for real Ionic and Capacitor apps.',
  newest: 'Newest',
  readGuide: 'Read the article',
  allPosts: 'All Capacitor posts on the blog',
} as const;

type GuidesCopy = CopyShape<typeof en>;

export const GUIDES_COPY: LocalizedCopy<GuidesCopy> = {
  en,
  de: {
    label: 'Aus dem Blog',
    title: 'Anleitungen und Artikel.',
    lead: 'Schritt-für-Schritt-Anleitungen, die tiefer gehen als die Referenz, mit Code für echte Ionic- und Capacitor-Apps.',
    newest: 'Neu',
    readGuide: 'Artikel lesen',
    allPosts: 'Alle Capacitor-Beiträge im Blog',
  },
  nl: {
    label: 'Van de blog',
    title: 'Handleidingen en artikelen.',
    lead: 'Stapsgewijze handleidingen die verder gaan dan de referentie, met code voor echte Ionic- en Capacitor-apps.',
    newest: 'Nieuwste',
    readGuide: 'Lees het artikel',
    allPosts: 'Alle Capacitor-berichten op de blog',
  },
};
