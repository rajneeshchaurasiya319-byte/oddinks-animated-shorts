import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  ferrari_street: [[22.4, 0.65, 9.45], [2.1, 0.7, 1.0]],
  desk: [[0.0, 0.75, -5.6], [1.1, 0.65, 0.5]],
  keys_desk: [[-0.25, 0.85, -5.44], [0.42, 0.3, 0.3]],
  cash_desk: [[-0.05, 0.86, -5.45], [0.55, 0.35, 0.3]],
  vault_car: [[80.0, 0.7, -3.3], [2.0, 0.85, 2.2]],
  vault_door: [[80.0, 1.5, -1.65], [1.45, 1.45, 0.5]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Red Ferrari + billionaire outside First National Bank, push in as he walks toward the entrance',
    keys: [
      K(R.hook, ['billionaire', 'prop:ferrari_street'], 'FS', 24, 10, 44, {push: 1.06}),
      K(T('hook', 'walks'), 'billionaire', 'MS', 14, 5, 40, {move: 'arc', lead: 0.35, dur: 1.1, push: 1.08}),
    ],
  },
  {
    name: 'bank_ask',
    why: 'Banker demands collateral, arc to billionaire slamming Ferrari keys onto the mahogany desk',
    keys: [
      K(R.bank_ask, 'banker', 'MCU', -12, 4, 40, {push: 1.05}),
      K(T('bank_ask', 'So'), 'billionaire', 'MS', 18, 4, 40, {move: 'arc', lead: 0.25, dur: 0.75, push: 1.08}),
      K(T('bank_ask', '$250,000'), ['billionaire', 'prop:keys_desk', 'banker'], 'MS', 14, 10, 42, {move: 'pullpush', lead: 0.2, dur: 0.65, push: 1.06}),
    ],
  },
  {
    name: 'laugh',
    why: 'Both bankers laughing at him, then pan over to the calm billionaire',
    keys: [
      K(R.laugh, ['banker', 'shopper2'], 'MS', -14, 4, 40, {push: 1.08}),
      K(T('laugh', 'They'), 'billionaire', 'MCU', 14, 3, 38, {move: 'pan', lead: 0.2, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'vault',
    why: 'Ferrari drives into the underground vault, then push onto the steel vault door locking tight',
    keys: [
      K(R.vault, ['prop:vault_car', 'banker'], 'FS', 14, 10, 42, {push: 1.06}),
      K(T('vault', 'vault'), 'prop:vault_door', 'FS', 8, 5, 40, {move: 'arc', lead: 0.2, dur: 0.75, push: 1.1}),
    ],
  },
  {
    name: 'two_weeks',
    why: 'Two weeks later: billionaire walks back in and pays $5,000 plus $15 interest',
    keys: [
      K(R.two_weeks, 'billionaire', 'FS', 18, 6, 42, {push: 1.06}),
      K(T('two_weeks', 'pays'), ['billionaire', 'banker'], 'MS', 12, 6, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.07}),
    ],
  },
  {
    name: 'confused',
    why: 'Confused banker stops him and asks why a billionaire needed $5,000',
    keys: [
      K(R.confused, 'banker', 'MS', 18, 4, 38, {push: 1.06}),
      K(T('confused', 'Why'), 'banker', 'MCU', 14, 3, 38, {move: 'pullpush', lead: 0.15, dur: 0.7, push: 1.06}),
    ],
  },
  {
    name: 'punchline',
    why: 'Billionaire smiles closely on setup, then pulls back to show the stunned banker on the punchline',
    keys: [
      K(R.punchline, 'billionaire', 'MCU', 10, 3, 40, {push: 1.06}),
      K(T('punchline', '"Where'), ['billionaire', 'banker'], 'MS', 12, 5, 42, {move: 'pullpush', lead: 0.2, dur: 0.85, push: 1.05}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: 8.63, a: 0.032, z: 0.18},   // keys slammed onto desk
  {t: 21.55, a: 0.028, z: 0.22},  // heavy vault door locks tight
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: 8.63, a: 0.14},
];
