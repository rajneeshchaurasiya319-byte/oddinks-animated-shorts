import {TOTAL, shotAt, W, ease, cl, type V3} from '../../engine/core/clock';
import {autoGaze} from '../../engine/core/staging';
import {PersonP, seq} from '../../engine/chars/rig';
import type {CarP, MeterP, Things} from '../../engine/kits/downtown/street';
import type {CartP} from '../../engine/kits/grocery/store';

export {TOTAL, shotAt};

export type Stage = {
  people: PersonP[];
  carts: CartP[];
  extra: string[];
  cars: CarP[];
  meters: MeterP[];
  things: Things;
  clock: number;
  nStoryCars: number;
  // Custom story props
  ferrari?: {p: V3; ry: number; spin: number; driver?: boolean};
  bank?: {lobby: boolean; vault: boolean; keys: number; cash: number; interest: number; doorShut: number; lockTurn: number};
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [], Mt: MeterP[] = [];
  const K: CarP[] = [
    {p: [13.5, 0, 9.45], ry: Math.PI, col: '#2f4f6a'},
    {p: [31.5, 0, 9.45], ry: Math.PI, col: '#4a5a42'},
  ];

  let ferrari: Stage['ferrari'];
  let bank: Stage['bank'] = {lobby: false, vault: false, keys: 0, cash: 0, interest: 0, doorShut: 0, lockTurn: 0};

  switch (s.name) {
    case 'hook': {
      // Outside FIRST NATIONAL BANK (x = 19.4..25.4, z = 4.12)
      ferrari = {p: [22.4, 0, 9.45], ry: Math.PI, spin: 0};
      const u = ease(cl(lf / 110));
      const bx = 21.6 + 0.8 * u, bz = 7.3 - 2.2 * u;
      P.push({
        who: 'billionaire', p: [bx, 0, bz],
        ...(lf < 110 ? {act: 'walk' as const, expr: 'smirk' as const} : {act: 'present' as const, expr: 'proud' as const, lf: lf - 110}),
        gaze: 'cam',
      });
      // Nearby downtown pedestrians (clear of camera frustum)
      P.push({who: 'woman', p: [18.0 - 0.015 * lf, 0, 6.3], act: 'walk', expr: 'happy', bg: true});
      P.push({who: 'youngman', p: [32.0 + 0.012 * lf, 0, 19.2], act: 'walk', expr: 'neutral', bg: true});
      break;
    }

    case 'bank_ask': {
      const slamF = W('bank_ask', 'slams');
      const keysK = ease(cl((lf - slamF) / 10));
      bank = {lobby: true, vault: false, keys: keysK, cash: 0, interest: 0, doorShut: 0, lockTurn: 0};
      P.push({
        who: 'billionaire', p: [-1.25, 0, -4.45],
        ...seq(lf, [
          [0, 'idle', 'smirk'],
          [slamF - 8, 'present', 'smirk'],
          [slamF + 18, 'proud', 'smirk'],
        ]),
        gaze: [0.45, 1, -6.55],
      });
      P.push({
        who: 'banker', p: [0.45, 0, -6.55], sit: true,
        ...seq(lf, [
          [0, 'talk', 'neutral'],
          [slamF, 'idle', 'surprised'],
          [slamF + 20, 'think', 'smirk'],
        ]),
        talk: lf < slamF - 6,
        gaze: [-1.25, 1, -4.45],
      });
      P.push({
        who: 'shopper2', p: [2.7, 0, -6.25],
        ...seq(lf, [[0, 'idle', 'neutral'], [slamF + 10, 'lookSide', 'surprised']]),
        gaze: [-1.25, 1, -4.45],
      });
      break;
    }

    case 'laugh': {
      bank = {lobby: true, vault: false, keys: 1, cash: 0, interest: 0, doorShut: 0, lockTurn: 0};
      P.push({
        who: 'banker', p: [0.45, 0, -6.55], sit: true,
        ...seq(lf, [[0, 'cheer', 'grin'], [45, 'point', 'grin']]),
        gaze: [-1.25, 1, -4.45],
      });
      P.push({
        who: 'shopper2', p: [1.75, 0, -6.25],
        ...seq(lf, [[0, 'bounce', 'grin'], [40, 'cheer', 'happy']]),
        gaze: [0.45, 1, -6.55],
      });
      P.push({
        who: 'billionaire', p: [-1.25, 0, -4.45],
        act: 'idle', expr: 'smirk',
        gaze: 'cam',
      });
      break;
    }

    case 'vault': {
      const u = ease(cl(lf / 66));
      const fz = 0.1 - 5.2 * u;
      const doorShut = ease(cl((lf - 72) / 28));
      const lockTurn = ease(cl((lf - 98) / 22));
      ferrari = {p: [80, 0, fz], ry: -Math.PI / 2, spin: u * 16, driver: true};
      bank = {lobby: false, vault: true, keys: 0, cash: 0, interest: 0, doorShut, lockTurn};
      P.push({
        who: 'banker', p: [82.45, 0, 0.1],
        ...seq(lf, [[0, 'point', 'smirk'], [70, 'proud', 'grin']]),
        gaze: [80, 1, -1.7],
      });
      break;
    }

    case 'two_weeks': {
      const payF = W('two_weeks', 'pays');
      const intF = W('two_weeks', '$15');
      const walkU = ease(cl(lf / 62));
      const bx = -2.2 + 0.95 * walkU, bz = -3.3 - 1.15 * walkU;
      const cashK = ease(cl((lf - payF) / 10));
      const intK = ease(cl((lf - intF) / 10));
      bank = {lobby: true, vault: false, keys: 0, cash: cashK, interest: intK, doorShut: 0, lockTurn: 0};
      P.push({
        who: 'billionaire', p: [bx, 0, bz],
        ...seq(lf, [
          [0, 'walk', 'smirk'],
          [62, 'present', 'happy'],
          [payF + 25, 'idle', 'smirk'],
        ]),
        gaze: [0.45, 1, -6.55],
      });
      P.push({
        who: 'banker', p: [0.45, 0, -6.55], sit: true,
        ...seq(lf, [[0, 'idle', 'neutral'], [payF, 'think', 'surprised']]),
        gaze: [bx, 1, bz],
      });
      P.push({
        who: 'shopper2', p: [1.75, 0, -6.25],
        act: 'idle', expr: 'surprised',
        gaze: [-0.25, 0.85, -5.45],
      });
      break;
    }

    case 'confused': {
      bank = {lobby: true, vault: false, keys: 0, cash: 1, interest: 1, doorShut: 0, lockTurn: 0};
      const sirF = W('confused', '"Sir,');
      P.push({
        who: 'banker', p: [0.45, 0, -6.55], sit: true,
        ...seq(lf, [
          [0, 'shrug', 'surprised'],
          [sirF, 'talk', 'worried'],
          [sirF + 65, 'shrug', 'surprised'],
        ]),
        talk: lf >= sirF,
        gaze: [-1.25, 1, -4.45],
      });
      P.push({
        who: 'billionaire', p: [-1.25, 0, -4.45],
        act: 'idle', expr: 'smirk',
        gaze: [0.45, 1, -6.55],
      });
      P.push({
        who: 'shopper2', p: [1.75, 0, -6.25],
        act: 'think', expr: 'surprised',
        gaze: [-1.25, 1, -4.45],
      });
      break;
    }

    case 'punchline': {
      bank = {lobby: true, vault: false, keys: 0, cash: 1, interest: 1, doorShut: 0, lockTurn: 0};
      const whereF = W('punchline', '"Where');
      const parkF = W('punchline', 'park');
      P.push({
        who: 'billionaire', p: [-1.25, 0, -4.45],
        ...seq(lf, [
          [0, 'idle', 'happy'],
          [whereF - 10, 'wink', 'wink'],
          [whereF + 16, 'present', 'grin'],
          [parkF, 'proud', 'smug'],
        ]),
        talk: lf >= whereF,
        gaze: 'cam',
      });
      P.push({
        who: 'banker', p: [0.45, 0, -6.55], sit: true,
        ...seq(lf, [[0, 'idle', 'surprised'], [whereF + 25, 'slump', 'shock']]),
        gaze: [-1.25, 1, -4.45],
      });
      P.push({
        who: 'shopper2', p: [1.75, 0, -6.25],
        act: 'idle', expr: 'shock',
        gaze: [-1.25, 1, -4.45],
      });
      break;
    }
  }

  autoGaze(P, Mt);
  return {
    people: P,
    carts: [],
    extra: [],
    cars: K,
    meters: Mt,
    things: {},
    clock: 10 + f / 30 / 120,
    nStoryCars: K.length,
    ferrari,
    bank,
  };
}
