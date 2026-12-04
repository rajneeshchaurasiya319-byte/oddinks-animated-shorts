export type Box = [number, number, number, number, number, number, string];

export const PARIS_SOLIDS: Box[] = [
  // Zone A: War Room (-40, -6) - open on +z for camera
  [-44.5, -44.0, 0, 4.2, -9.5, 2.0, 'war room wall L'],
  [-36.0, -35.5, 0, 4.2, -9.5, 2.0, 'war room wall R'],
  [-44.5, -35.5, 0, 4.2, -9.5, -9.0, 'war room back wall'],
  [-41.2, -38.8, 0, 0.85, -6.5, -5.1, 'war map table'],

  // Zone B: Fake Wooden Paris (0, 12) - buildings sit behind z=10, engineer stands at z=14.5..16.5
  [-5.2, -2.4, 0, 3.6, 8.2, 10.6, 'fake factory L'],
  [1.8, 4.8, 0, 4.0, 8.0, 10.6, 'fake factory R'],
  [-1.6, 1.4, 0, 6.2, 6.5, 9.2, 'fake eiffel wood'],
  [-2.6, -1.6, 0, 1.4, 14.0, 14.8, 'switch box'],

  // Zone C: Real Paris Night Skyline (40, 10)
  [35.0, 38.2, 0, 5.2, 6.5, 9.5, 'real paris L'],
  [41.5, 45.0, 0, 5.8, 6.5, 9.5, 'real paris R'],

  // Zone D: Porch Bulb & Moths (80, 10)
  [77.0, 83.0, 0, 4.2, 7.0, 9.8, 'porch house'],

  // Zone E: Morning Reveal (120, 10)
  [115.2, 118.2, 0, 2.2, 8.5, 10.5, 'smoking ruins L'],
  [121.8, 124.8, 0, 5.4, 6.5, 9.5, 'intact paris R'],
];

export const SOLIDS: Box[] = PARIS_SOLIDS;
export const LOGIC_SOLIDS: Box[] = PARIS_SOLIDS;
export const GATE_WAIVERS: {key: string; kind: string; why: string}[] = [];
