import type {PageData, PageFactory} from './types';

type Place = {charId: number; op: string; name?: string; m: number[]};
const values = [0, -6.25, -1.5, 5.25, -3.5, 2.29, 1.5, 4.5];

// NMS L11 P037. Keep the original non-overlapping drop areas and indicate
// exactly which point each box represents. The number line is in twips.
export function alignRationalGame(data: PageData): PageData {
  const slots = data.dictionary[193];
  const draws = slots.draws.slice();
  const placements: Place[] = data.dictionary[279].frames[511];
  for (const [i, n] of values.entries()) {
    const name = 'Mc_Tar_' + (i + 1);
    const box = placements.find(tag => tag.op === 'place' && tag.name === name);
    if (!box) throw Error('MATH_RATIONAL_BOX_MISSING');
    const x = 52 + n * 745;
    draws.push({line: {w: 22, c: [32, 54, 84, 255]}, path: 'M' + box.m[4] + ' -871L' + x + ' -641'});
    draws.push({fill: {t: 's', c: [14, 30, 54, 255]}, path:
      'M' + (x - 53) + ' -641a53 53 0 1 0 106 0a53 53 0 1 0 -106 0z'});
  }
  const bounds = {...slots.bounds, ymax: -588};
  return {...data, dictionary: {...data.dictionary, 193: {...slots, draws, bounds}}};
}

// The parent resets positions before the cards' individual load handlers
// have saved their origins. Seed those same fields from the authored frame.
// Otherwise each undefined coordinate is coerced to zero and all eight
// numbers occupy one location. Leave scoring and the timer to the source.
export function rationalGameFactory(data: PageData, original: PageFactory): PageFactory {
  const placements: Place[] = data.dictionary[279].frames[511];
  const cards = placements.filter(t => t.op === 'place' && /^Scr_[1-8]$/.test(t.name ?? ''));
  if (cards.length !== 8) throw Error('MATH_RATIONAL_CARDS_MISSING');
  return helpers => {
    const scripts = original(helpers);
    const enter = scripts.sprite279_frame512;
    if (!enter) throw Error('MATH_RATIONAL_RESET_MISSING');
    return {...scripts, sprite279_frame512(scope, receiver) {
      for (const card of cards) {
        const actor = helpers.getVar(scope, card.name);
        if (!actor) throw Error('MATH_RATIONAL_CARD_NOT_PLACED');
        helpers.set(actor, 'oX', card.m[4] / 20);
        helpers.set(actor, 'oY', card.m[5] / 20);
      }
      return enter(scope, receiver);
    }};
  };
}
