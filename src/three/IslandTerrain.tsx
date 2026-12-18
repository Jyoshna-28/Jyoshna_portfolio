import React, { useMemo } from 'react';
import { getSharedVoxelTextures, VoxelBatch, VoxelBlock } from './voxelUtils';

function hash2D(x: number, z: number): number {
  const n = Math.sin(x * 127.1 + z * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function isInsideIsland(x: number, z: number): boolean {
  const nx = x / 10.6;
  const nz = (z + 0.3) / 8.4;
  const distSq = nx * nx + nz * nz;
  const edgeNoise = (hash2D(x, z) - 0.5) * 0.12;
  if (distSq + edgeNoise <= 1.02) return true;
  if (Math.abs(x) <= 1.5 && z >= 7 && z <= 8.5) return true;
  return false;
}

function isRightRiver(x: number, z: number): boolean {
  if (z >= 2.2 && z <= 7.8) {
    const center = 4.6 + Math.sin((z - 2.2) * 0.45) * 0.55;
    return Math.abs(x - center) <= 0.85;
  }
  return false;
}

function isLeftStream(x: number, z: number): boolean {
  return z >= 5.0 && z <= 7.4 && x >= -8.4 && x <= -6.6;
}

function getSurfaceHeight(x: number, z: number): number {
  if (x >= -3.8 && x <= 3.8 && z >= -8.2 && z <= -3.0) return 2.0;
  if (x >= -10.2 && x <= -4.0 && z >= -6.5 && z <= -0.3) return 1.0;
  if (x >= 4.0 && x <= 10.2 && z >= -6.5 && z <= -0.3) return 1.0;
  if (x >= -9.8 && x <= -3.6 && z >= -0.2 && z <= 6.2) return 0.5;
  if (x >= 1.8 && x <= 5.6 && z >= -2.8 && z <= 2.4) return 0.5;
  return 0.0;
}

const LANTERN_POSITIONS: [number, number, number][] = [
  [-2.3, 0.25, 6.8],
  [2.3, 0.25, 6.8],
  [-1.6, 0.25, 2.7],
  [1.6, 0.25, 2.7],
  [-1.6, 1.35, -0.4],
  [1.6, 1.35, -0.4],
  [-4.1, 0.75, 4.1],
  [1.8, 0.75, 1.9],
  [9.6, 0.25, 6.2],
  [-3.8, 1.25, -3.2],
];

export const IslandTerrain: React.FC = () => {
  const { voxelTex, woodTex, cobbleTex } = useMemo(() => getSharedVoxelTextures(), []);

  const { terrainBlocks, stoneBlocks, woodBlocks, waterBlocks, foliageBlocks } = useMemo(() => {
    const terrain: VoxelBlock[] = [];
    const stone: VoxelBlock[] = [];
    const wood: VoxelBlock[] = [];
    const water: VoxelBlock[] = [];
    const foliage: VoxelBlock[] = [];

    const grassPalette = ['#72b344', '#81c34e', '#629c37', '#8acb58'];
    const dirtPalette = ['#7c5237', '#6c442d', '#5c3923', '#885b3e'];
    const rockPalette = ['#5c6173', '#4b5060', '#696e80', '#3f4352'];
    const stonePalette = ['#a7acb9', '#9499a8', '#b7bcc9', '#838896'];

    for (let x = -11; x <= 11; x++) {
      for (let z = -9; z <= 9; z++) {
        if (!isInsideIsland(x, z)) continue;

        const r = hash2D(x, z);
        const topY = getSurfaceHeight(x, z);
        const nx = x / 10.6;
        const nz = (z + 0.3) / 8.4;
        const radial = Math.sqrt(nx * nx + nz * nz);

        const stalactite = hash2D(x * 1.7, z * 2.3) * 2.4;
        const depth = Math.max(
          1.4,
          (1.12 - radial) * 7.1 + (Math.abs(x) < 4 && Math.abs(z) < 4 ? 1.6 : 0) + stalactite,
        );

        const rightRiv = isRightRiver(x, z);
        const leftRiv = isLeftStream(x, z);

        if (rightRiv || leftRiv) {
          terrain.push({
            x,
            y: topY - 0.55,
            z,
            sx: 1,
            sy: 0.6,
            sz: 1,
            color: '#4c5263',
          });
          water.push({
            x,
            y: topY - 0.12,
            z,
            sx: 1.02,
            sy: 0.3,
            sz: 1.02,
            color: r > 0.5 ? '#48b2f5' : '#65c4fb',
          });
        } else {
          const grassCol = grassPalette[Math.floor(r * grassPalette.length)];
          terrain.push({
            x,
            y: topY,
            z,
            sx: 1,
            sy: 0.5,
            sz: 1,
            color: grassCol,
          });
          // Grass overhangs & hanging cliff vines along outer rim
          if (radial > 0.85 && r > 0.42) {
            terrain.push({
              x: x + (x > 0 ? 0.18 : -0.18),
              y: topY - 0.25,
              z: z + (z > 0 ? 0.18 : -0.18),
              sx: 0.44,
              sy: 0.32,
              sz: 0.44,
              color: '#5f9a37',
            });
            if (r > 0.72) {
              foliage.push({
                x: x + (x > 0 ? 0.32 : -0.32),
                y: topY - 0.75,
                z: z + (z > 0 ? 0.32 : -0.32),
                sx: 0.22,
                sy: 0.75,
                sz: 0.22,
                color: '#559436',
              });
            }
          }
        }

        const startY = topY - 0.5;
        const bottomY = -depth;
        const dirtHeight = Math.min(1.6, startY - bottomY);
        if (dirtHeight > 0.1) {
          terrain.push({
            x,
            y: startY - dirtHeight / 2,
            z,
            sx: 1,
            sy: dirtHeight,
            sz: 1,
            color: dirtPalette[Math.floor(r * dirtPalette.length)],
          });
        }
        const rockTop = startY - dirtHeight;
        const rockHeight = rockTop - bottomY;
        if (rockHeight > 0.2) {
          terrain.push({
            x,
            y: rockTop - rockHeight / 2,
            z,
            sx: 0.98,
            sy: rockHeight,
            sz: 0.98,
            color: rockPalette[Math.floor(hash2D(x + 9, z + 3) * rockPalette.length)],
          });
        }

        const isBuildingFootprint =
          (Math.abs(x) <= 2.6 && z >= -7.8 && z <= -3.4) ||
          (x >= -9.2 && x <= -4.4 && z >= -5.2 && z <= -0.8) ||
          (x >= 4.4 && x <= 9.2 && z >= -5.2 && z <= -0.8) ||
          (x >= -8.6 && x <= -3.8 && z >= 0.8 && z <= 5.2) ||
          (x >= 1.8 && x <= 5.5 && z >= -2.0 && z <= 2.2) ||
          (x >= 5.8 && x <= 9.6 && z >= 3.0 && z <= 7.0);

        const isPlaza = Math.hypot(x, z - 5.0) <= 3.1;
        const isPath =
          (Math.abs(x) <= 1.2 && z >= -3.5 && z <= 7.5) ||
          (z >= 3.8 && z <= 5.8 && x >= 1.5 && x <= 7.5);

        if (!rightRiv && !leftRiv && !isBuildingFootprint && !isPlaza && !isPath) {
          if (r > 0.76) {
            const flowerColors = ['#ff8cc6', '#ffe066', '#ffffff', '#ffa8d5', '#c4b5fd'];
            const fc = flowerColors[Math.floor(hash2D(x * 3, z * 5) * flowerColors.length)];
            foliage.push({
              x: x + (r - 0.85) * 1.4,
              y: topY + 0.34,
              z: z + (hash2D(z, x) - 0.5) * 0.4,
              sx: 0.24,
              sy: 0.22,
              sz: 0.24,
              color: fc,
            });
            foliage.push({
              x: x - 0.18,
              y: topY + 0.3,
              z: z + 0.18,
              sx: 0.2,
              sy: 0.18,
              sz: 0.2,
              color: '#5fa038',
            });
            foliage.push({
              x: x + 0.22,
              y: topY + 0.3,
              z: z - 0.14,
              sx: 0.16,
              sy: 0.16,
              sz: 0.16,
              color: '#ff9fd0',
            });
          } else if (r < 0.2 && radial > 0.6) {
            foliage.push({
              x,
              y: topY + 0.4,
              z,
              sx: 0.56,
              sy: 0.42,
              sz: 0.56,
              color: '#528f34',
            });
            foliage.push({
              x: x + 0.15,
              y: topY + 0.58,
              z: z - 0.1,
              sx: 0.35,
              sy: 0.26,
              sz: 0.35,
              color: '#69ab44',
            });
          }
        }
      }
    }

    // Central Circular Cobblestone Plaza
    for (let px = -3; px <= 3; px++) {
      for (let pz = 2; pz <= 8; pz++) {
        const dist = Math.hypot(px, pz - 5.0);
        if (dist <= 2.95) {
          const ring = dist > 2.1 && dist < 2.7;
          const col = ring
            ? '#888d9c'
            : dist < 1.1
              ? '#c5c9d6'
              : stonePalette[Math.floor(hash2D(px * 2, pz * 2) * stonePalette.length)];
          stone.push({
            x: px,
            y: 0.24,
            z: pz,
            sx: 0.96,
            sy: 0.14,
            sz: 0.96,
            color: col,
          });
        }
      }
    }

    // Central Stone Staircase up to About Me Cottage
    const stairSteps = 10;
    for (let s = 0; s < stairSteps; s++) {
      const t = s / (stairSteps - 1);
      const sz = 2.0 - t * 5.0;
      const sy = 0.3 + t * 1.9;
      for (let sx = -1; sx <= 1; sx++) {
        stone.push({
          x: sx,
          y: sy / 2 + 0.1,
          z: sz,
          sx: 0.96,
          sy: sy + 0.2,
          sz: 0.62,
          color: s % 2 === 0 ? '#aeb3c0' : '#969ba9',
        });
      }
      if (s % 2 === 0) {
        stone.push({ x: -1.65, y: sy + 0.2, z: sz, sx: 0.35, sy: 0.45, sz: 0.6, color: '#7c8191' });
        stone.push({ x: 1.65, y: sy + 0.2, z: sz, sx: 0.35, sy: 0.45, sz: 0.6, color: '#7c8191' });
      }
    }

    // Branching Stepping Stone Paths matching walkPath waypoints
    const pathCoords: [number, number, number][] = [
      [-2.2, 1.25, -1.2],
      [-3.1, 1.25, -1.5],
      [-4.0, 1.25, -1.8],
      [-4.9, 1.25, -1.7],
      [-5.9, 1.25, -1.5],
      [2.2, 1.25, -1.2],
      [3.1, 1.25, -1.5],
      [4.0, 1.25, -1.8],
      [4.9, 1.25, -1.7],
      [5.9, 1.25, -1.45],
      [-2.5, 0.35, 4.2],
      [-3.4, 0.72, 3.9],
      [-4.3, 0.72, 3.7],
      [-5.3, 0.72, 4.1],
      [2.0, 0.35, 3.2],
      [2.7, 0.72, 2.4],
      [3.4, 0.72, 1.9],
      [2.8, 0.26, 5.0],
      [6.4, 0.26, 5.2],
      [7.1, 0.26, 5.9],
      [7.6, 0.26, 6.4],
    ];
    pathCoords.forEach(([px, py, pz], idx) => {
      stone.push({
        x: px,
        y: py,
        z: pz,
        sx: 0.82,
        sy: 0.14,
        sz: 0.82,
        color: idx % 2 === 0 ? '#b2b7c4' : '#9aa0ae',
      });
    });

    // Front-Center Wooden Bridge & Stone Staircase
    for (let i = 0; i < 6; i++) {
      const bz = 8.0 + i * 0.55;
      const by = 0.26 - Math.max(0, i - 2) * 0.28;
      if (i <= 2) {
        wood.push({ x: 0, y: by, z: bz, sx: 2.2, sy: 0.18, sz: 0.48, color: '#9c663d' });
        wood.push({ x: -1.15, y: by + 0.35, z: bz, sx: 0.2, sy: 0.7, sz: 0.2, color: '#784c2c' });
        wood.push({ x: 1.15, y: by + 0.35, z: bz, sx: 0.2, sy: 0.7, sz: 0.2, color: '#784c2c' });
      } else {
        stone.push({ x: 0, y: by, z: bz, sx: 2.6, sy: 0.45, sz: 0.6, color: '#8f94a3' });
      }
    }
    wood.push({ x: -1.15, y: 0.72, z: 8.55, sx: 0.18, sy: 0.16, sz: 1.5, color: '#855533' });
    wood.push({ x: 1.15, y: 0.72, z: 8.55, sx: 0.18, sy: 0.16, sz: 1.5, color: '#855533' });

    // Arched Wooden Bridge over Right River
    const archSteps = 7;
    for (let i = 0; i < archSteps; i++) {
      const t = i / (archSteps - 1);
      const bx = 3.3 + t * 2.8;
      const archY = 0.28 + Math.sin(t * Math.PI) * 0.52;
      wood.push({
        x: bx,
        y: archY,
        z: 5.0,
        sx: 0.42,
        sy: 0.18,
        sz: 1.55,
        color: i % 2 === 0 ? '#a16941' : '#8d5935',
      });
      if (i === 0 || i === 3 || i === 6) {
        wood.push({ x: bx, y: archY + 0.38, z: 4.28, sx: 0.2, sy: 0.75, sz: 0.2, color: '#6e4427' });
        wood.push({ x: bx, y: archY + 0.38, z: 5.72, sx: 0.2, sy: 0.75, sz: 0.2, color: '#6e4427' });
      }
    }
    wood.push({ x: 4.7, y: 1.02, z: 4.28, sx: 2.9, sy: 0.14, sz: 0.14, color: '#7d4f2e' });
    wood.push({ x: 4.7, y: 1.02, z: 5.72, sx: 2.9, sy: 0.14, sz: 0.14, color: '#7d4f2e' });

    // Wooden Fences near Skills & Front-Right garden
    for (let fx = -7.8; fx <= -3.8; fx += 0.85) {
      wood.push({ x: fx, y: 1.0, z: 5.4, sx: 0.16, sy: 0.65, sz: 0.16, color: '#7d4f2e' });
    }
    wood.push({ x: -5.8, y: 1.15, z: 5.4, sx: 4.1, sy: 0.11, sz: 0.11, color: '#94613b' });
    wood.push({ x: -5.8, y: 0.92, z: 5.4, sx: 4.1, sy: 0.11, sz: 0.11, color: '#94613b' });

    for (let fz = 3.2; fz <= 5.8; fz += 0.85) {
      wood.push({ x: 9.7, y: 0.52, z: fz, sx: 0.16, sy: 0.58, sz: 0.16, color: '#7d4f2e' });
    }
    wood.push({ x: 9.7, y: 0.68, z: 4.5, sx: 0.11, sy: 0.11, sz: 2.7, color: '#94613b' });

    // Multi-Tier Stone Lantern Pillars
    LANTERN_POSITIONS.forEach(([lx, ly, lz]) => {
      stone.push({ x: lx, y: ly + 0.18, z: lz, sx: 0.48, sy: 0.36, sz: 0.48, color: '#7c8191' });
      stone.push({ x: lx, y: ly + 0.52, z: lz, sx: 0.26, sy: 0.38, sz: 0.26, color: '#9ba0af' });
      stone.push({ x: lx, y: ly + 1.05, z: lz, sx: 0.52, sy: 0.2, sz: 0.52, color: '#686d7d' });
      stone.push({ x: lx, y: ly + 1.22, z: lz, sx: 0.26, sy: 0.14, sz: 0.26, color: '#545866' });
    });

    return {
      terrainBlocks: terrain,
      stoneBlocks: stone,
      woodBlocks: wood,
      waterBlocks: water,
      foliageBlocks: foliage,
    };
  }, []);

  return (
    <group>
      <VoxelBatch blocks={terrainBlocks} map={voxelTex} roughness={0.88} metalness={0.04} />
      <VoxelBatch blocks={stoneBlocks} map={cobbleTex} roughness={0.78} metalness={0.08} />
      <VoxelBatch blocks={woodBlocks} map={woodTex} roughness={0.8} metalness={0.05} />
      <VoxelBatch blocks={foliageBlocks} roughness={0.85} metalness={0.02} />
      <VoxelBatch
        blocks={waterBlocks}
        roughness={0.18}
        metalness={0.15}
        castShadow={false}
        receiveShadow={true}
      />

      {LANTERN_POSITIONS.map(([lx, ly, lz], i) => (
        <group key={i} position={[lx, ly + 0.82, lz]}>
          <mesh>
            <boxGeometry args={[0.32, 0.32, 0.32]} />
            <meshStandardMaterial
              color="#ffe580"
              emissive="#ffae2b"
              emissiveIntensity={2.1}
              roughness={0.2}
            />
          </mesh>
          {i < 4 && (
            <pointLight
              color="#ffbe4d"
              intensity={1.35}
              distance={5.5}
              decay={2}
              position={[0, 0.1, 0]}
            />
          )}
        </group>
      ))}
    </group>
  );
};
