import {TOTAL, shotAt, W, ease, cl} from '../../engine/core/clock';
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
  paris: {
    scene: 'fake_lit' | 'war_room' | 'real_night' | 'build' | 'blackout' | 'raid' | 'moths' | 'morning';
    fakeGlow: number;
    realGlow: number;
    switchVal: number;
    trainX: number;
    bomberT: number;
    bombs: number[]; // progress 0..1 for 3 bombs, <0 before drop, >1 after impact
    blast: number[]; // blast intensity 0..1
    mothT: number;
    smokeT: number;
    lf: number;
  };
};

export function stage(f: number): Stage {
  const s = shotAt(f), lf = s.lf, P: PersonP[] = [];
  const rt = f / 30;
  let paris: Stage['paris'] = {
    scene: 'fake_lit',
    fakeGlow: 1,
    realGlow: 1,
    switchVal: 1,
    trainX: -6,
    bomberT: 0,
    bombs: [-1, -1, -1],
    blast: [0, 0, 0],
    mothT: rt,
    smokeT: rt,
    lf,
  };

  switch (s.name) {
    case 'hook': {
      // Fake wooden Paris lit up like a target; engineer proudly gestures
      paris.scene = 'fake_lit';
      paris.fakeGlow = 0.6 + 0.4 * ease(cl(lf / 40));
      paris.trainX = -5.5 + 11.0 * ((lf % 160) / 160);
      P.push({
        who: 'magee',
        p: [0.4, 0, 14.8],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [75, 'proud', 'proud'],
        ]),
        gaze: 'cam',
      });
      break;
    }

    case 'laugh': {
      // War room: two generals laugh at the miniature wooden Paris on the table; engineer stays calm
      paris.scene = 'war_room';
      const qF = W('laugh', 'dollhouse');
      P.push({
        who: 'rancher',
        p: [-38.8, 0, -4.6],
        ...seq(lf, [
          [0, 'bounce', 'grin'],
          [qF - 12, 'point', 'smug'],
        ]),
        talk: lf >= qF - 15,
        gaze: [-41.3, 1.1, -4.6],
      });
      P.push({
        who: 'banker',
        p: [-39.6, 0, -7.2],
        ...seq(lf, [
          [0, 'cheer', 'grin'],
          [qF, 'talk', 'smirk'],
        ]),
        gaze: [-41.3, 1.1, -4.6],
      });
      P.push({
        who: 'magee',
        p: [-41.5, 0, -4.6],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [qF, 'cross', 'smirk'],
        ]),
        gaze: [-38.8, 1.1, -4.6],
      });
      break;
    }

    case 'bombers': {
      // Real Paris night skyline with searchlights & enemy bombers hunting overhead
      paris.scene = 'real_night';
      paris.realGlow = 1.0;
      paris.bomberT = lf / 220;
      P.push({
        who: 'magee',
        p: [39.6, 0, 14.5],
        ...seq(lf, [
          [0, 'lookSide', 'worried'],
          [90, 'think', 'worried'],
          [150, 'eureka', 'smirk'],
        ]),
        gaze: [40.0, 6.0, 8.0],
      });
      break;
    }

    case 'build': {
      // Engineer builds fake streets, fake factories, and fake glowing trains
      paris.scene = 'build';
      paris.fakeGlow = 0.35 + 0.65 * ease(cl((lf - 60) / 100));
      paris.trainX = -7.0 + 14.0 * ease(cl((lf - 45) / 160));
      P.push({
        who: 'magee',
        p: [-1.2, 0, 15.0],
        ...seq(lf, [
          [0, 'point', 'proud'],
          [90, 'present', 'smirk'],
          [170, 'proud', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'man',
        p: [2.8, 0, 14.4],
        act: 'push',
        expr: 'neutral',
        gaze: [1.5, 1.0, 11.0],
      });
      break;
    }

    case 'blackout': {
      // Real city goes pitch black, engineer flips the giant switch -> fake Paris blazes bright
      paris.scene = 'blackout';
      const darkF = W('blackout', 'black');
      const flipF = W('blackout', 'switch');
      paris.realGlow = 1.0 - ease(cl((lf - darkF + 10) / 16));
      paris.switchVal = ease(cl((lf - flipF + 12) / 14));
      paris.fakeGlow = 0.08 + 1.15 * paris.switchVal;
      paris.trainX = -2.0 + 4.0 * paris.switchVal;
      P.push({
        who: 'magee',
        p: [-1.15, 0, 14.6],
        ...seq(lf, [
          [0, 'idle', 'neutral'],
          [flipF - 18, 'pull', 'smirk'],
          [flipF + 6, 'eureka', 'grin'],
        ]),
        gaze: [-2.1, 1.1, 14.4],
      });
      break;
    }

    case 'raid': {
      // Enemy bombers spot glowing decoy, drop bombs, blow wood to splinters
      paris.scene = 'raid';
      paris.fakeGlow = 1.15;
      paris.realGlow = 0.0;
      paris.bomberT = lf / 260;
      const bTimes = [34.4 - 31.42, 35.8 - 31.42, 37.2 - 31.42];
      paris.bombs = bTimes.map((bt) => {
        const dt = lf / 30 - bt;
        if (dt < -0.65) return -1;
        if (dt < 0) return (dt + 0.65) / 0.65;
        return 1.1;
      });
      paris.blast = bTimes.map((bt) => {
        const dt = lf / 30 - bt;
        if (dt < 0 || dt > 1.8) return 0;
        return Math.exp(-dt * 2.2);
      });
      // Engineer safely watching from foreground edge
      P.push({
        who: 'magee',
        p: [-4.2, 0, 14.6],
        act: 'lookSide',
        expr: 'smirk',
        gaze: [0, 1.5, 9.5],
      });
      break;
    }

    case 'moths': {
      // Dark house inside, glowing porch bulb outside with swarming moths
      paris.scene = 'moths';
      paris.mothT = rt;
      P.push({
        who: 'magee',
        p: [78.4, 0, 13.8],
        ...seq(lf, [
          [0, 'present', 'smirk'],
          [120, 'point', 'proud'],
        ]),
        gaze: 'cam',
      });
      break;
    }

    case 'morning': {
      // Next morning: intact Paris vs smoking wooden ruins; shocked general
      paris.scene = 'morning';
      paris.smokeT = rt;
      P.push({
        who: 'rancher',
        p: [119.8, 0, 14.5],
        ...seq(lf, [
          [0, 'lookSide', 'surprised'],
          [60, 'shrug', 'shock'],
        ]),
        gaze: [116.7, 1.0, 9.5],
      });
      break;
    }

    case 'ending': {
      // Engineer smiles: "Not bad for a dollhouse."
      paris.scene = 'morning';
      paris.smokeT = rt;
      P.push({
        who: 'magee',
        p: [118.6, 0, 14.6],
        ...seq(lf, [
          [0, 'proud', 'smirk'],
          [35, 'wink', 'proud'],
        ]),
        gaze: 'cam',
      });
      P.push({
        who: 'rancher',
        p: [120.4, 0, 14.5],
        act: 'slump',
        expr: 'shock',
        gaze: [118.6, 1.2, 14.6],
      });
      break;
    }
  }

  return {
    people: P,
    carts: [],
    extra: [],
    cars: [],
    meters: [],
    things: {baskets: [], bags: [], coins: []},
    clock: 0,
    nStoryCars: 0,
    paris,
  };
}
