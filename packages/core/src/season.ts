export type Season = 'spring' | 'summer' | 'autumn' | 'winter' | 'halloween' | 'christmas' | (string & {});

/** Tramo del año, con [mes, día] incluidos. Puede cruzar el año nuevo. */
export interface SeasonRule {
  season: Season;
  from: [month: number, day: number];
  to: [month: number, day: number];
}

/** Hemisferio norte. Gana la primera que coincide: las festividades van antes. */
export const defaultRules: SeasonRule[] = [
  { season: 'halloween', from: [10, 20], to: [11, 1] },
  { season: 'christmas', from: [12, 1], to: [1, 6] },
  { season: 'spring', from: [3, 1], to: [5, 31] },
  { season: 'summer', from: [6, 1], to: [8, 31] },
  { season: 'autumn', from: [9, 1], to: [11, 30] },
  { season: 'winter', from: [1, 1], to: [2, 29] },
];

const ordinal = ([month, day]: [number, number]) => month * 100 + day;

function covers({ from, to }: SeasonRule, today: number) {
  const [start, end] = [ordinal(from), ordinal(to)];
  if (start <= end) return today >= start && today <= end;
  return today >= start || today <= end;
}

export function detectSeason(date = new Date(), rules = defaultRules): Season | undefined {
  const today = ordinal([date.getMonth() + 1, date.getDate()]);
  return rules.find((rule) => covers(rule, today))?.season;
}

/** Reparto sin azar, para que servidor y navegador dibujen lo mismo. */
export function particles(count = 24) {
  return Array.from({ length: count }, (_, i) => {
    const duration = 11 + (i % 9) * 1.4;
    return {
      '--sl-x': `${(i * 37 + 11) % 100}`,
      '--sl-size': `${5 + ((i * 5) % 9)}px`,
      '--sl-duration': `${duration.toFixed(1)}s`,
      '--sl-delay': `${(-((i * 0.73) % duration)).toFixed(2)}s`,
      '--sl-drift': `${(i % 2 === 0 ? 1 : -1) * (28 + (i % 7) * 10)}px`,
      '--sl-opacity': (0.4 + (i % 5) * 0.08).toFixed(2),
    };
  });
}
