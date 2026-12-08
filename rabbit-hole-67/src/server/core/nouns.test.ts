import { describe, expect, it } from 'vitest';
import { rankTitleNouns } from './nouns';

describe('rankTitleNouns', () => {
  it('combines noun plurals, counts repetitions and returns the top six', () => {
    const nouns = rankTitleNouns([
      'Two pans and a pan.',
      'The pan is on the stove.',
      'The shelf has a lid, a skillet, a spoon, a bowl and a fork.',
    ]);
    expect(nouns).toHaveLength(6);
    expect(nouns[0]).toEqual({ word: 'pan', count: 3 });
    expect(nouns.every(({ count }) => count > 0)).toBe(true);
  });

  it('returns an empty result for an empty community', () => {
    expect(rankTitleNouns([])).toEqual([]);
  });
});
