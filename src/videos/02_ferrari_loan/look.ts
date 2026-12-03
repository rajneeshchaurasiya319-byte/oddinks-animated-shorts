import type {Tod} from '../../engine/look/look';

export const TOD: [number, Tod][] = [[0, 'day'], [22.56, 'golden']];

export const INTERIOR = {
  shots: ['bank_ask', 'laugh', 'vault', 'two_weeks', 'confused', 'punchline'],
  centre: [0, -4.5] as [number, number],
  pool: [0, 0, -5.6] as [number, number, number],
  lamp: [0, 2.5, -5.6] as [number, number, number],
  lampPt: [0, 2.35, -5.6] as [number, number, number],
  cool: [0, 2.2, 1.5] as [number, number, number],
  warm: [0, 2.7, -5.4] as [number, number, number],
};

export const MOOD = (_f: number) => 0;
