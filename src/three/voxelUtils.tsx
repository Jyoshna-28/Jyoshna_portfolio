import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareWebGL(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = false;
    return false;
  }
}

export interface VoxelBlock {
  x: number;
  y: number;
  z: number;
  sx?: number;
  sy?: number;
  sz?: number;
  color: string;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function createVoxelAlbedoTexture(baseNoise = 0.08): THREE.CanvasTexture {
  const size = 16;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let seed = 42;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let y = 0; y < size; y++) {
      for (let x = 0; x < size; x++) {
        const isBorder = x === 0 || y === 0 || x === size - 1 || y === size - 1;
        const delta = (rand() - 0.5) * 2 * baseNoise;
        const shade = Math.round(244 + delta * 255 - (isBorder ? 18 : 0));
        const clamped = Math.max(185, Math.min(255, shade));
        ctx.fillStyle = `rgb(${clamped},${clamped},${clamped})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createWoodPlankTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    let seed = 109;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let y = 0; y < size; y++) {
      const seam = y % 8 === 0;
      for (let x = 0; x < size; x++) {
        const plankJoin = (x + (Math.floor(y / 8) % 2) * 16) % 32 === 0;
        const grain = (rand() - 0.5) * 18;
        const val = seam || plankJoin ? 202 : Math.max(210, Math.min(255, Math.round(242 + grain)));
        ctx.fillStyle = `rgb(${val},${val},${val})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function createCobbleTexture(repeatX = 1, repeatY = 1): THREE.CanvasTexture {
  const size = 32;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = 'rgb(202,202,212)';
    ctx.fillRect(0, 0, size, size);
    const stones = [
      [1, 1, 13, 13, 246],
      [16, 1, 15, 11, 236],
      [1, 16, 11, 15, 230],
      [14, 14, 17, 17, 244],
    ];
    stones.forEach(([sx, sy, sw, sh, lum]) => {
      ctx.fillStyle = `rgb(${lum},${lum},${lum})`;
      ctx.fillRect(sx, sy, sw, sh);
    });
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestMipmapLinearFilter;
  tex.needsUpdate = true;
  return tex;
}

// Persistent pre-cached textures shared across the entire WebGL lifecycle (prevents mid-transition uploads)
let sharedTexCache: {
  voxelTex: THREE.CanvasTexture;
  woodTex: THREE.CanvasTexture;
  woodFloorTex: THREE.CanvasTexture;
  cobbleTex: THREE.CanvasTexture;
  cobbleFloorTex: THREE.CanvasTexture;
} | null = null;

export function getSharedVoxelTextures() {
  if (!sharedTexCache) {
    sharedTexCache = {
      voxelTex: createVoxelAlbedoTexture(0.07),
      woodTex: createWoodPlankTexture(1, 1),
      woodFloorTex: createWoodPlankTexture(4, 4),
      cobbleTex: createCobbleTexture(1, 1),
      cobbleFloorTex: createCobbleTexture(5, 5),
    };
  }
  return sharedTexCache;
}

interface VoxelBatchProps {
  blocks: VoxelBlock[];
  roughness?: number;
  metalness?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  map?: THREE.Texture | null;
}

export const VoxelBatch: React.FC<VoxelBatchProps> = ({
  blocks,
  roughness = 0.82,
  metalness = 0.05,
  castShadow = true,
  receiveShadow = true,
  map = null,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const geometry = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh || blocks.length === 0) return;

    for (let i = 0; i < blocks.length; i++) {
      const b = blocks[i];
      _dummy.position.set(b.x, b.y, b.z);
      _dummy.scale.set(b.sx ?? 1, b.sy ?? 1, b.sz ?? 1);
      _dummy.rotation.set(0, 0, 0);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);

      _color.set(b.color);
      mesh.setColorAt(i, _color);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [blocks]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  if (blocks.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, blocks.length]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      <meshStandardMaterial
        map={map ?? undefined}
        roughness={roughness}
        metalness={metalness}
      />
    </instancedMesh>
  );
};
