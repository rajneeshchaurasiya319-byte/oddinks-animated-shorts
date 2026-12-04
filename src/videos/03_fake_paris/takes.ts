import {K, type Take, type Kick, type Whip, type Flash, type Props} from '../../engine/camera/takes_api';
import {T} from '../../engine/core/clock';
import {SHOT_REAL as R} from './timeline';

export const PROPS: Props = {
  fake_paris: [[0.0, 2.2, 9.0], [8.5, 4.5, 3.2]],
  war_table: [[-40.0, 0.85, -5.8], [2.2, 0.85, 1.3]],
  switch_box: [[-2.1, 1.0, 14.9], [0.8, 1.2, 0.4]],
  real_paris: [[40.0, 2.5, 8.2], [9.0, 5.0, 3.0]],
  porch_bulb: [[80.0, 2.5, 10.6], [1.6, 1.6, 1.2]],
  smoking_ruins: [[116.7, 1.2, 10.8], [2.8, 2.0, 0.6]],
};

export const TAKES: Take[] = [
  {
    name: 'hook',
    why: 'Fake wooden Paris glowing at night behind the proud engineer',
    keys: [
      K(R.hook, ['magee', 'prop:fake_paris'], 'FS', 18, 6, 44, {push: 1.08}),
      K(T('hook', 'target!'), 'magee', 'MS', 14, 4, 40, {move: 'arc', lead: 0.25, dur: 0.85, push: 1.08}),
    ],
  },
  {
    name: 'laugh',
    why: 'Generals laughing at the miniature dollhouse on the war map table, then pan to calm engineer',
    keys: [
      K(R.laugh, ['rancher', 'banker'], 'MS', -16, 6, 40, {push: 1.08}),
      K(T('laugh', 'dollhouse'), ['magee', 'prop:war_table'], 'MS', 14, 8, 40, {move: 'arc', lead: 0.25, dur: 0.8, push: 1.08}),
    ],
  },
  {
    name: 'bombers',
    why: 'Engineer looks up at real Paris night skyline as bombers hunt overhead',
    keys: [
      K(R.bombers, 'magee', 'MCU', 16, 4, 40, {push: 1.05}),
      K(T('bombers', 'enemy'), ['magee', 'prop:real_paris'], 'FS', 14, 8, 46, {move: 'arc', lead: 0.3, dur: 1.1, push: 1.08}),
    ],
  },
  {
    name: 'build',
    why: 'Building fake streets, factories, and glowing wooden train in the dark',
    keys: [
      K(R.build, ['magee', 'prop:fake_paris'], 'FS', -16, 7, 46, {push: 1.08}),
      K(T('build', 'glowing'), ['magee', 'man'], 'MS', 12, 5, 42, {move: 'arc', lead: 0.25, dur: 0.9, push: 1.08}),
    ],
  },
  {
    name: 'blackout',
    why: 'Tight on engineer flipping the giant switch, then pull back as fake Paris blazes bright',
    keys: [
      K(R.blackout, ['magee', 'prop:switch_box'], 'MCU', 14, 5, 38, {push: 1.06}),
      K(T('blackout', 'switch.'), ['magee', 'prop:fake_paris'], 'FS', 16, 7, 44, {move: 'pullpush', lead: 0.15, dur: 0.65, push: 1.08}),
    ],
  },
  {
    name: 'raid',
    why: 'Bombs drop onto the glowing wooden decoy and blow it to splinters',
    keys: [
      K(R.raid, 'prop:fake_paris', 'FS', 12, 12, 48, {push: 1.06}),
      K(T('raid', 'splinters,'), ['magee', 'prop:fake_paris'], 'FS', -12, 10, 48, {move: 'arc', lead: 0.3, dur: 1.0, push: 1.08}),
    ],
  },
  {
    name: 'moths',
    why: 'Dark house vs bright porch bulb with moths swarming outside',
    keys: [
      K(R.moths, ['magee', 'prop:porch_bulb'], 'MS', 14, 5, 42, {push: 1.08}),
      K(T('moths', 'brighter'), 'prop:porch_bulb', 'MCU', -10, 4, 38, {move: 'arc', lead: 0.2, dur: 0.85, push: 1.1}),
    ],
  },
  {
    name: 'morning',
    why: 'Golden dawn over untouched Paris and smoking wooden ruins; shocked general',
    keys: [
      K(R.morning, ['rancher', 'prop:smoking_ruins'], 'FS', 16, 6, 44, {push: 1.06}),
      K(T('morning', 'shock.'), 'rancher', 'MCU', -12, 4, 38, {move: 'pullpush', lead: 0.2, dur: 0.75, push: 1.06}),
    ],
  },
  {
    name: 'ending',
    why: 'Smiling Dollhouse Man engineer delivers the final line beside the stunned general',
    keys: [
      K(R.ending, 'magee', 'MCU', 10, 3, 38, {push: 1.08}),
      K(T('ending', 'dollhouse.'), ['magee', 'rancher'], 'MS', 12, 4, 42, {move: 'pullpush', lead: 0.15, dur: 0.65, push: 1.05}),
    ],
  },
];

export const KICKS: Kick[] = [
  {t: 29.75, a: 0.025, z: 0.16},
  {t: 34.4, a: 0.045, z: 0.25},
  {t: 35.8, a: 0.045, z: 0.25},
  {t: 37.2, a: 0.050, z: 0.28},
];

export const WHIPS: Whip[] = [];

export const FLASHES: Flash[] = [
  {t: 29.75, a: 0.22},
  {t: 34.4, a: 0.35},
  {t: 35.8, a: 0.35},
  {t: 37.2, a: 0.40},
];
