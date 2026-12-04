import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [
  [0, 'workshop'],
  [5.56, 'indoor'],
  [10.87, 'workshop'],
  [49.02, 'golden'],
];

export const INTERIOR = {
  shots: ['laugh'],
  centre: [-40, -6.0] as [number, number],
  pool: [-40, 0, -5.8] as [number, number, number],
  lamp: [-40, 2.8, -5.8] as [number, number, number],
  lampPt: [-40, 2.55, -5.8] as [number, number, number],
  cool: [-40, 2.2, 2.0] as [number, number, number],
  warm: [-40, 2.9, -5.5] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
