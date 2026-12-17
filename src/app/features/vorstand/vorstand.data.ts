export interface Vorstandsamt {
  amt: string;
  name: string;
}

// Vorstand der ARGE Fechingen (Stand September 2026)
export const VORSTAND: Vorstandsamt[] = [
  { amt: 'Vorsitzender', name: 'Jens Ammer' },
  { amt: 'Stellvertretender Vorsitzender', name: 'Peter Strobel' },
  { amt: 'Kassiererin', name: 'Kerstin Kohl-Leismann' },
  { amt: 'Schriftführer', name: 'Alexander Schwager' },
  { amt: 'Beisitzerin', name: 'Celine Leismann' },
  { amt: 'Beisitzerin', name: 'Ursula Wörner' },
  { amt: 'Beisitzer', name: 'Thomas Seibert' },
  { amt: 'Beisitzer', name: 'Jonas Schmitt' },
];

export const GRUPPENBILD = {
  src: '/assets/bilder/vorstand-2026.webp',
  width: 1600,
  height: 797,
  alt: 'Gruppenbild des Vorstands der ARGE Fechingen: acht Personen stehen nebeneinander vor einem Hang mit Häusern von Fechingen.',
  personen:
    'Jonas Schmitt, Kerstin Kohl-Leismann, Thomas Seibert, Peter Strobel, Celine Leismann, Alexander Schwager, Ursula Wörner, Jens Ammer',
  credit: 'Heiko Lehmann',
};
