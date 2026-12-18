import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VoxelBatch, VoxelBlock } from './voxelUtils';

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

interface TreeSpec {
  x: number;
  y: number;
  z: number;
  trunkHeight: number;
  canopyScale: number;
  seed: number;
}

const SAKURA_TREES: TreeSpec[] = [
  // Grand cherry blossoms framing About Me cottage
  { x: -3.2, y: 2.25, z: -6.5, trunkHeight: 3.0, canopyScale: 1.08, seed: 11 },
  { x: 3.2, y: 2.25, z: -6.5, trunkHeight: 3.0, canopyScale: 1.08, seed: 23 },
  { x: 0.0, y: 2.25, z: -8.0, trunkHeight: 3.4, canopyScale: 1.12, seed: 31 },
  // Behind Education
  { x: -8.9, y: 1.25, z: -4.7, trunkHeight: 2.6, canopyScale: 0.9, seed: 41 },
  // Behind Projects
  { x: 8.7, y: 1.25, z: -4.6, trunkHeight: 2.7, canopyScale: 0.92, seed: 53 },
  // Front-left beside Skills
  { x: -8.6, y: 0.75, z: 4.9, trunkHeight: 2.4, canopyScale: 0.84, seed: 67 },
  // Framing Achievements
  { x: 1.75, y: 0.75, z: -0.6, trunkHeight: 2.0, canopyScale: 0.65, seed: 79 },
  { x: 5.35, y: 0.75, z: -0.5, trunkHeight: 2.0, canopyScale: 0.65, seed: 89 },
  // Beside Contact Post Office
  { x: 9.4, y: 0.25, z: 3.7, trunkHeight: 2.55, canopyScale: 0.86, seed: 97 },
];

const SAKURA_PINKS = ['#ff7eb8', '#ff9fd0', '#ffc4e2', '#ea5b9d', '#ffe1f0'];

// Shared Cinematic Lavender, Twilight Blue & Soft Pink Sunset Sky Dome
export const SkyDome: React.FC = () => {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uDeepBlue: { value: new THREE.Color('#222866') },
        uTwilightViolet: { value: new THREE.Color('#4a4388') },
        uLavender: { value: new THREE.Color('#7459a8') },
        uSoftPink: { value: new THREE.Color('#c881ae') },
        uLowerMist: { value: new THREE.Color('#3f3775') },
        uSunApricot: { value: new THREE.Color('#f7be99') },
        uSunCore: { value: new THREE.Color('#ffe7ab') },
        uSunDir: { value: new THREE.Vector3(0.58, 0.34, -0.74).normalize() },
      },
      vertexShader: `
        varying vec3 vWorldPos;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: `
        uniform vec3 uDeepBlue;
        uniform vec3 uTwilightViolet;
        uniform vec3 uLavender;
        uniform vec3 uSoftPink;
        uniform vec3 uLowerMist;
        uniform vec3 uSunApricot;
        uniform vec3 uSunCore;
        uniform vec3 uSunDir;
        varying vec3 vWorldPos;

        void main() {
          vec3 dir = normalize(vWorldPos);
          float elev = dir.y;
          float rightBias = smoothstep(-0.35, 0.75, dir.x);

          vec3 upper = mix(uLavender, uTwilightViolet, smoothstep(0.02, 0.28, elev));
          upper = mix(upper, uDeepBlue, smoothstep(0.24, 0.62, elev));

          vec3 horizon = mix(uTwilightViolet, uSoftPink, rightBias * 0.78);
          vec3 lower = mix(uLowerMist, uLavender, rightBias * 0.45);

          vec3 col = mix(lower, horizon, smoothstep(-0.35, 0.04, elev));
          col = mix(col, upper, smoothstep(0.0, 0.24, elev));

          float sunDot = max(dot(dir, uSunDir), 0.0);
          col = mix(col, uSoftPink, pow(sunDot, 2.2) * 0.36);
          col = mix(col, uSunApricot, pow(sunDot, 7.0) * 0.62);
          col = mix(col, uSunCore, pow(sunDot, 32.0) * 0.78);

          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
  }, []);

  useEffect(() => {
    return () => {
      material.dispose();
    };
  }, [material]);

  return (
    <mesh material={material}>
      <sphereGeometry args={[120, 32, 24]} />
    </mesh>
  );
};

// Layered Stepped Voxel Clouds + Distant Floating Islands + Stepped Voxel Sun
const CloudsAndSatellites: React.FC = () => {
  const cloudsRef = useRef<THREE.Group>(null);
  const satLeftRef = useRef<THREE.Group>(null);
  const satRightRef = useRef<THREE.Group>(null);

  const cloudData = useMemo(
    () => [
      { pos: [-7.5, 15.2, -23] as [number, number, number], scale: 1.0, speed: 0.18 },
      { pos: [12, 14.5, -22] as [number, number, number], scale: 1.25, speed: 0.16 },
      { pos: [24, 9.2, -16] as [number, number, number], scale: 0.95, speed: 0.2 },
      { pos: [21, 5.2, -13] as [number, number, number], scale: 1.1, speed: 0.18 },
      { pos: [-10, -5.2, 9] as [number, number, number], scale: 1.5, speed: 0.14 },
      { pos: [11, -5.8, 8] as [number, number, number], scale: 1.4, speed: 0.16 },
      { pos: [0, -7.2, -11] as [number, number, number], scale: 1.7, speed: 0.12 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cloudsRef.current) {
      cloudsRef.current.children.forEach((child, idx) => {
        const spec = cloudData[idx];
        if (!spec) return;
        const drift = ((t * spec.speed + idx * 7) % 44) - 22;
        child.position.x = spec.pos[0] + Math.sin(t * 0.2 + idx) * 1.3 + drift * 0.16;
        child.position.y = spec.pos[1] + Math.sin(t * 0.5 + idx) * 0.2;
      });
    }
    if (satLeftRef.current) {
      satLeftRef.current.position.y = 9.5 + Math.sin(t * 0.8) * 0.42;
    }
    if (satRightRef.current) {
      satRightRef.current.position.y = 7.8 + Math.cos(t * 0.75) * 0.45;
    }
  });

  return (
    <group>
      {/* Stepped Voxel Sun in upper-right sky */}
      <group position={[24, 15.2, -35]}>
        <mesh>
          <boxGeometry args={[3.1, 3.1, 0.8]} />
          <meshBasicMaterial color="#fff9d6" />
        </mesh>
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[4.6, 2.0, 0.6]} />
          <meshBasicMaterial color="#ffe299" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.3]}>
          <boxGeometry args={[2.0, 4.6, 0.6]} />
          <meshBasicMaterial color="#ffe299" transparent opacity={0.85} />
        </mesh>
        <mesh position={[0, 0, -0.5]}>
          <boxGeometry args={[6.4, 1.2, 0.4]} />
          <meshBasicMaterial color="#ffd0a1" transparent opacity={0.45} />
        </mesh>
      </group>

      {/* Stepped Multi-Tone Voxel Clouds */}
      <group ref={cloudsRef}>
        {cloudData.map((c, idx) => (
          <group key={idx} position={c.pos} scale={c.scale}>
            <mesh position={[0, -0.1, 0]}>
              <boxGeometry args={[3.2, 0.7, 1.4]} />
              <meshStandardMaterial color="#e0cde8" roughness={0.95} />
            </mesh>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[2.6, 0.65, 1.25]} />
              <meshStandardMaterial color="#f6ebf9" roughness={0.95} />
            </mesh>
            <mesh position={[-0.85, 0.55, 0.08]}>
              <boxGeometry args={[1.3, 0.55, 1.0]} />
              <meshStandardMaterial color="#fff7fd" roughness={0.95} />
            </mesh>
            <mesh position={[0.8, 0.45, -0.06]}>
              <boxGeometry args={[1.2, 0.5, 0.95]} />
              <meshStandardMaterial color="#fff4fc" roughness={0.95} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Distant Floating Mini-Island Left */}
      <group ref={satLeftRef} position={[-15.5, 9.5, -15]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.3, 0.42, 2.3]} />
          <meshStandardMaterial color="#72b046" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[1.8, 0.55, 1.8]} />
          <meshStandardMaterial color="#6e4932" roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.05, 0]}>
          <boxGeometry args={[1.1, 0.75, 1.1]} />
          <meshStandardMaterial color="#585d6e" roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.65, 0]}>
          <boxGeometry args={[0.55, 0.55, 0.55]} />
          <meshStandardMaterial color="#464a59" roughness={0.9} />
        </mesh>
        <mesh position={[0.25, 0.52, 0]}>
          <boxGeometry args={[0.7, 0.65, 0.7]} />
          <meshStandardMaterial color="#609e3a" roughness={0.85} />
        </mesh>
      </group>

      {/* Distant Floating Mini-Island Right */}
      <group ref={satRightRef} position={[16.8, 7.8, -15]}>
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[2.8, 0.45, 2.5]} />
          <meshStandardMaterial color="#75b548" roughness={0.85} />
        </mesh>
        <mesh position={[0, -0.5, 0]}>
          <boxGeometry args={[2.1, 0.6, 1.9]} />
          <meshStandardMaterial color="#6b462f" roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.2, 0]}>
          <boxGeometry args={[1.3, 0.85, 1.2]} />
          <meshStandardMaterial color="#585d6e" roughness={0.9} />
        </mesh>
        <mesh position={[0, -1.85, 0]}>
          <boxGeometry args={[0.6, 0.55, 0.6]} />
          <meshStandardMaterial color="#464a59" roughness={0.9} />
        </mesh>
        <mesh position={[-0.3, 0.75, 0]}>
          <boxGeometry args={[0.38, 1.1, 0.38]} />
          <meshStandardMaterial color="#633e28" roughness={0.9} />
        </mesh>
        <mesh position={[-0.3, 1.48, 0]}>
          <boxGeometry args={[1.4, 0.75, 1.3]} />
          <meshStandardMaterial color="#69aa40" roughness={0.85} />
        </mesh>
        <mesh position={[-0.3, 1.92, 0]}>
          <boxGeometry args={[0.9, 0.45, 0.85]} />
          <meshStandardMaterial color="#7cc04f" roughness={0.85} />
        </mesh>
      </group>
    </group>
  );
};

// Animated Voxel Waterfalls with Crest Ripples & Foam
const AnimatedWaterfalls: React.FC = () => {
  const dropletsRef = useRef<THREE.InstancedMesh>(null);
  const foamRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const color = useMemo(() => new THREE.Color(), []);

  const droplets = useMemo(() => {
    const list: { baseX: number; baseZ: number; topY: number; bottomY: number; speed: number; phase: number; sx: number; sz: number; col: string }[] = [];
    for (let i = 0; i < 48; i++) {
      const rx = 4.15 + (i % 7) * 0.25;
      list.push({
        baseX: rx,
        baseZ: 7.72 + (hash(i + 3) - 0.5) * 0.38,
        topY: -0.02,
        bottomY: -8.6,
        speed: 3.6 + hash(i * 7) * 1.5,
        phase: hash(i * 13) * 10,
        sx: 0.25,
        sz: 0.26,
        col: i % 3 === 0 ? '#d2f2ff' : i % 2 === 0 ? '#5bc2fc' : '#3a9ee8',
      });
    }
    for (let i = 0; i < 28; i++) {
      const lx = -8.08 + (i % 5) * 0.26;
      list.push({
        baseX: lx,
        baseZ: 7.12 + (hash(i + 50) - 0.5) * 0.3,
        topY: 0.44,
        bottomY: -7.5,
        speed: 3.2 + hash(i * 11) * 1.2,
        phase: hash(i * 19) * 10,
        sx: 0.24,
        sz: 0.24,
        col: i % 3 === 0 ? '#d2f2ff' : '#4db7f6',
      });
    }
    return list;
  }, []);

  const foamBlocks = useMemo(
    () => [
      { x: 4.38, y: 0.05, z: 7.65, s: 0.36 },
      { x: 4.95, y: 0.06, z: 7.75, s: 0.44 },
      { x: 5.45, y: 0.02, z: 7.65, s: 0.36 },
      { x: -7.8, y: 0.52, z: 7.0, s: 0.34 },
      { x: -7.28, y: 0.5, z: 7.1, s: 0.38 },
      { x: 4.45, y: -8.2, z: 7.95, s: 0.8 },
      { x: 5.1, y: -8.3, z: 7.75, s: 0.92 },
      { x: 4.82, y: -8.0, z: 8.25, s: 0.68 },
      { x: 5.5, y: -8.25, z: 8.05, s: 0.6 },
      { x: -7.5, y: -7.2, z: 7.2, s: 0.72 },
      { x: -7.05, y: -7.3, z: 7.45, s: 0.62 },
    ],
    [],
  );

  useEffect(() => {
    const mesh = dropletsRef.current;
    if (!mesh) return;
    droplets.forEach((d, i) => {
      color.set(d.col);
      mesh.setColorAt(i, color);
    });
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [droplets, color]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (dropletsRef.current) {
      for (let i = 0; i < droplets.length; i++) {
        const d = droplets[i];
        const span = d.topY - d.bottomY;
        const progress = ((t * d.speed + d.phase) % span) / span;
        const y = d.topY - progress * span;
        dummy.position.set(d.baseX, y, d.baseZ);
        dummy.scale.set(d.sx, 0.8 + Math.sin(t * 4.4 + i) * 0.24, d.sz);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        dropletsRef.current.setMatrixAt(i, dummy.matrix);
      }
      dropletsRef.current.instanceMatrix.needsUpdate = true;
    }

    if (foamRef.current) {
      for (let i = 0; i < foamBlocks.length; i++) {
        const f = foamBlocks[i];
        const bob = Math.sin(t * 3.8 + i * 1.3) * 0.14;
        const pulse = 1 + Math.sin(t * 4.5 + i) * 0.15;
        dummy.position.set(f.x, f.y + bob, f.z);
        dummy.scale.setScalar(f.s * pulse);
        dummy.updateMatrix();
        foamRef.current.setMatrixAt(i, dummy.matrix);
      }
      foamRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <mesh position={[4.95, -4.3, 7.62]}>
        <boxGeometry args={[1.45, 8.6, 0.34]} />
        <meshStandardMaterial color="#3ea5ee" roughness={0.2} metalness={0.1} />
      </mesh>
      <mesh position={[-7.5, -3.5, 7.0]}>
        <boxGeometry args={[1.15, 7.8, 0.3]} />
        <meshStandardMaterial color="#3ea5ee" roughness={0.2} metalness={0.1} />
      </mesh>

      <instancedMesh ref={dropletsRef} args={[undefined, undefined, droplets.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#8ae0ff" roughness={0.18} metalness={0.1} />
      </instancedMesh>

      <instancedMesh ref={foamRef} args={[undefined, undefined, foamBlocks.length]} frustumCulled={false}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#f0f9ff" roughness={0.5} />
      </instancedMesh>
    </group>
  );
};

// Falling Sakura Petals
const FallingSakuraPetals: React.FC = () => {
  const petalCount = 150;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const petals = useMemo(() => {
    return Array.from({ length: petalCount }, (_, i) => ({
      x: (hash(i * 3 + 1) - 0.5) * 24,
      y: hash(i * 5 + 2) * 14,
      z: (hash(i * 7 + 3) - 0.5) * 20,
      speed: 0.65 + hash(i * 11) * 0.85,
      swayAmp: 0.4 + hash(i * 13) * 0.7,
      swayFreq: 0.8 + hash(i * 17) * 0.9,
      phase: hash(i * 19) * Math.PI * 2,
      scale: 0.12 + hash(i * 23) * 0.08,
    }));
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const mesh = meshRef.current;
    if (!mesh) return;

    for (let i = 0; i < petalCount; i++) {
      const p = petals[i];
      const yRange = 14;
      const y = 11 - ((p.y + t * p.speed) % yRange);
      const x = p.x + Math.sin(t * p.swayFreq + p.phase) * p.swayAmp;
      const z = p.z + Math.cos(t * p.swayFreq * 0.8 + p.phase) * p.swayAmp * 0.7;

      dummy.position.set(x, y, z);
      dummy.rotation.set(t * 1.4 + p.phase, t * 1.1 + p.phase, t * 0.9);
      dummy.scale.set(p.scale, p.scale * 0.35, p.scale * 1.1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, petalCount]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color="#ffa6d6" emissive="#f472b6" emissiveIntensity={0.2} roughness={0.6} />
    </instancedMesh>
  );
};

// Build natural branching sakura trees with fine 0.36 voxel foliage clusters + exposed gnarled roots
function buildBranchingSakuraTrees() {
  const trunks: VoxelBlock[] = [];
  const blossoms: VoxelBlock[] = [];

  SAKURA_TREES.forEach((tree) => {
    const baseSteps = Math.ceil(tree.trunkHeight / 0.4);
    let topX = tree.x;
    let topZ = tree.z;

    // Gnarled root flare at base
    [
      [0.34, 0],
      [-0.34, 0],
      [0, 0.34],
      [0, -0.34],
    ].forEach(([rx, rz]) => {
      trunks.push({
        x: tree.x + rx,
        y: tree.y + 0.12,
        z: tree.z + rz,
        sx: 0.28,
        sy: 0.24,
        sz: 0.28,
        color: '#4b2d1c',
      });
    });

    for (let s = 0; s < baseSteps; s++) {
      const py = tree.y + 0.2 + s * 0.4;
      const curve = s > 1 ? Math.sin(s * 0.65 + tree.seed) * 0.18 : 0;
      topX = tree.x + curve;
      topZ = tree.z + Math.cos(s * 0.55 + tree.seed) * 0.12;
      const thickness = s === 0 ? 0.54 : s < 3 ? 0.42 : 0.32;
      trunks.push({
        x: topX,
        y: py,
        z: topZ,
        sx: thickness,
        sy: 0.44,
        sz: thickness,
        color: s % 2 === 0 ? '#5c3824' : '#4b2d1c',
      });
    }

    const crownY = tree.y + tree.trunkHeight;
    const boughs = [
      { dx: 1.08, dy: 0.72, dz: 0.68 },
      { dx: -1.08, dy: 0.84, dz: 0.56 },
      { dx: 0.65, dy: 0.94, dz: -0.96 },
      { dx: -0.68, dy: 0.82, dz: -0.88 },
      { dx: 0.0, dy: 1.32, dz: 0.0 },
    ];

    boughs.forEach((b, bIdx) => {
      const bScale = tree.canopyScale;
      const endX = topX + b.dx * bScale;
      const endY = crownY + b.dy * bScale;
      const endZ = topZ + b.dz * bScale;

      const bSteps = 4;
      for (let i = 1; i <= bSteps; i++) {
        const t = i / bSteps;
        trunks.push({
          x: topX + (endX - topX) * t,
          y: crownY + (endY - crownY) * t,
          z: topZ + (endZ - topZ) * t,
          sx: 0.22,
          sy: 0.22,
          sz: 0.22,
          color: '#5c3824',
        });
      }

      // Finer 0.38 blossom clusters for crisp voxel silhouette matching reference
      const clusterR = (bIdx === 4 ? 1.28 : 1.02) * bScale;
      const step = 0.36;
      for (let fx = -clusterR; fx <= clusterR; fx += step) {
        for (let fy = -clusterR * 0.48; fy <= clusterR * 0.62; fy += step) {
          for (let fz = -clusterR; fz <= clusterR; fz += step) {
            const dist = Math.sqrt(fx * fx + (fy * 1.48) ** 2 + fz * fz);
            const n = hash(tree.seed + bIdx * 31 + fx * 11 + fy * 17 + fz * 23);
            if (dist <= clusterR * (0.74 + n * 0.36) && n > 0.22) {
              const col = SAKURA_PINKS[Math.floor(n * SAKURA_PINKS.length)];
              blossoms.push({
                x: endX + fx,
                y: endY + fy + 0.16,
                z: endZ + fz,
                sx: 0.38,
                sy: 0.36,
                sz: 0.38,
                color: col,
              });
            }
          }
        }
      }
    });
  });

  return { trunkBlocks: trunks, blossomBlocks: blossoms };
}

export const SakuraAndAtmosphere: React.FC = () => {
  const { trunkBlocks, blossomBlocks } = useMemo(() => buildBranchingSakuraTrees(), []);

  return (
    <group>
      <SkyDome />
      <CloudsAndSatellites />
      <VoxelBatch blocks={trunkBlocks} roughness={0.9} metalness={0.02} />
      <VoxelBatch blocks={blossomBlocks} roughness={0.76} metalness={0.02} />
      <AnimatedWaterfalls />
      <FallingSakuraPetals />
    </group>
  );
};
