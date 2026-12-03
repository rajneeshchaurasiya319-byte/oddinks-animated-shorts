import React, {useMemo} from 'react';
import * as THREE from 'three';
import {LOOK_RAMP as ramp, lookToon} from '../../engine/look/look';
import {drawTiles, drawWood, drawMatcap} from '../../engine/look/draw';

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
  g.font = `900 44px ${FONT}`; g.fillText(title, 256, sub ? 62 : 82);
  if (sub) { g.font = `900 26px ${FONT}`; g.fillStyle = border; g.fillText(sub, 256, 118); }
  return tex(c);
};

const drawBillTex = (label: string, bg = '#4f8f54') => {
  const c = cv(256, 128), g = c.getContext('2d')!;
  g.fillStyle = bg; g.fillRect(0, 0, 256, 128);
  g.lineWidth = 8; g.strokeStyle = INK; g.strokeRect(4, 4, 248, 120);
  g.fillStyle = '#e8f0d8'; g.fillRect(92, 6, 72, 116);
  g.lineWidth = 4; g.strokeRect(92, 6, 72, 116);
  g.fillStyle = INK; g.font = `900 26px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle';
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

const box = new THREE.BoxGeometry(1, 1, 1);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24);
const sph = new THREE.SphereGeometry(1, 16, 12);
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
    ferrariRed: lookToon({color: '#d8261e'}, 1.2),
    ferrariStripe: lookToon({color: '#f2c23a'}, 1),
    tire: lookToon({color: '#221f26'}),
    chrome: lookToon({color: '#d8dde6', emissive: '#282c34'}, 1.4),
    brass: lookToon({color: '#d8a638', emissive: '#302208'}, 1.2),
    glass: new THREE.MeshBasicMaterial({color: '#253548', transparent: true, opacity: 0.75, side: THREE.DoubleSide}),
    lampGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.7, 1.5, 1.1)}),
    tailGlow: new THREE.MeshBasicMaterial({color: new THREE.Color(1.5, 0.25, 0.2)}),
    badge: new THREE.MeshBasicMaterial({map: drawBadgeTex(), side: THREE.DoubleSide}),
    blob: new THREE.MeshBasicMaterial({color: '#000', transparent: true, opacity: 0.34, depthWrite: false}),
    keyFob: lookToon({color: '#d8261e'}),
    plaster: lookToon({color: '#efe2c8'}),
    wainscot: lookToon({color: '#5a3420'}),
    mahogany: lookToon({color: '#6e381e'}),
    leather: lookToon({color: '#342622'}),
    greenShade: lookToon({color: '#266848', emissive: '#0a2414'}),
    concrete: lookToon({color: '#4e5560'}),
    concreteDark: lookToon({color: '#323842'}),
    steel: lookToon({color: '#6b7582'}),
    steelDark: lookToon({color: '#3e4652'}),
    yellowLine: lookToon({color: '#e8b43a'}),
    bankCrest: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('FIRST NATIONAL BANK', 'EST. 1924 · NEW YORK', '#2b3a4a', '#fbf3e0')}),
    loansSign: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('LOANS', 'COLLATERAL DESK', '#26342a', '#f2e3c0')}),
    vaultSign: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawSignTex('UNDERGROUND VAULT', 'MAXIMUM SECURITY', '#2a2e36', '#f2c23a', '#d8342a')}),
    bill5k: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawBillTex('$5,000')}),
    bill15: new THREE.MeshToonMaterial({gradientMap: ramp, map: drawBillTex('$15', '#5aa05e')}),
    driverSuit: lookToon({color: '#585d68'}),
    driverSkin: lookToon({color: '#f2d4b8'}),
  };
})();

/** Sleek red Ferrari sports car */
export const Ferrari: React.FC<{p: V3; ry?: number; spin?: number; driver?: boolean}> = ({p, ry = 0, spin = 0, driver}) => (
  <group position={p} rotation={[0, ry, 0]}>
    <mesh geometry={circ} material={MAT.blob} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} scale={[2.35, 1.0, 1]} />
    <mesh geometry={ferrariGeo} material={MAT.ferrariRed} castShadow receiveShadow />
    {/* Windshield & side glass */}
    {[-0.84, 0.84].map((z) => <mesh key={z} geometry={ferrariWinGeo} material={MAT.glass} position={[0, 0, z]} />)}
    <mesh geometry={box} material={MAT.glass} position={[0.64, 0.96, 0]} rotation={[0, 0, -0.52]} scale={[0.72, 0.04, 1.46]} />
    <mesh geometry={box} material={MAT.glass} position={[-0.64, 0.96, 0]} rotation={[0, 0, 0.56]} scale={[0.72, 0.04, 1.46]} />
    {/* Hood badge + racing crest + grille */}
    <mesh geometry={plane} material={MAT.badge} position={[1.72, 0.67, 0]} rotation={[-Math.PI / 2 + 0.14, 0, -Math.PI / 2]} scale={[0.18, 0.18, 1]} />
    <mesh geometry={box} material={MAT.chrome} position={[2.13, 0.36, 0]} scale={[0.06, 0.16, 0.96]} />
    {/* Headlights + tail lights + quad exhaust */}
    {[-0.58, 0.58].map((z) => (
      <group key={z}>
        <mesh geometry={sph} material={MAT.lampGlow} position={[2.06, 0.48, z]} scale={[0.08, 0.09, 0.12]} />
        <mesh geometry={cyl} material={MAT.tailGlow} position={[-2.10, 0.54, z]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, 0.04, 0.09]} />
        <mesh geometry={cyl} material={MAT.chrome} position={[-2.12, 0.28, z * 0.72]} rotation={[0, 0, Math.PI / 2]} scale={[0.05, 0.12, 0.05]} />
      </group>
    ))}
    {/* Wheels */}
    {[-1.28, 1.32].map((x) => [-0.84, 0.84].map((z) => (
      <group key={x + '_' + z} position={[x, 0.34, z]} rotation={[Math.PI / 2, spin, 0]}>
        <mesh geometry={cyl} material={MAT.tire} scale={[0.34, 0.24, 0.34]} castShadow />
        <mesh geometry={cyl} material={MAT.chrome} scale={[0.22, 0.25, 0.22]} />
        <mesh geometry={cyl} material={MAT.ferrariRed} scale={[0.07, 0.26, 0.07]} />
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

/** Classic New York bank lobby interior at x=-4.2..4.2, z=-8.5..3.5 (open on +z) */
export const BankLobby: React.FC<{keys: number; cash: number; interest: number}> = ({keys, cash, interest}) => {
  const mats = useMemo(() => {
    const tiles = drawTiles(); tiles.repeat.set(8, 12);
    const wood = drawWood('#6a3a20', {planks: 4, seed: 11}); wood.repeat.set(2, 2);
    const mc = new THREE.MeshMatcapMaterial({matcap: drawMatcap('brass')});
    return {floor: lookToon({map: tiles}), deskWood: lookToon({map: wood}), brassMc: mc};
  }, []);
  return (
    <group>
      {/* Floor */}
      <mesh geometry={plane} material={mats.floor} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.5]} scale={[8.4, 12.2, 1]} receiveShadow />
      {/* Walls */}
      <mesh geometry={box} material={MAT.plaster} position={[0, 2.1, -8.55]} scale={[8.6, 4.2, 0.4]} receiveShadow />
      <mesh geometry={box} material={MAT.plaster} position={[-4.15, 2.1, -2.5]} scale={[0.3, 4.2, 12.2]} receiveShadow />
      <mesh geometry={box} material={MAT.plaster} position={[4.15, 2.1, -2.5]} scale={[0.3, 4.2, 12.2]} receiveShadow />
      {/* Walnut wainscoting */}
      <mesh geometry={box} material={MAT.wainscot} position={[0, 0.55, -8.32]} scale={[8.3, 1.1, 0.08]} receiveShadow />
      <mesh geometry={box} material={MAT.wainscot} position={[-3.98, 0.55, -2.5]} scale={[0.08, 1.1, 12.0]} receiveShadow />
      <mesh geometry={box} material={MAT.wainscot} position={[3.98, 0.55, -2.5]} scale={[0.08, 1.1, 12.0]} receiveShadow />
      {/* Back wall bank crest + teller bars */}
      <mesh geometry={plane} material={MAT.bankCrest} position={[0, 2.85, -8.32]} scale={[3.8, 1.15, 1]} />
      {[-2.4, -2.0, -1.6, 1.6, 2.0, 2.4].map((x) => (
        <mesh key={x} geometry={cyl} material={mats.brassMc} position={[x, 1.55, -8.25]} scale={[0.025, 1.3, 0.025]} />
      ))}
      <mesh geometry={box} material={mats.brassMc} position={[-2.0, 2.2, -8.25]} scale={[1.1, 0.06, 0.06]} />
      <mesh geometry={box} material={mats.brassMc} position={[2.0, 2.2, -8.25]} scale={[1.1, 0.06, 0.06]} />
      {/* Banker leather chair behind desk */}
      <group position={[0.5, 0, -6.5]}>
        <mesh geometry={box} material={MAT.leather} position={[0, 0.46, 0]} scale={[0.56, 0.09, 0.54]} castShadow />
        <mesh geometry={box} material={MAT.leather} position={[0, 0.86, -0.24]} scale={[0.56, 0.72, 0.1]} castShadow />
        <mesh geometry={cyl} material={MAT.steelDark} position={[0, 0.23, 0]} scale={[0.06, 0.44, 0.06]} />
      </group>
      {/* Mahogany Loan Desk */}
      <group position={[0, 0, -5.6]}>
        <mesh geometry={box} material={mats.deskWood} position={[0, 0.74, 0]} scale={[2.1, 0.08, 0.8]} castShadow receiveShadow />
        <mesh geometry={box} material={MAT.mahogany} position={[0, 0.36, 0]} scale={[1.95, 0.7, 0.68]} castShadow receiveShadow />
        <mesh geometry={plane} material={MAT.loansSign} position={[0, 0.46, 0.35]} scale={[0.92, 0.28, 1]} />
        {/* Green banker's lamp */}
        <group position={[0.72, 0.78, -0.1]}>
          <mesh geometry={cyl} material={mats.brassMc} position={[0, 0.02, 0]} scale={[0.09, 0.04, 0.09]} />
          <mesh geometry={cyl} material={mats.brassMc} position={[0, 0.18, 0]} scale={[0.018, 0.3, 0.018]} />
          <mesh geometry={cyl} material={MAT.greenShade} position={[0, 0.34, 0.04]} rotation={[0, 0, Math.PI / 2]} scale={[0.09, 0.26, 0.09]} />
          <mesh geometry={sph} material={MAT.lampGlow} position={[0, 0.3, 0.04]} scale={0.05} />
        </group>
        {/* Ferrari keys + red fob slammed onto the desk */}
        {keys > 0.02 && (
          <group position={[-0.25, 0.80 + (1 - keys) * 0.35, 0.16]} scale={0.8 + 0.2 * keys} rotation={[0, 0.4, 0]}>
            <mesh geometry={box} material={MAT.keyFob} position={[-0.08, 0, 0]} scale={[0.14, 0.025, 0.09]} castShadow />
            <mesh geometry={cyl} material={mats.brassMc} position={[0.02, 0, 0]} rotation={[0, 0, 0]} scale={[0.035, 0.015, 0.035]} />
            <mesh geometry={box} material={MAT.chrome} position={[0.09, 0, 0]} scale={[0.13, 0.014, 0.032]} castShadow />
          </group>
        )}
        {/* $5,000 cash stack */}
        {cash > 0.02 && (
          <group position={[-0.28, 0.78, 0.14]} scale={[1, Math.max(0.05, cash), 1]}>
            <mesh geometry={box} material={MAT.bill5k} position={[0, 0.045, 0]} scale={[0.32, 0.09, 0.16]} castShadow />
            <mesh geometry={plane} material={MAT.bill5k} position={[0, 0.092, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[0.32, 0.16, 1]} />
          </group>
        )}
        {/* $15 interest */}
        {interest > 0.02 && (
          <group position={[0.22, 0.78, 0.16]} scale={interest}>
            <mesh geometry={box} material={MAT.bill15} position={[0, 0.012, 0]} rotation={[0, -0.15, 0]} scale={[0.28, 0.02, 0.14]} castShadow />
            <mesh geometry={plane} material={MAT.bill15} position={[0, 0.024, 0]} rotation={[-Math.PI / 2, 0, -0.15]} scale={[0.28, 0.14, 1]} />
            <mesh geometry={cyl} material={MAT.brass} position={[0.18, 0.02, 0.04]} scale={[0.04, 0.04, 0.04]} />
          </group>
        )}
      </group>
    </group>
  );
};

/** Underground steel vault centered at x=80, z=-4.5 (open on +z) */
export const BankVault: React.FC<{doorShut: number; lockTurn: number}> = ({doorShut, lockTurn}) => {
  const mats = useMemo(() => ({brassMc: new THREE.MeshMatcapMaterial({matcap: drawMatcap('brass')})}), []);
  const doorAngle = -1.42 * (1 - doorShut);
  const wheelRot = lockTurn * Math.PI * 2.2;
  const boltOut = lockTurn * 0.14;
  return (
    <group position={[80, 0, 15.5]}>
      {/* Dramatic overhead vault lights */}
      <pointLight position={[0, 3.2, -19.8]} intensity={14} distance={14} decay={1.3} color="#ffdfb0" />
      <pointLight position={[0, 2.5, -17.0]} intensity={8} distance={10} decay={1.4} color="#a4bfff" />
      {/* Concrete floor + safety stripes */}
      <mesh geometry={plane} material={MAT.concreteDark} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -20.2]} scale={[9.0, 9.0, 1]} receiveShadow />
      {[-1.35, 1.35].map((x) => <mesh key={x} geometry={plane} material={MAT.yellowLine} rotation={[-Math.PI / 2, 0, 0]} position={[x, 0.008, -20.2]} scale={[0.12, 7.6, 1]} />)}
      {/* Walls + steel ribs */}
      <mesh geometry={box} material={MAT.concrete} position={[0, 2.0, -24.55]} scale={[9.2, 4.0, 0.4]} receiveShadow />
      <mesh geometry={box} material={MAT.concrete} position={[-4.4, 2.0, -20.2]} scale={[0.4, 4.0, 9.0]} receiveShadow />
      <mesh geometry={box} material={MAT.concrete} position={[4.4, 2.0, -20.2]} scale={[0.4, 4.0, 9.0]} receiveShadow />
      {[-23.2, -21.2, -19.2].map((z) => (
        <group key={z}>
          <mesh geometry={box} material={MAT.steelDark} position={[-4.16, 2.0, z]} scale={[0.14, 4.0, 0.2]} />
          <mesh geometry={box} material={MAT.steelDark} position={[4.16, 2.0, z]} scale={[0.14, 4.0, 0.2]} />
        </group>
      ))}
      {/* Vault door frame + sign */}
      <mesh geometry={box} material={MAT.steelDark} position={[-2.95, 1.85, -17.2]} scale={[2.6, 3.7, 0.45]} castShadow />
      <mesh geometry={box} material={MAT.steelDark} position={[2.95, 1.85, -17.2]} scale={[2.6, 3.7, 0.45]} castShadow />
      <mesh geometry={box} material={MAT.steelDark} position={[0, 3.35, -17.2]} scale={[3.4, 0.7, 0.45]} castShadow />
      <mesh geometry={plane} material={MAT.vaultSign} position={[0, 3.35, -16.96]} scale={[2.8, 0.56, 1]} />
      {/* Hinged circular steel vault door */}
      <group position={[-1.62, 1.5, -17.15]} rotation={[0, doorAngle, 0]}>
        <group position={[1.62, 0, 0]}>
          <mesh geometry={cyl} material={MAT.steel} rotation={[Math.PI / 2, 0, 0]} scale={[1.42, 0.26, 1.42]} castShadow />
          <mesh geometry={cyl} material={MAT.steelDark} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.04]} scale={[1.18, 0.28, 1.18]} />
          {/* Locking bolts */}
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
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
