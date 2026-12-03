import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_RAMP as ramp, lookToon} from '../../engine/look/look';
import {drawTiles, drawWood, drawMatcap, drawClock, drawPlaque} from '../../engine/look/draw';

export type V3 = [number, number, number];
const INK = '#241726';
const FONT = '"Archivo Black", Impact, sans-serif';
const cv = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = (c: HTMLCanvasElement) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

const drawSignTex = (title: string, sub: string, bg: string, fg: string, border = '#e8c44a') => {
  const c = cv(512, 160), g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 512, 160);
  g.lineWidth = 10; g.strokeStyle = border; g.strokeRect(8, 8, 496, 144);
  g.lineWidth = 4; g.strokeStyle = INK; g.strokeRect(2, 2, 508, 156);
  g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `900 42px ${FONT}`; g.fillText(title, 256, sub ? 60 : 82);
  if (sub) { g.font = `900 24px ${FONT}`; g.fillStyle = border; g.fillText(sub, 256, 118); }
  return tex(c);
};

const drawBillTex = (label: string, bg = '#4f8f54') => {
  const c = cv(256, 128), g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = '#e8f0d8'; g.fillRect(84, 6, 88, 116);
  g.lineWidth = 4; g.strokeRect(84, 6, 88, 116);
  g.fillStyle = INK; g.font = `900 28px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(label, 128, 66);
  return tex(c);
};

const drawBadgeTex = () => {
  const c = cv(128, 128), g = c.getContext('2d')!;
  g.fillStyle = '#f2c23a'; g.beginPath(); g.roundRect(14, 10, 100, 108, 18); g.fill();
  g.lineWidth = 8; g.strokeStyle = INK; g.stroke();
  g.fillStyle = INK; g.font = `900 56px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('F', 64, 66);
  return tex(c);
};

const drawCharterTex = () => {
  const c = cv(256, 320), g = c.getContext('2d')!;
  g.fillStyle = '#f4ead2'; g.fillRect(0, 0, 256, 320);
  g.lineWidth = 10; g.strokeStyle = '#6e4022'; g.strokeRect(6, 6, 244, 308);
  g.lineWidth = 3; g.strokeStyle = '#c89e44'; g.strokeRect(18, 18, 220, 284);
  g.fillStyle = INK; g.textAlign = 'center'; g.font = `900 24px ${FONT}`;
  g.fillText('NEW YORK', 128, 56);
  g.font = `900 18px ${FONT}`; g.fillText('BANKING CHARTER', 128, 86);
  g.fillStyle = '#b2391f'; g.beginPath(); g.arc(128, 236, 28, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#e8c44a'; g.lineWidth = 4; g.stroke();
  g.fillStyle = '#7a7060';
  for (let y = 114; y < 195; y += 16) g.fillRect(42, y, 172, 6);
  return tex(c);
};

const drawLedgerTex = () => {
  const c = cv(256, 192), g = c.getContext('2d')!;
  g.fillStyle = '#f8f0dc'; g.fillRect(0, 0, 256, 192);
  g.lineWidth = 6; g.strokeStyle = '#4a2818'; g.strokeRect(3, 3, 250, 186);
  g.beginPath(); g.moveTo(128, 6); g.lineTo(128, 186); g.lineWidth = 4; g.strokeStyle = '#8a6040'; g.stroke();
  g.fillStyle = '#b2391f'; g.font = `900 18px ${FONT}`; g.textAlign = 'center';
  g.fillText('LOANS', 64, 30); g.fillText('LEDGER', 192, 30);
  g.fillStyle = '#8c8274';
  for (let y = 48; y < 172; y += 18) {
    g.fillRect(18, y, 92, 5);
    g.fillRect(146, y, 92, 5);
  }
  return tex(c);
};

const drawSteelTex = () => {
  const c = cv(256, 256), g = c.getContext('2d')!;
  g.fillStyle = '#464e5a'; g.fillRect(0, 0, 256, 256);
  g.strokeStyle = '#2e343e'; g.lineWidth = 6;
  g.strokeRect(3, 3, 250, 250);
  g.beginPath(); g.moveTo(0, 128); g.lineTo(256, 128); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke();
  g.fillStyle = '#6c7684';
  for (const x of [16, 112, 144, 240]) for (const y of [16, 112, 144, 240]) {
    g.beginPath(); g.arc(x, y, 4, 0, Math.PI * 2); g.fill();
  }
  return tex(c);
};

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
const sph = new THREE.SphereGeometry(1, 16, 12);
const cone = new THREE.CylinderGeometry(0.28, 1, 1, 20, 1, true);
const circ = new THREE.CircleGeometry(1, 24);
const plane = new THREE.PlaneGeometry(1, 1);

// Sleek low-slung Ferrari silhouette (nose +x, tail -x)
const FERRARI_WIN: [number, number][] = [[-0.72, 0.78], [-0.42, 1.12], [0.36, 1.12], [0.76, 0.78]];
const ferrariGeo = (() => {
  const sh = new THREE.Shape();
  const P: [number, number][] = [
    [-2.02, 0.28], [-2.10, 0.56], [-1.96, 0.74], [-1.45, 0.78],
    [-0.92, 0.80], [-0.46, 1.20], [0.38, 1.19], [0.92, 0.76],
    [1.76, 0.64], [2.10, 0.44], [2.12, 0.28],
  ];
  sh.moveTo(...P[0]);
  for (const q of P.slice(1)) sh.lineTo(...q);
  sh.closePath();
  const hole = new THREE.Path();
  hole.moveTo(...FERRARI_WIN[0]);
  for (const q of FERRARI_WIN.slice(1)) hole.lineTo(...q);
  hole.closePath();
  sh.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(sh, {
    depth: 1.56, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.05, bevelSegments: 3, curveSegments: 8,
  });
  g.translate(0, 0, -0.78);
  return g;
})();
const ferrariWinGeo = (() => {
  const sh = new THREE.Shape();
  sh.moveTo(...FERRARI_WIN[0]);
  for (const q of FERRARI_WIN.slice(1)) sh.lineTo(...q);
  sh.closePath();
  return new THREE.ShapeGeometry(sh);
})();

const MAT = (() => {
  if (typeof document === 'undefined') return null as any;
  return {
    ferrariRed: lookToon({color: '#d8241c'}, 1.3),
    ferrariDark: lookToon({color: '#1e1c24'}),
    ferrariSeat: lookToon({color: '#c48a48'}),
    tire: lookToon({color: '#1e1c22'}),
    chrome: lookToon({color: '#d8dde6', emissive: '#282c34'}, 1.5),
    brass: lookToon({color: '#d8a638', emissive: '#302208'}, 1.2),
    glass: new THREE.MeshBasicMaterial({color: '#1f2e40', transparent: true, opacity: 0.58, side: THREE.DoubleSide}),
    lampGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.48, 1.05)}),
    tailGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.6, 0.22, 0.18)}),
    badge: new THREE.MeshBasicMaterial({map: drawBadgeTex(), side: THREE.DoubleSide}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.36, depthWrite: false}),
    keyFob: lookToon({color: '#d8241c'}, 1.0),
    plaster: lookToon({color: '#e8d8bc'}),
    marbleCol: lookToon({color: '#d8ccb4'}),
    wainscot: lookToon({color: '#522e1c'}),
    mahogany: lookToon({color: '#6a341c'}),
    mahoganyDark: lookToon({color: '#3e1e10'}),
    leather: lookToon({color: '#30221e'}),
    greenShade: lookToon({color: '#226444', emissive: '#0a2414'}, 1.0),
    iron: lookToon({color: '#26242c'}),
    concrete: lookToon({color: '#3c424c'}),
    concreteDark: lookToon({color: '#282d36'}),
    steelPlate: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSteelTex()}),
    steel: lookToon({color: '#5e6876'}, 1.0),
    steelDark: lookToon({color: '#2e343e'}),
    yellowLine: lookToon({color: '#e8b43a'}),
    bankCrest: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('FIRST NATIONAL BANK', 'EST. 1924 · NEW YORK', '#263444', '#fbf3e0')}),
    loansSign: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('LOANS', 'COLLATERAL DESK', '#223228', '#f2e3c0')}),
    officerPlate: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawPlaque([['LOAN OFFICER', 28]], {bg: '#26242c', fg: '#f2c23a'})}),
    tellerPlate: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawPlaque([['TELLER', 28]], {bg: '#263444', fg: '#fbf3e0'})}),
    vaultSign: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('UNDERGROUND VAULT', 'MAXIMUM SECURITY', '#242830', '#f2c23a', '#d8342a')}),
    charter: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawCharterTex()}),
    ledger: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawLedgerTex()}),
    clock: new THREE.MeshBasicMaterial({map: drawClock(10.2)}),
    bill5k: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawBillTex('$5,000')}),
    bill15: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawBillTex('$15', '#5aa05e')}),
    driverSuit: lookToon({color: '#585d68'}),
    driverSkin: lookToon({color: '#f2d4b8'}),
  };
})();

/** Detailed sleek red Ferrari sports car */
export const Ferrari: React.FC<{p: V3; ry?: number; spin?: number; driver?: boolean}> = ({p, ry = 0, spin = 0, driver}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={circ} material={MAT.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[2.35, 1.0, 1]} />
    <mesh geometry={ferrariGeo} material={MAT.ferrariRed} castShadow receiveShadow />
    {/* Interior tan racing seats + steering wheel */}
    <mesh geometry={box} material={MAT.ferrariSeat} position={[-0.22, 0.62, -0.32]} scale={[0.35, 0.42, 0.42]} />
    <mesh geometry={box} material={MAT.ferrariSeat} position={[-0.22, 0.62, 0.32]} scale={[0.35, 0.42, 0.42]} />
    <mesh geometry={cyl} material={MAT.ferrariDark} position={[0.38, 0.72, 0.3]} rotation={[0, 0, 0.5]} scale={[0.14, 0.03, 0.14]} />
    {/* Side & cabin glass + dark windshield frame */}
    {[-0.84, 0.84].map((z) => <mesh key={z} geometry={ferrariWinGeo} material={MAT.glass} position={[0, 0, z]} />)}
    <mesh geometry={box} material={MAT.glass} position={[0.64, 0.96, 0]} rotation={[0, 0, -0.52]} scale={[0.72, 0.04, 1.46]} />
    <mesh geometry={box} material={MAT.ferrariDark} position={[0.64, 0.98, 0]} rotation={[0, 0, -0.52]} scale={[0.76, 0.02, 1.54]} />
    <mesh geometry={box} material={MAT.glass} position={[-0.64, 0.96, 0]} rotation={[0, 0, 0.56]} scale={[0.72, 0.04, 1.46]} />
    {/* Hood badge + hood intake + front splitter & chrome grille */}
    <mesh geometry={plane} material={MAT.badge} position={[1.72, 0.67, 0]} rotation={[-Math.PI / 2 + 0.14, 0, -Math.PI / 2]} scale={[0.2, 0.2, 1]} />
    <mesh geometry={box} material={MAT.ferrariDark} position={[1.28, 0.72, 0]} scale={[0.28, 0.04, 0.62]} />
    <mesh geometry={box} material={MAT.ferrariDark} position={[2.13, 0.36, 0]} scale={[0.07, 0.18, 1.12]} />
    {[-0.04, 0.04].map((y) => <mesh key={y} geometry={box} material={MAT.chrome} position={[2.16, 0.36 + y, 0]} scale={[0.03, 0.02, 1.04]} />)}
    <mesh geometry={box} material={MAT.ferrariDark} position={[2.06, 0.25, 0]} scale={[0.26, 0.04, 1.62]} />
    {/* Side air scoops + side mirrors + rear spoiler + diffuser */}
    {[-0.86, 0.86].map((z) => (
      <group key={'side' + z}>
        <mesh geometry={box} material={MAT.ferrariDark} position={[-0.55, 0.56, z]} scale={[0.52, 0.16, 0.04]} />
        <mesh geometry={box} material={MAT.ferrariRed} position={[0.56, 0.84, z * 1.05]} scale={[0.14, 0.08, 0.16]} />
      </group>
    ))}
    <mesh geometry={box} material={MAT.ferrariRed} position={[-1.96, 0.84, 0]} rotation={[0, 0, 0.14]} scale={[0.24, 0.05, 1.56]} castShadow />
    <mesh geometry={box} material={MAT.ferrariDark} position={[-2.08, 0.30, 0]} scale={[0.14, 0.12, 1.38]} />
    {/* Headlights + tail lights + quad exhaust */}
    {[-0.58, 0.58].map((z) => (
      <group key={z}>
        <mesh geometry={sph} material={MAT.lampGlow} position={[2.06, 0.48, z]} scale={[0.08, 0.09, 0.12]} />
        <mesh geometry={cyl} material={MAT.tailGlow} position={[-2.10, 0.54, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, 0.04, 0.09]} />
        <mesh geometry={cyl} material={MAT.chrome} position={[-2.14, 0.28, z * 0.72]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.14, 0.05]} />
      </group>
    ))}
    {/* 5-spoke wheels + red brake calipers */}
    {[-1.28, 1.32].map((x) => [-0.84, 0.84].map((z) => (
      <group key={x + '_' + z} position={[x, 0.34, z]} rotation={[Math.PI / 2, spin, 0]}>
        <mesh geometry={cyl} material={MAT.tire} scale={[0.34, 0.24, 0.34]} castShadow />
        <mesh geometry={cyl} material={MAT.chrome} scale={[0.22, 0.25, 0.22]} />
        <mesh geometry={cyl} material={MAT.ferrariRed} scale={[0.08, 0.26, 0.08]} />
        <mesh geometry={box} material={MAT.tire} scale={[0.04, 0.255, 0.36]} />
        <mesh geometry={box} material={MAT.tire} scale={[0.36, 0.255, 0.04]} />
      </group>
    )))}
    {driver && (
      <group position={[-0.08, 0.36, 0.26]}>
        <mesh geometry={sph} material={MAT.driverSkin} position={[0, 0.56, 0]} scale={[0.14, 0.15, 0.14]} />
        <mesh geometry={box} material={MAT.driverSuit} position={[0, 0.3, 0]} scale={[0.28, 0.34, 0.34]} />
      </group>
    )}
  </group>
);

const BankPendant: React.FC<{p: V3; brass: THREE.Material}> = ({p, brass}) => (
  <group position={p}>
    <mesh geometry={cyl} material={MAT.iron} position={[0, 0.45, 0]} scale={[0.015, 0.9, 0.015]} />
    <mesh geometry={cone} material={brass} position={[0, 0.08, 0]} scale={[0.42, 0.2, 0.42]} />
    <mesh geometry={sph} material={MAT.lampGlow} position={[0, -0.02, 0]} scale={0.08} />
  </group>
);

/** Classic New York bank lobby interior at x=-4.2..4.2, z=-8.5..3.5 (open on +z) */
export const BankLobby: React.FC<{keys: number; cash: number; interest: number}> = ({keys, cash, interest}) => {
  const mats = useMemo(() => {
    const tiles = drawTiles(); tiles.repeat.set(8, 12);
    const wood = drawWood('#6a3820', {planks: 4, seed: 11}); wood.repeat.set(2, 2);
    const mc = new THREE.MeshMatcapMaterial({matcap: drawMatcap('brass')});
    return {floor: lookToon({map: tiles}), deskWood: lookToon({map: wood}), brassMc: mc};
  }, []);
  return (
    <group>
      {/* Practical overhead chandelier pools */}
      <pointLight position={[-1.8, 2.8, -5.6]} intensity={7} distance={8} decay={1.5} color="#ffd699" />
      <pointLight position={[1.8, 2.8, -5.6]} intensity={7} distance={8} decay={1.5} color="#ffd699" />
      {/* Marble Floor */}
      <mesh geometry={plane} material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]} scale={[8.4, 12.2, 1]} receiveShadow />
      {/* Walls + Ceiling (castShadow=false on ceiling so interior lights stay clean) */}
      <mesh geometry={box} material={MAT.plaster} position={[0, 2.1, -8.55]} scale={[8.6, 4.2, 0.4]} receiveShadow />
      <mesh geometry={box} material={MAT.plaster} position={[-4.15, 2.1, -2.5]} scale={[0.3, 4.2, 12.2]} receiveShadow />
      <mesh geometry={box} material={MAT.plaster} position={[4.15, 2.1, -2.5]} scale={[0.3, 4.2, 12.2]} receiveShadow />
      <mesh geometry={plane} material={MAT.plaster} rotation={[Math.PI / 2, 0, 0]} position={[0, 4.12, -2.5]} scale={[8.6, 12.2, 1]} />
      {[-7.2, -5.2, -3.2].map((z) => (
        <mesh key={z} geometry={box} material={MAT.mahoganyDark} position={[0, 3.98, z]} scale={[8.2, 0.24, 0.22]} />
      ))}
      {/* Brass chandeliers */}
      <BankPendant p={[-2.1, 3.18, -5.6]} brass={mats.brassMc} />
      <BankPendant p={[2.1, 3.18, -5.6]} brass={mats.brassMc} />
      {/* Walnut wainscoting + brass molding */}
      <mesh geometry={box} material={MAT.wainscot} position={[0, 0.55, -8.32]} scale={[8.3, 1.1, 0.08]} receiveShadow />
      <mesh geometry={box} material={MAT.wainscot} position={[-3.98, 0.55, -2.5]} scale={[0.08, 1.1, 12.0]} receiveShadow />
      <mesh geometry={box} material={MAT.wainscot} position={[3.98, 0.55, -2.5]} scale={[0.08, 1.1, 12.0]} receiveShadow />
      <mesh geometry={box} material={mats.brassMc} position={[0, 1.11, -8.28]} scale={[8.2, 0.05, 0.06]} />
      {/* Classical marble pilasters */}
      {[-3.6, -1.2, 1.2, 3.6].map((x) => (
        <group key={x} position={[x, 2.1, -8.28]}>
          <mesh geometry={box} material={MAT.marbleCol} scale={[0.34, 4.0, 0.16]} receiveShadow />
          <mesh geometry={box} material={mats.brassMc} position={[0, 1.85, 0.02]} scale={[0.42, 0.14, 0.2]} />
          <mesh geometry={box} material={MAT.mahoganyDark} position={[0, -1.9, 0.02]} scale={[0.42, 0.3, 0.2]} />
        </group>
      ))}
      {/* Back wall bank crest, wall clock, charter & teller cages */}
      <mesh geometry={plane} material={MAT.bankCrest} position={[0, 3.1, -8.32]} scale={[3.4, 1.0, 1]} />
      <mesh geometry={circ} material={MAT.clock} position={[-2.4, 3.05, -8.32]} scale={0.34} />
      <mesh geometry={plane} material={MAT.charter} position={[2.4, 2.95, -8.32]} scale={[0.72, 0.9, 1]} />
      {[-2.4, 2.4].map((cx) => (
        <group key={cx}>
          {[-0.45, -0.15, 0.15, 0.45].map((dx) => (
            <mesh key={dx} geometry={cyl} material={mats.brassMc} position={[cx + dx, 1.65, -8.22]} scale={[0.025, 1.1, 0.025]} />
          ))}
          <mesh geometry={box} material={mats.brassMc} position={[cx, 2.22, -8.22]} scale={[1.15, 0.07, 0.08]} />
          <mesh geometry={plane} material={MAT.tellerPlate} position={[cx, 2.34, -8.17]} scale={[0.52, 0.16, 1]} />
        </group>
      ))}
      {/* Warm brass wall sconces */}
      {[-3.0, 3.0].map((sx) => (
        <group key={sx} position={[sx, 2.25, -8.24]}>
          <mesh geometry={box} material={mats.brassMc} scale={[0.08, 0.24, 0.06]} />
          <mesh geometry={sph} material={MAT.lampGlow} position={[0, 0.14, 0.08]} scale={0.08} />
        </group>
      ))}
      {/* Banker leather chair behind desk */}
      <group position={[0.45, 0, -6.55]}>
        <mesh geometry={box} material={MAT.leather} position={[0, 0.46, 0]} scale={[0.58, 0.09, 0.56]} castShadow />
        <mesh geometry={box} material={MAT.leather} position={[0, 0.88, -0.24]} scale={[0.58, 0.76, 0.1]} castShadow />
        <mesh geometry={cyl} material={MAT.steelDark} position={[0, 0.23, 0]} scale={[0.06, 0.44, 0.06]} />
      </group>
      {/* Detailed Mahogany Loan Desk */}
      <group position={[0, 0, -5.6]}>
        <mesh geometry={box} material={mats.deskWood} position={[0, 0.74, 0]} scale={[2.12, 0.08, 0.82]} castShadow receiveShadow />
        <mesh geometry={box} material={MAT.mahogany} position={[0, 0.36, 0]} scale={[1.96, 0.7, 0.68]} castShadow receiveShadow />
        {/* Recessed front panels & brass foot rail */}
        {[-0.62, 0, 0.62].map((px) => (
          <mesh key={px} geometry={box} material={MAT.mahoganyDark} position={[px, 0.36, 0.345]} scale={[0.5, 0.5, 0.025]} />
        ))}
        <mesh geometry={cyl} material={mats.brassMc} position={[0, 0.1, 0.42]} rotation={[0, 0, Math.PI / 2]} scale={[0.022, 1.9, 0.022]} />
        <mesh geometry={plane} material={MAT.loansSign} position={[0, 0.42, 0.365]} scale={[0.88, 0.26, 1]} />
        {/* Open Ledger + Brass Nameplate + Inkwell on right side (below eye level, never blocks banker!) */}
        <mesh geometry={box} material={MAT.ledger} position={[0.48, 0.79, 0.02]} rotation={[0, -0.1, 0]} scale={[0.38, 0.02, 0.28]} />
        <mesh geometry={box} material={MAT.mahoganyDark} position={[0.56, 0.82, 0.26]} scale={[0.34, 0.08, 0.08]} />
        <mesh geometry={plane} material={MAT.officerPlate} position={[0.56, 0.82, 0.305]} scale={[0.32, 0.07, 1]} />
        <mesh geometry={cyl} material={mats.brassMc} position={[0.82, 0.81, -0.06]} scale={[0.04, 0.05, 0.04]} />
        {/* Green banker's lamp safely on FAR LEFT corner (x = -0.88) — never blocks banker's face! */}
        <group position={[-0.88, 0.78, -0.22]}>
          <mesh geometry={cyl} material={mats.brassMc} position={[0, 0.02, 0]} scale={[0.09, 0.04, 0.09]} />
          <mesh geometry={cyl} material={mats.brassMc} position={[0, 0.18, 0]} scale={[0.018, 0.3, 0.018]} />
          <mesh geometry={cyl} material={MAT.greenShade} position={[0, 0.34, 0.04]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, 0.26, 0.09]} />
          <mesh geometry={sph} material={MAT.lampGlow} position={[0, 0.3, 0.04]} scale={0.05} />
        </group>
        {/* Ferrari keys + red fob slammed onto center-left desk */}
        {keys > 0.02 && (
          <group position={[-0.22, 0.81 + (1 - keys) * 0.42, 0.16]} scale={1.15 + 0.2 * keys} rotation={[0, 0.35, 0]}>
            <mesh geometry={box} material={MAT.keyFob} position={[-0.09, 0, 0]} scale={[0.16, 0.03, 0.11]} castShadow />
            <mesh geometry={cyl} material={mats.brassMc} position={[0.02, 0, 0]} scale={[0.04, 0.018, 0.04]} />
            <mesh geometry={box} material={MAT.chrome} position={[0.1, 0, 0]} scale={[0.15, 0.016, 0.036]} castShadow />
          </group>
        )}
        {/* $5,000 cash stack */}
        {cash > 0.02 && (
          <group position={[-0.28, 0.78, 0.14]} scale={[1.1, Math.max(0.05, cash * 1.15), 1.1]}>
            <mesh geometry={box} material={MAT.bill5k} position={[0, 0.05, 0]} scale={[0.34, 0.1, 0.18]} castShadow />
            <mesh geometry={plane} material={MAT.bill5k} position={[0, 0.102, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.34, 0.18, 1]} />
          </group>
        )}
        {/* $15 interest + gold coins */}
        {interest > 0.02 && (
          <group position={[0.18, 0.78, 0.18]} scale={interest * 1.15}>
            <mesh geometry={box} material={MAT.bill15} position={[0, 0.015, 0]} rotation={[0, -0.15, 0]} scale={[0.3, 0.025, 0.15]} castShadow />
            <mesh geometry={plane} material={MAT.bill15} position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, -0.15]} scale={[0.3, 0.15, 1]} />
            <mesh geometry={cyl} material={MAT.brass} position={[0.19, 0.025, 0.04]} scale={[0.045, 0.045, 0.045]} />
          </group>
        )}
      </group>
    </group>
  );
};

/** Enclosed underground steel vault centered at x=80, z=-4.5 (open on +z) */
export const BankVault: React.FC<{doorShut: number; lockTurn: number}> = ({doorShut, lockTurn}) => {
  const mats = useMemo(() => ({brassMc: new THREE.MeshMatcapMaterial({matcap: drawMatcap('brass')})}), []);
  const doorAngle = -1.42 * (1 - doorShut);
  const wheelRot = lockTurn * Math.PI * 2.2;
  const boltOut = lockTurn * 0.14;
  return (
    <group position={[80, 0, 15.5]}>
      {/* Dramatic overhead industrial vault lighting */}
      <pointLight position={[0, 3.25, -19.8]} intensity={16} distance={15} decay={1.2} color="#ffdfa8" />
      <pointLight position={[0, 2.6, -16.8]} intensity={9} distance={10} decay={1.3} color="#a4bfff" />
      {/* Concrete floor + safety stripes */}
      <mesh geometry={plane} material={MAT.concreteDark} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20.2]} scale={[9.0, 9.0, 1]} receiveShadow />
      {[-1.35, 1.35].map((x) => <mesh key={x} geometry={plane} material={MAT.yellowLine} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, -20.2]} scale={[0.12, 7.6, 1]} />)}
      {/* Enclosed concrete/steel walls + solid ceiling (NO sky leak!) */}
      <mesh geometry={box} material={MAT.steelPlate} position={[0, 2.0, -24.55]} scale={[9.2, 4.0, 0.4]} receiveShadow />
      <mesh geometry={box} material={MAT.steelPlate} position={[-4.4, 2.0, -20.2]} scale={[0.4, 4.0, 9.0]} receiveShadow />
      <mesh geometry={box} material={MAT.steelPlate} position={[4.4, 2.0, -20.2]} scale={[0.4, 4.0, 9.0]} receiveShadow />
      <mesh geometry={box} material={MAT.concreteDark} position={[0, 3.92, -20.2]} scale={[9.2, 0.2, 9.2]} />
      {[-23.2, -21.2, -19.2].map((z) => (
        <group key={z}>
          <mesh geometry={box} material={MAT.steelDark} position={[-4.16, 2.0, z]} scale={[0.16, 4.0, 0.22]} />
          <mesh geometry={box} material={MAT.steelDark} position={[4.16, 2.0, z]} scale={[0.16, 4.0, 0.22]} />
          <mesh geometry={box} material={MAT.steelDark} position={[0, 3.78, z]} scale={[8.4, 0.22, 0.22]} />
        </group>
      ))}
      {/* Overhead industrial cage lamp */}
      <group position={[0, 3.55, -19.8]}>
        <mesh geometry={cyl} material={MAT.iron} position={[0, 0.2, 0]} scale={[0.02, 0.4, 0.02]} />
        <mesh geometry={cone} material={MAT.steelDark} position={[0, 0.04, 0]} scale={[0.48, 0.22, 0.48]} />
        <mesh geometry={sph} material={MAT.lampGlow} position={[0, -0.05, 0]} scale={0.11} />
      </group>
      {/* Brass safe-deposit box lockers along vault walls */}
      {[-4.15, 4.15].map((wx) => (
        <group key={wx} position={[wx, 1.6, -22.2]}>
          {[-0.6, -0.2, 0.2, 0.6].map((dy) => (
            <mesh key={dy} geometry={box} material={mats.brassMc} position={[0, dy, 0]} scale={[0.08, 0.28, 1.4]} />
          ))}
        </group>
      ))}
      {/* Vault door frame + bolts + sign */}
      <mesh geometry={box} material={MAT.steelDark} position={[-2.95, 1.85, -17.2]} scale={[2.6, 3.7, 0.45]} castShadow />
      <mesh geometry={box} material={MAT.steelDark} position={[2.95, 1.85, -17.2]} scale={[2.6, 3.7, 0.45]} castShadow />
      <mesh geometry={box} material={MAT.steelDark} position={[0, 3.35, -17.2]} scale={[3.4, 0.7, 0.45]} castShadow />
      <mesh geometry={plane} material={MAT.vaultSign} position={[0, 3.35, -16.96]} scale={[2.8, 0.56, 1]} />
      {/* Hinged circular steel vault door */}
      <group position={[-1.62, 1.5, -17.15]} rotation={[0, doorAngle, 0]}>
        <group position={[1.62, 0, 0]}>
          <mesh geometry={cyl} material={MAT.steel} rotation={[Math.PI / 2, 0, 0]} scale={[1.42, 0.26, 1.42]} castShadow />
          <mesh geometry={cyl} material={MAT.steelDark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} scale={[1.18, 0.28, 1.18]} />
          {/* 8 Locking bolts */}
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
            const a = (i / 8) * Math.PI * 2;
            const r = 1.24 + boltOut;
            return (
              <mesh key={i} geometry={cyl} material={mats.brassMc} position={[Math.cos(a) * r, Math.sin(a) * r, 0]} rotation={[0, 0, a + Math.PI / 2]} scale={[0.06, 0.28, 0.06]} />
            );
          })}
          {/* Brass spoked locking wheel */}
          <group position={[0.15, 0, 0.24]} rotation={[0, 0, wheelRot]}>
            <mesh geometry={cyl} material={mats.brassMc} rotation={[Math.PI / 2, 0, 0]} scale={[0.48, 0.06, 0.48]} />
            <mesh geometry={cyl} material={MAT.steelDark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.01]} scale={[0.36, 0.07, 0.36]} />
            {[0, 1, 2].map((i) => (
              <mesh key={i} geometry={box} material={mats.brassMc} rotation={[0, 0, (i * Math.PI) / 3]} scale={[0.92, 0.06, 0.06]} />
            ))}
            <mesh geometry={cyl} material={mats.brassMc} rotation={[Math.PI / 2, 0, 0]} scale={[0.11, 0.12, 0.11]} />
          </group>
        </group>
      </group>
    </group>
  );
};
