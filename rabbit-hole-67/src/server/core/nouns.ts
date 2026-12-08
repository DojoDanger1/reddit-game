import winkNLP, { type ItemToken, type WinkMethods } from 'wink-nlp';
import englishModel from 'wink-eng-lite-web-model';

let model: WinkMethods | undefined;

export function rankTitleNouns(titles: readonly string[]) {
  const nlp = (model ??= winkNLP(englishModel));
  const counts = new Map<string, number>();
  for (const title of titles) {
    nlp
      .readDoc(title)
      .tokens()
      .each((token: ItemToken) => {
        if (token.out(nlp.its.pos) !== 'NOUN') return;
        // @ts-expect-error wink-nlp 2.4 types omit the supported lemma mapper from ItemToken.out.
        const word = String(token.out(nlp.its.lemma)).toLowerCase();
        counts.set(word, (counts.get(word) ?? 0) + 1);
      });
  }
  return Array.from(counts, ([word, count]) => ({ word, weight: count }))
    .sort((a, b) => b.weight - a.weight || a.word.localeCompare(b.word, 'en'))
    .slice(0, 6);
}
