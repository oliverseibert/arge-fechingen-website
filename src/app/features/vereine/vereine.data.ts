import { IconName } from '../../shared/icon';

export interface Mitgliedsverein {
  name: string;
  /** Symbol passend zum Verein; Flagge, wenn nichts Eindeutiges passt */
  icon: IconName;
}

// Mitgliedsvereine der ARGE Fechingen (Stand 2026, Liste von Jens Ammer)
export const MITGLIEDSVEREINE: Mitgliedsverein[] = [
  { name: 'Brückenbauverein Fechingen', icon: 'bridge' },
  { name: 'Don-Bosco-Schulverein', icon: 'graduation-cap' },
  { name: 'Ev. Kirchengemeinde Saarbrücken-Halberg', icon: 'church' },
  { name: 'Fechinger Musikanten', icon: 'music' },
  { name: 'Förderverein Fechinger Bad', icon: 'waves' },
  { name: 'Frauenchor Bel Canto', icon: 'mic' },
  { name: 'Freiwillige Feuerwehr Fechingen', icon: 'flame' },
  { name: 'Fußballverein Fechingen', icon: 'football' },
  { name: 'Heimatgeschichtlicher Arbeitskreis', icon: 'book-open' },
  { name: 'Kath. Pfarrei St. Martin Saarbrücken-Halberg', icon: 'church' },
  { name: 'Kulturvereinigung Fechingen', icon: 'landmark' },
  { name: 'NABU Fechingen-Kleinblittersdorf', icon: 'leaf' },
  { name: 'Netzwerk Gute Nachbarschaft', icon: 'heart' },
  { name: 'Obst- und Gartenbauverein Fechingen', icon: 'apple' },
  { name: 'Schützenverein Fechingen', icon: 'target' },
  { name: 'Turnverein Fechingen', icon: 'activity' },
];
