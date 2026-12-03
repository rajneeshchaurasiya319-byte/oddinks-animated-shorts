import {townSolids} from '../../engine/kits/downtown/townData';

export type Box = [number, number, number, number, number, number, string];

export const BANK_SOLIDS: Box[] = [
  // Bank Lobby walls + desk (open on +z so camera can shoot in cleanly)
  [-4.3, -4.0, 0, 4.2, -8.8, 3.6, 'bank wall L'],
  [4.0, 4.3, 0, 4.2, -8.8, 3.6, 'bank wall R'],
  [-4.3, 4.3, 0, 4.2, -8.8, -8.3, 'bank back wall'],
  [-1.05, 1.05, 0, 0.78, -6.0, -5.2, 'bank desk'],
  // Underground Bank Vault walls at x=75.5..84.5, z=-9.0..-0.5 (clear of all downtown towers; open on +z)
  [75.4, 75.8, 0, 4.0, -9.2, -0.5, 'vault wall L'],
  [84.2, 84.6, 0, 4.0, -9.2, -0.5, 'vault wall R'],
  [75.4, 84.6, 0, 4.0, -9.2, -8.7, 'vault back wall'],
];

export const SOLIDS: Box[] = [...townSolids(), ...BANK_SOLIDS];
export const LOGIC_SOLIDS: Box[] = [
  ...townSolids().filter((b) => b[2] < 1.0 && !b[6].startsWith('far car')),
  ...BANK_SOLIDS,
];
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
