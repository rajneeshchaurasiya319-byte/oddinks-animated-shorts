import React from 'react';
import type {Stage} from './stage';

type P = Stage['paris'];

const GlowMat: React.FC<{col: string; glow: number}> = ({col, glow}) => (
  <meshStandardMaterial
    color={glow > 0.05 ? col : '#181c28'}
    emissive={col}
    emissiveIntensity={Math.max(0, glow * 1.4)}
    roughness={0.5}
  />
);

const Bomber: React.FC<{x: number; y: number; z: number; ry?: number}> = ({x, y, z, ry = 0}) => (
  <group position={[x, y, z]} rotation={[0, ry, 0]}>
    {/* Fuselage */}
    <mesh castShadow>
      <boxGeometry args={[1.9, 0.32, 0.35]} />
      <meshToonMaterial color="#2a2d36" />
    </mesh>
    {/* Upper & lower biplane wings */}
    <mesh position={[0.1, 0.24, 0]} castShadow>
      <boxGeometry args={[0.7, 0.06, 2.6]} />
      <meshToonMaterial color="#363945" />
    </mesh>
    <mesh position={[0.1, -0.14, 0]} castShadow>
      <boxGeometry args={[0.62, 0.06, 2.3]} />
      <meshToonMaterial color="#2f323d" />
    </mesh>
    {/* Tail */}
    <mesh position={[-0.85, 0.14, 0]}>
      <boxGeometry args={[0.35, 0.28, 0.9]} />
      <meshToonMaterial color="#2a2d36" />
    </mesh>
    {/* Nose & prop */}
    <mesh position={[1.0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
      <cylinderGeometry args={[0.04, 0.04, 0.75, 8]} />
      <meshToonMaterial color="#888c99" />
    </mesh>
  </group>
);

const WoodFactory: React.FC<{x: number; z: number; w: number; h: number; glow: number; broken?: number}> = ({
  x, z, w, h, glow, broken = 0,
}) => (
  <group position={[x, 0, z]}>
    {/* Main wooden/canvas facade */}
    <mesh position={[0, h / 2, 0]} castShadow receiveShadow>
      <boxGeometry args={[w, h * (1 - 0.35 * broken), 1.8]} />
      <meshToonMaterial color={broken > 0.3 ? '#3a2c22' : '#7a5838'} />
    </mesh>
    {/* Timber cross-bracing on front/side */}
    <mesh position={[0, h * 0.45, 0.92]}>
      <boxGeometry args={[w * 0.95, 0.14, 0.08]} />
      <meshToonMaterial color="#4e3520" />
    </mesh>
    {/* Glowing factory windows */}
    {[-0.65, 0, 0.65].map((wx, i) => (
      <mesh key={i} position={[wx * (w * 0.35), h * 0.52, 0.93]}>
        <boxGeometry args={[0.45, 0.55, 0.05]} />
        <GlowMat col="#ffcf5c" glow={glow * (1 - broken)} />
      </mesh>
    ))}
    {/* Smokestack */}
    <mesh position={[w * 0.28, h + 0.7, -0.2]} castShadow>
      <cylinderGeometry args={[0.16, 0.24, 1.5, 10]} />
      <meshToonMaterial color="#4a382b" />
    </mesh>
  </group>
);

export const ParisWorld: React.FC<{p: P}> = ({p}) => {
  const isDawn = p.scene === 'morning';
  const skyCol = isDawn ? '#d89b72' : '#0b1024';

  return (
    <group>
      {/* Continuous Ground Plane across all 5 zones */}
      <mesh position={[40, -0.05, 5]} receiveShadow>
        <boxGeometry args={[220, 0.1, 60]} />
        <meshToonMaterial color={isDawn ? '#4c5244' : '#1b2030'} />
      </mesh>

      {/* ==================== ZONE A: WAR ROOM (x: -40, z: -6) ==================== */}
      <group position={[-40, 0, -6]}>
        {/* Floor */}
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[9, 0.05, 8]} />
          <meshToonMaterial color="#5c4330" />
        </mesh>
        {/* Walls */}
        <mesh position={[0, 2.1, -3.2]} receiveShadow>
          <boxGeometry args={[9, 4.2, 0.35]} />
          <meshToonMaterial color="#3c444d" />
        </mesh>
        <mesh position={[-4.2, 2.1, 0.5]} receiveShadow>
          <boxGeometry args={[0.35, 4.2, 7.8]} />
          <meshToonMaterial color="#353c45" />
        </mesh>
        <mesh position={[4.2, 2.1, 0.5]} receiveShadow>
          <boxGeometry args={[0.35, 4.2, 7.8]} />
          <meshToonMaterial color="#353c45" />
        </mesh>
        {/* Framed War Map on back wall */}
        <mesh position={[0, 2.3, -2.98]}>
          <boxGeometry args={[3.4, 1.8, 0.08]} />
          <meshToonMaterial color="#d8caa8" />
        </mesh>
        {/* War Table */}
        <mesh position={[0, 0.42, 0.2]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 0.84, 1.2]} />
          <meshToonMaterial color="#6e4b30" />
        </mesh>
        {/* Miniature Wooden Paris Dollhouse on Table */}
        <group position={[0, 0.88, 0.2]}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <coneGeometry args={[0.14, 0.5, 4]} />
            <meshToonMaterial color="#b88854" />
          </mesh>
          {[-0.45, -0.22, 0.25, 0.48].map((mx, i) => (
            <mesh key={i} position={[mx, 0.08, (i % 2 === 0 ? 0.15 : -0.15)]} castShadow>
              <boxGeometry args={[0.16, 0.16, 0.14]} />
              <meshStandardMaterial color="#c99b62" emissive="#ffd269" emissiveIntensity={0.6} />
            </mesh>
          ))}
        </group>
      </group>

      {/* ==================== ZONE B: FAKE WOODEN PARIS (x: 0, z: 12) ==================== */}
      <group>
        {/* Night Sky Backdrop */}
        <mesh position={[0, 8, -10]}>
          <planeGeometry args={[55, 24]} />
          <meshBasicMaterial color={skyCol} />
        </mesh>
        {/* Distant Real Paris Silhouette (goes pitch black during blackout!) */}
        <group position={[10, 0, -2]}>
          {[-4, -1.5, 1.2, 3.8].map((rx, i) => (
            <group key={i} position={[rx, 0, 0]}>
              <mesh position={[0, 2.4 + (i % 2) * 0.9, 0]}>
                <boxGeometry args={[1.8, 4.8 + (i % 2) * 1.8, 1.4]} />
                <meshToonMaterial color="#161b2a" />
              </mesh>
              <mesh position={[0, 2.5, 0.72]}>
                <boxGeometry args={[1.0, 2.2, 0.05]} />
                <GlowMat col="#ffcf6b" glow={p.realGlow} />
              </mesh>
            </group>
          ))}
        </group>

        {/* Fake Wooden Factories */}
        <WoodFactory x={-3.8} z={9.4} w={2.5} h={3.2} glow={p.fakeGlow} broken={p.blast[0]} />
        <WoodFactory x={3.3} z={9.3} w={2.7} h={3.5} glow={p.fakeGlow} broken={p.blast[1]} />

        {/* Fake Wooden Eiffel Tower */}
        <group position={[0, 0, 7.8]}>
          <mesh position={[0, 2.8, 0]} castShadow>
            <coneGeometry args={[1.45, 5.6, 4]} />
            <meshToonMaterial color="#7d5836" />
          </mesh>
          <mesh position={[0, 3.2, 0.55]}>
            <sphereGeometry args={[0.25, 10, 10]} />
            <GlowMat col="#ffe07d" glow={p.fakeGlow} />
          </mesh>
        </group>

        {/* Train Tracks & Fake Glowing Wooden Train */}
        <mesh position={[0, 0.04, 11.4]} receiveShadow>
          <boxGeometry args={[16, 0.08, 0.65]} />
          <meshToonMaterial color="#3c322a" />
        </mesh>
        <group position={[p.trainX, 0.45, 11.4]}>
          <mesh castShadow>
            <boxGeometry args={[2.2, 0.7, 0.55]} />
            <meshToonMaterial color="#8a5f38" />
          </mesh>
          <mesh position={[0, 0.05, 0.29]}>
            <boxGeometry args={[1.7, 0.28, 0.05]} />
            <GlowMat col="#ffe37a" glow={p.fakeGlow} />
          </mesh>
          <mesh position={[1.15, 0.0, 0]}>
            <sphereGeometry args={[0.16, 10, 10]} />
            <GlowMat col="#fff4b8" glow={p.fakeGlow * 1.3} />
          </mesh>
        </group>

        {/* Giant Power Switch Box */}
        <group position={[-2.1, 0, 14.4]}>
          <mesh position={[0, 0.6, 0]} castShadow>
            <boxGeometry args={[0.65, 1.2, 0.5]} />
            <meshToonMaterial color="#3b4252" />
          </mesh>
          {/* Animated Lever */}
          <group position={[0, 0.85, 0.26]} rotation={[p.switchVal * 1.1 - 0.55, 0, 0]}>
            <mesh position={[0, 0.25, 0.08]}>
              <cylinderGeometry args={[0.04, 0.04, 0.5, 8]} />
              <meshToonMaterial color="#c8cfd8" />
            </mesh>
            <mesh position={[0, 0.5, 0.08]}>
              <sphereGeometry args={[0.09, 10, 10]} />
              <meshToonMaterial color="#d64032" />
            </mesh>
          </group>
          <mesh position={[0, 1.28, 0]}>
            <sphereGeometry args={[0.14, 10, 10]} />
            <GlowMat col="#ffcf4a" glow={p.switchVal} />
          </mesh>
        </group>

        {/* Bombers & Falling Bombs & Explosions during Raid */}
        {p.scene === 'raid' && (
          <group>
            <Bomber x={-8 + p.bomberT * 18} y={9.2} z={8.5} ry={0.15} />
            <Bomber x={-12 + p.bomberT * 18} y={10.1} z={10.2} ry={0.1} />
            {[-3.6, 0.0, 3.2].map((bx, i) => (
              <group key={i}>
                {p.bombs[i] >= 0 && p.bombs[i] <= 1 && (
                  <mesh position={[bx, 9.0 * (1 - p.bombs[i]) + 1.2, 9.2]}>
                    <sphereGeometry args={[0.22, 10, 10]} />
                    <meshBasicMaterial color="#ffbe55" />
                  </mesh>
                )}
                {p.blast[i] > 0.05 && (
                  <group position={[bx, 1.6, 9.5]}>
                    <mesh scale={[1 + (1 - p.blast[i]) * 2.4, 1 + (1 - p.blast[i]) * 2.4, 1 + (1 - p.blast[i]) * 2.4]}>
                      <sphereGeometry args={[1.1, 14, 14]} />
                      <meshBasicMaterial color="#ff7a1f" transparent opacity={p.blast[i] * 0.88} />
                    </mesh>
                    {/* Flying wooden splinters */}
                    {[-1, 0, 1, 2].map((sp) => (
                      <mesh
                        key={sp}
                        position={[sp * 0.8 * (1.2 - p.blast[i]), (1.2 - p.blast[i]) * 3.0, 0.3 * sp]}
                        rotation={[sp * 1.4, p.blast[i] * 4, sp * 0.7]}
                      >
                        <boxGeometry args={[0.65, 0.12, 0.08]} />
                        <meshToonMaterial color="#7a5434" />
                      </mesh>
                    ))}
                  </group>
                )}
              </group>
            ))}
          </group>
        )}
      </group>

      {/* ==================== ZONE C: REAL PARIS SKYLINE (x: 40, z: 10) ==================== */}
      <group position={[40, 0, 0]}>
        <mesh position={[0, 8, -10]}>
          <planeGeometry args={[40, 24]} />
          <meshBasicMaterial color="#0b1126" />
        </mesh>
        <WoodFactory x={-3.4} z={8.0} w={2.8} h={4.6} glow={p.realGlow} />
        <WoodFactory x={3.2} z={8.0} w={3.0} h={5.0} glow={p.realGlow} />
        <mesh position={[0, 3.2, 6.2]} castShadow>
          <coneGeometry args={[1.6, 6.4, 4]} />
          <meshToonMaterial color="#252c3f" />
        </mesh>
        <Bomber x={-6 + p.bomberT * 14} y={9.5} z={7.5} ry={0.2} />
        <Bomber x={2 + p.bomberT * 11} y={10.5} z={8.8} ry={-0.1} />
      </group>

      {/* ==================== ZONE D: DARK HOUSE & PORCH BULB (x: 80, z: 10) ==================== */}
      <group position={[80, 0, 0]}>
        <mesh position={[0, 8, -10]}>
          <planeGeometry args={[40, 24]} />
          <meshBasicMaterial color="#080c1c" />
        </mesh>
        {/* Dark House */}
        <mesh position={[0, 2.1, 8.4]} castShadow receiveShadow>
          <boxGeometry args={[5.4, 4.2, 2.4]} />
          <meshToonMaterial color="#1f2433" />
        </mesh>
        {/* Pitch-black interior windows */}
        {[-1.5, 1.5].map((wx, i) => (
          <mesh key={i} position={[wx, 2.2, 9.63]}>
            <boxGeometry args={[0.9, 1.1, 0.05]} />
            <meshBasicMaterial color="#090b12" />
          </mesh>
        ))}
        {/* Doorway + Bright Glowing Porch Bulb */}
        <mesh position={[0, 1.2, 9.63]}>
          <boxGeometry args={[1.0, 2.2, 0.06]} />
          <meshToonMaterial color="#3c2b20" />
        </mesh>
        <mesh position={[0, 2.55, 10.35]}>
          <sphereGeometry args={[0.24, 14, 14]} />
          <meshStandardMaterial color="#fff3b0" emissive="#ffcf48" emissiveIntensity={2.5} />
        </mesh>
        <pointLight position={[0, 2.55, 10.5]} intensity={14} distance={9} color="#ffd56b" />
        {/* Orbiting 3D Moths */}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => {
          const ang = p.mothT * (2.6 + (m % 3) * 0.6) + m * 0.63;
          const rad = 0.55 + (m % 4) * 0.18;
          const mx = Math.cos(ang) * rad;
          const my = 2.55 + Math.sin(ang * 1.4) * 0.35;
          const mz = 10.35 + Math.sin(ang) * rad;
          return (
            <mesh key={m} position={[mx, my, mz]} rotation={[0, -ang, 0]}>
              <boxGeometry args={[0.12, 0.04, 0.16]} />
              <meshBasicMaterial color="#f5e6c8" />
            </mesh>
          );
        })}
      </group>

      {/* ==================== ZONE E: MORNING REVEAL (x: 120, z: 10) ==================== */}
      <group position={[120, 0, 0]}>
        <mesh position={[0, 8, -10]}>
          <planeGeometry args={[50, 24]} />
          <meshBasicMaterial color="#e8a77c" />
        </mesh>
        {/* Intact Real Paris on right */}
        <WoodFactory x={3.2} z={8.0} w={2.8} h={5.0} glow={0.0} />
        {/* Smoking Wooden Ruins on left */}
        <group position={[-3.3, 0, 9.5]}>
          {[-0.9, -0.2, 0.5, 1.0].map((rx, i) => (
            <mesh key={i} position={[rx, 0.35, (i % 2) * 0.3]} rotation={[0.2 * i, 0.5 * i, 0.4 * (i - 1)]} castShadow>
              <boxGeometry args={[1.4, 0.25, 0.3]} />
              <meshToonMaterial color="#2b211b" />
            </mesh>
          ))}
          {/* Rising Smoke Plumes */}
          {[0, 1, 2, 3].map((s) => {
            const lift = ((p.smokeT * 0.8 + s * 0.25) % 1);
            return (
              <mesh key={s} position={[(s - 1.5) * 0.45, 0.7 + lift * 2.4, 0]} scale={[1 + lift, 1 + lift, 1 + lift]}>
                <sphereGeometry args={[0.35, 10, 10]} />
                <meshBasicMaterial color="#7d7e85" transparent opacity={0.55 * (1 - lift)} />
              </mesh>
            );
          })}
        </group>
      </group>
    </group>
  );
};
