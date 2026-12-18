import React, { useMemo, useRef, useState } from 'react';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDING_CONFIGS, SectionId } from '../data/portfolioData';
import { getSharedVoxelTextures } from './voxelUtils';

interface VoxelBuildingsProps {
  selectedSection: SectionId | null;
  doorOpenSection: SectionId | null;
  onSelectSection: (id: SectionId) => void;
}

interface BuildingShellProps {
  id: SectionId;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: (id: SectionId) => void;
  children: React.ReactNode;
}

const BuildingWrapper: React.FC<BuildingShellProps> = ({
  id,
  position,
  isSelected,
  onSelect,
  children,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetY = position[1] + (hovered ? 0.14 : isSelected ? 0.08 : 0);
    groupRef.current.position.y = THREE.MathUtils.damp(
      groupRef.current.position.y,
      targetY,
      10,
      delta,
    );
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(id);
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    setHovered(true);
    document.body.style.cursor = 'pointer';
  };

  const handlePointerOut = () => {
    setHovered(false);
    document.body.style.cursor = 'auto';
  };

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {children}
    </group>
  );
};

// Reusable voxel block primitive
const VBox: React.FC<{
  pos: [number, number, number];
  size: [number, number, number];
  color: string;
  emissive?: string;
  emissiveIntensity?: number;
  roughness?: number;
  metalness?: number;
  map?: THREE.Texture;
}> = ({
  pos,
  size,
  color,
  emissive,
  emissiveIntensity = 0,
  roughness = 0.78,
  metalness = 0.05,
  map,
}) => (
  <mesh position={pos} castShadow receiveShadow>
    <boxGeometry args={size} />
    <meshStandardMaterial
      color={color}
      map={map}
      emissive={emissive ?? '#000000'}
      emissiveIntensity={emissiveIntensity}
      roughness={roughness}
      metalness={metalness}
    />
  </mesh>
);

// Framed Glowing Window with timber sill & mullions
const FramedWindow: React.FC<{
  pos: [number, number, number];
  width?: number;
  height?: number;
  frameColor?: string;
  rotY?: number;
}> = ({ pos, width = 0.68, height = 0.68, frameColor = '#6f462b', rotY = 0 }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh>
      <boxGeometry args={[width + 0.14, height + 0.14, 0.08]} />
      <meshStandardMaterial color={frameColor} roughness={0.82} />
    </mesh>
    <mesh position={[0, 0, 0.03]}>
      <boxGeometry args={[width - 0.04, height - 0.04, 0.06]} />
      <meshStandardMaterial
        color="#ffe885"
        emissive="#ffaf2e"
        emissiveIntensity={1.65}
        roughness={0.25}
      />
    </mesh>
    {/* Crossbar mullions */}
    <mesh position={[0, 0, 0.07]}>
      <boxGeometry args={[0.06, height, 0.03]} />
      <meshStandardMaterial color={frameColor} roughness={0.8} />
    </mesh>
    <mesh position={[0, 0, 0.07]}>
      <boxGeometry args={[width, 0.06, 0.03]} />
      <meshStandardMaterial color={frameColor} roughness={0.8} />
    </mesh>
  </group>
);

// Animated Hinged Door with warm glowing threshold behind it
const HingedDoor: React.FC<{
  pos: [number, number, number];
  width?: number;
  height?: number;
  isOpen: boolean;
  doorColor?: string;
  frameColor?: string;
  woodTex?: THREE.Texture;
}> = ({
  pos,
  width = 0.76,
  height = 1.2,
  isOpen,
  doorColor = '#8f5530',
  frameColor = '#5e361c',
  woodTex,
}) => {
  const pivotRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!pivotRef.current) return;
    const targetRot = isOpen ? -Math.PI * 0.62 : 0;
    pivotRef.current.rotation.y = THREE.MathUtils.damp(
      pivotRef.current.rotation.y,
      targetRot,
      8,
      delta,
    );
  });

  return (
    <group position={pos}>
      {/* Door frame jambs & lintel */}
      <mesh position={[-width / 2 - 0.06, 0, 0]}>
        <boxGeometry args={[0.12, height + 0.12, 0.18]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>
      <mesh position={[width / 2 + 0.06, 0, 0]}>
        <boxGeometry args={[0.12, height + 0.12, 0.18]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>
      <mesh position={[0, height / 2 + 0.06, 0]}>
        <boxGeometry args={[width + 0.24, 0.12, 0.2]} />
        <meshStandardMaterial color={frameColor} roughness={0.85} />
      </mesh>

      {/* Warm interior glow revealed when door swings open */}
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[width - 0.04, height - 0.04, 0.05]} />
        <meshStandardMaterial
          color="#ffe29a"
          emissive="#ffae38"
          emissiveIntensity={isOpen ? 2.4 : 0.4}
        />
      </mesh>

      {/* Pivoting Door Leaf */}
      <group ref={pivotRef} position={[-width / 2, 0, 0.03]}>
        <mesh position={[width / 2, 0, 0]} castShadow>
          <boxGeometry args={[width, height, 0.09]} />
          <meshStandardMaterial color={doorColor} map={woodTex} roughness={0.78} />
        </mesh>
        {/* Brass doorknob */}
        <mesh position={[width - 0.14, -0.04, 0.07]}>
          <boxGeometry args={[0.08, 0.08, 0.07]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.8} roughness={0.25} />
        </mesh>
      </group>
    </group>
  );
};

export const VoxelBuildings: React.FC<VoxelBuildingsProps> = ({
  selectedSection,
  doorOpenSection,
  onSelectSection,
}) => {
  const { voxelTex: tex, woodTex } = useMemo(() => getSharedVoxelTextures(), []);

  const forgeLightRef = useRef<THREE.PointLight>(null);
  const hologramRef = useRef<THREE.Mesh>(null);
  const smokeRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (forgeLightRef.current) {
      forgeLightRef.current.intensity = 2.0 + Math.sin(t * 7.5) * 0.35 + Math.cos(t * 13) * 0.15;
    }
    if (hologramRef.current) {
      hologramRef.current.position.y = 1.25 + Math.sin(t * 2.4) * 0.08;
      hologramRef.current.rotation.y = t * 0.9;
    }
    if (smokeRef.current) {
      smokeRef.current.children.forEach((p, idx) => {
        const cycle = (t * 0.55 + idx * 0.33) % 1;
        p.position.y = cycle * 1.4;
        p.position.x = Math.sin(t * 1.5 + idx) * 0.12;
        const s = 0.28 + cycle * 0.22;
        p.scale.setScalar(s);
      });
    }
  });

  const cfg = useMemo(
    () =>
      Object.fromEntries(BUILDING_CONFIGS.map((b) => [b.id, b])) as Record<
        SectionId,
        (typeof BUILDING_CONFIGS)[number]
      >,
    [],
  );

  return (
    <group>
      {/* 1. ABOUT ME — Welcoming Cottage (Back Center) */}
      <BuildingWrapper
        id="about"
        position={[cfg.about.position[0], 2.25, cfg.about.position[2]]}
        isSelected={selectedSection === 'about'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.2, 0]} size={[4.2, 0.4, 3.4]} color="#8b8f9e" map={tex} />
        <VBox pos={[0, 0.15, 1.85]} size={[1.4, 0.26, 0.45]} color="#9ea3b2" map={tex} />
        <VBox pos={[0, 1.25, 0]} size={[3.8, 1.7, 3.0]} color="#f2dfc4" map={tex} />
        {/* Timber corner beams & horizontal fascia */}
        <VBox pos={[-1.86, 1.25, 1.46]} size={[0.26, 1.75, 0.26]} color="#7a4c2e" map={woodTex} />
        <VBox pos={[1.86, 1.25, 1.46]} size={[0.26, 1.75, 0.26]} color="#7a4c2e" map={woodTex} />
        <VBox pos={[-1.86, 1.25, -1.46]} size={[0.26, 1.75, 0.26]} color="#7a4c2e" map={woodTex} />
        <VBox pos={[1.86, 1.25, -1.46]} size={[0.26, 1.75, 0.26]} color="#7a4c2e" map={woodTex} />
        <VBox pos={[0, 2.02, 1.5]} size={[3.9, 0.14, 0.14]} color="#7a4c2e" map={woodTex} />

        {/* Hinged Front Door & Striped Pink Awning */}
        <HingedDoor
          pos={[0, 0.98, 1.52]}
          isOpen={doorOpenSection === 'about'}
          woodTex={woodTex}
        />
        <VBox pos={[0, 1.72, 1.76]} size={[1.25, 0.16, 0.56]} color="#f078b4" />
        <VBox pos={[-0.4, 1.72, 1.77]} size={[0.2, 0.17, 0.58]} color="#fff1f7" />
        <VBox pos={[0.4, 1.72, 1.77]} size={[0.2, 0.17, 0.58]} color="#fff1f7" />

        {/* Framed Multi-pane Windows & Flower Boxes */}
        <FramedWindow pos={[-1.14, 1.2, 1.51]} />
        <FramedWindow pos={[1.14, 1.2, 1.51]} />
        <VBox pos={[-1.14, 0.72, 1.66]} size={[0.78, 0.2, 0.26]} color="#6f462b" />
        <VBox pos={[1.14, 0.72, 1.66]} size={[0.78, 0.2, 0.26]} color="#6f462b" />
        <VBox pos={[-1.14, 0.86, 1.66]} size={[0.64, 0.16, 0.18]} color="#ff85c0" />
        <VBox pos={[1.14, 0.86, 1.66]} size={[0.64, 0.16, 0.18]} color="#ffd966" />

        {/* Pitched Stepped Roof with Timber Eave Trim */}
        <VBox pos={[0, 2.25, 0]} size={[4.56, 0.32, 3.68]} color="#d95292" map={tex} />
        <VBox pos={[0, 2.58, 0]} size={[3.76, 0.32, 3.35]} color="#ea6ca8" map={tex} />
        <VBox pos={[0, 2.92, 0]} size={[2.86, 0.32, 3.04]} color="#f484ba" map={tex} />
        <VBox pos={[0, 3.26, 0]} size={[1.86, 0.32, 2.74]} color="#f99ec9" map={tex} />
        <VBox pos={[0, 3.58, 0]} size={[0.92, 0.28, 2.52]} color="#ffb8d9" map={tex} />
        <VBox pos={[0, 2.55, 1.56]} size={[1.5, 0.75, 0.18]} color="#f2dfc4" />
        <FramedWindow pos={[0, 2.58, 1.66]} width={0.48} height={0.44} />

        {/* Stone Chimney + Rising Cozy Smoke Puffs */}
        <VBox pos={[1.35, 3.1, -0.7]} size={[0.55, 1.5, 0.55]} color="#7f8494" map={tex} />
        <VBox pos={[1.35, 3.9, -0.7]} size={[0.7, 0.18, 0.7]} color="#686d7d" />
        <group ref={smokeRef} position={[1.35, 4.1, -0.7]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i}>
              <boxGeometry args={[1, 1, 1]} />
              <meshStandardMaterial color="#f5e9f7" transparent opacity={0.65} roughness={0.95} />
            </mesh>
          ))}
        </group>
      </BuildingWrapper>

      {/* 2. EDUCATION — Village Library (Back Left) */}
      <BuildingWrapper
        id="education"
        position={[cfg.education.position[0], 1.25, cfg.education.position[2]]}
        isSelected={selectedSection === 'education'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.18, 0]} size={[3.8, 0.36, 3.0]} color="#7d8291" map={tex} />
        <VBox pos={[0, 1.1, -0.8]} size={[3.4, 1.6, 1.2]} color="#9e673f" map={woodTex} />
        <VBox pos={[-1.5, 1.1, 0.2]} size={[0.4, 1.6, 2.4]} color="#7d4e2d" map={woodTex} />
        <VBox pos={[1.5, 1.1, 0.2]} size={[0.4, 1.6, 2.4]} color="#7d4e2d" map={woodTex} />
        <VBox pos={[-1.4, 1.1, 1.25]} size={[0.26, 1.6, 0.26]} color="#663e22" />
        <VBox pos={[1.4, 1.1, 1.25]} size={[0.26, 1.6, 0.26]} color="#663e22" />

        {/* Visible Bookshelves + Hinged Library Door */}
        <VBox pos={[-0.85, 1.0, 0.25]} size={[0.95, 1.3, 0.45]} color="#6b4125" />
        <VBox pos={[0.85, 1.0, 0.25]} size={[0.95, 1.3, 0.45]} color="#6b4125" />
        <VBox pos={[-0.85, 1.35, 0.5]} size={[0.8, 0.2, 0.12]} color="#e05a47" />
        <VBox pos={[-0.85, 0.95, 0.5]} size={[0.8, 0.2, 0.12]} color="#3b9ae1" />
        <VBox pos={[-0.85, 0.58, 0.5]} size={[0.8, 0.2, 0.12]} color="#f5b841" />
        <VBox pos={[0.85, 1.35, 0.5]} size={[0.8, 0.2, 0.12]} color="#57b86a" />
        <VBox pos={[0.85, 0.95, 0.5]} size={[0.8, 0.2, 0.12]} color="#e87bb4" />
        <VBox pos={[0.85, 0.58, 0.5]} size={[0.8, 0.2, 0.12]} color="#f2cf66" />
        <HingedDoor
          pos={[0, 0.94, 1.28]}
          width={0.72}
          height={1.15}
          isOpen={doorOpenSection === 'education'}
          doorColor="#7d4a28"
          woodTex={woodTex}
        />
        <VBox
          pos={[0, 1.72, 0.7]}
          size={[0.35, 0.22, 0.35]}
          color="#ffe680"
          emissive="#ffaa22"
          emissiveIntensity={1.8}
        />
        {/* Stepped Timber Roof */}
        <VBox pos={[0, 2.05, 0]} size={[4.15, 0.32, 3.35]} color="#784f3a" map={woodTex} />
        <VBox pos={[0, 2.38, 0]} size={[3.35, 0.32, 2.95]} color="#8e5f47" map={woodTex} />
        <VBox pos={[0, 2.7, 0]} size={[2.35, 0.3, 2.55]} color="#a37056" map={woodTex} />
        <VBox pos={[0, 2.98, 0]} size={[1.35, 0.26, 2.25]} color="#b88367" map={woodTex} />
      </BuildingWrapper>

      {/* 3. PROJECTS — Technology Research Lab (Back Right) */}
      <BuildingWrapper
        id="projects"
        position={[cfg.projects.position[0], 1.25, cfg.projects.position[2]]}
        isSelected={selectedSection === 'projects'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.18, 0]} size={[3.8, 0.36, 3.0]} color="#8b8ea3" map={tex} />
        <VBox pos={[0, 1.1, -0.8]} size={[3.5, 1.65, 1.2]} color="#dcd8ed" map={tex} />
        <VBox pos={[-1.55, 1.1, 0.2]} size={[0.42, 1.65, 2.4]} color="#ccc7e3" />
        <VBox pos={[1.55, 1.1, 0.2]} size={[0.42, 1.65, 2.4]} color="#ccc7e3" />
        <VBox pos={[0, 0.55, 0.0]} size={[2.2, 0.45, 0.9]} color="#4e546b" />
        <VBox
          pos={[0, 1.22, -0.15]}
          size={[1.35, 0.8, 0.12]}
          color="#67f2ff"
          emissive="#19c8ff"
          emissiveIntensity={2.0}
        />
        <mesh ref={hologramRef} position={[0, 1.25, 0.55]}>
          <boxGeometry args={[0.32, 0.32, 0.32]} />
          <meshStandardMaterial
            color="#a5f3fc"
            emissive="#06b6d4"
            emissiveIntensity={2.2}
            roughness={0.1}
            metalness={0.3}
          />
        </mesh>
        <pointLight color="#38bdf8" intensity={1.8} distance={5} decay={2} position={[0, 1.3, 0.8]} />
        {/* Glass Bay + Hinged Sliding-Style Lab Door */}
        <mesh position={[-0.85, 1.15, 1.25]}>
          <boxGeometry args={[0.9, 1.35, 0.08]} />
          <meshStandardMaterial color="#9ce8ff" transparent opacity={0.28} roughness={0.1} />
        </mesh>
        <mesh position={[0.85, 1.15, 1.25]}>
          <boxGeometry args={[0.9, 1.35, 0.08]} />
          <meshStandardMaterial color="#9ce8ff" transparent opacity={0.28} roughness={0.1} />
        </mesh>
        <HingedDoor
          pos={[0, 0.94, 1.26]}
          width={0.74}
          height={1.18}
          isOpen={doorOpenSection === 'projects'}
          doorColor="#5b668c"
          frameColor="#3f4663"
        />
        {/* Purple / Lavender Overhang Roof */}
        <VBox pos={[0, 2.08, 0.1]} size={[4.25, 0.34, 3.45]} color="#b45ae3" map={tex} />
        <VBox pos={[0, 2.4, 0.1]} size={[3.65, 0.3, 2.95]} color="#cb7af2" map={tex} />
        <VBox pos={[0, 2.68, 0.1]} size={[2.55, 0.25, 2.25]} color="#df9eff" map={tex} />
        <VBox pos={[1.1, 2.95, -0.4]} size={[0.3, 0.45, 0.3]} color="#6f758a" />
        <VBox
          pos={[1.1, 3.25, -0.4]}
          size={[0.18, 0.18, 0.18]}
          color="#67f2ff"
          emissive="#06b6d4"
          emissiveIntensity={2.0}
        />
      </BuildingWrapper>

      {/* 4. SKILLS — Crafting Workshop / Forge (Front Left) */}
      <BuildingWrapper
        id="skills"
        position={[cfg.skills.position[0], 0.75, cfg.skills.position[2]]}
        isSelected={selectedSection === 'skills'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.18, 0]} size={[4.0, 0.36, 3.2]} color="#767a8a" map={tex} />
        <VBox pos={[0, 1.1, -0.55]} size={[3.4, 1.6, 1.8]} color="#916443" map={woodTex} />
        <VBox pos={[-1.4, 1.1, 0.6]} size={[0.55, 1.6, 1.4]} color="#787c8c" map={tex} />
        <VBox pos={[1.4, 1.1, 0.6]} size={[0.55, 1.6, 1.4]} color="#787c8c" map={tex} />
        <VBox pos={[0, 0.85, 0.35]} size={[1.4, 1.0, 0.5]} color="#4e5261" />
        <VBox
          pos={[0, 0.72, 0.55]}
          size={[0.85, 0.58, 0.25]}
          color="#ff9933"
          emissive="#ff5e14"
          emissiveIntensity={2.4}
        />
        <pointLight
          ref={forgeLightRef}
          color="#ff7a24"
          intensity={2.0}
          distance={5.5}
          decay={2}
          position={[0, 0.9, 1.0]}
        />
        <HingedDoor
          pos={[-0.45, 0.94, 1.25]}
          width={0.68}
          height={1.12}
          isOpen={doorOpenSection === 'skills'}
          doorColor="#7a4c2d"
          woodTex={woodTex}
        />
        <FramedWindow pos={[1.7, 1.08, 0.6]} width={0.55} height={0.55} rotY={Math.PI / 2} />
        {/* Anvil outside */}
        <VBox pos={[1.45, 0.42, 1.65]} size={[0.75, 0.14, 0.65]} color="#888c9c" />
        <VBox pos={[1.45, 0.58, 1.65]} size={[0.36, 0.22, 0.26]} color="#3a3e4a" metalness={0.6} roughness={0.35} />
        <VBox pos={[1.45, 0.76, 1.65]} size={[0.62, 0.18, 0.34]} color="#4d5261" metalness={0.65} roughness={0.3} />
        {/* Slate-Blue Roof */}
        <VBox pos={[0, 2.05, 0]} size={[4.15, 0.32, 3.45]} color="#4d5369" map={tex} />
        <VBox pos={[0, 2.38, 0]} size={[3.35, 0.32, 3.05]} color="#606780" map={tex} />
        <VBox pos={[0, 2.7, 0]} size={[2.35, 0.3, 2.65]} color="#727a96" map={tex} />
        <VBox pos={[0, 2.98, 0]} size={[1.35, 0.26, 2.25]} color="#848ca8" map={tex} />
        <VBox pos={[-1.0, 2.8, -0.7]} size={[0.6, 1.5, 0.6]} color="#64697a" map={tex} />
      </BuildingWrapper>

      {/* 5. ACHIEVEMENTS — Trophy & Certification Hall (Center Right) */}
      <BuildingWrapper
        id="achievements"
        position={[cfg.achievements.position[0], 0.75, cfg.achievements.position[2]]}
        isSelected={selectedSection === 'achievements'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.16, 0.2]} size={[3.8, 0.32, 3.0]} color="#9499a8" map={tex} />
        <VBox pos={[0, 0.38, 0.1]} size={[3.2, 0.2, 2.4]} color="#aeb3c2" map={tex} />
        <VBox pos={[0, 1.15, -0.9]} size={[3.0, 1.45, 0.35]} color="#8c5938" map={woodTex} />
        <VBox pos={[-1.35, 1.15, 0.95]} size={[0.28, 1.45, 0.28]} color="#7a4c2e" />
        <VBox pos={[1.35, 1.15, 0.95]} size={[0.28, 1.45, 0.28]} color="#7a4c2e" />
        <VBox pos={[-1.35, 1.15, -0.75]} size={[0.28, 1.45, 0.28]} color="#7a4c2e" />
        <VBox pos={[1.35, 1.15, -0.75]} size={[0.28, 1.45, 0.28]} color="#7a4c2e" />

        {/* Hanging Banners */}
        <VBox pos={[-0.82, 1.25, 0.95]} size={[0.52, 0.98, 0.1]} color="#6f36bc" />
        <VBox
          pos={[-0.82, 1.35, 1.01]}
          size={[0.22, 0.28, 0.04]}
          color="#ffd747"
          emissive="#f59e0b"
          emissiveIntensity={0.8}
        />
        <VBox pos={[0.82, 1.25, 0.95]} size={[0.52, 0.98, 0.1]} color="#6f36bc" />
        <VBox
          pos={[0.82, 1.35, 1.01]}
          size={[0.22, 0.28, 0.04]}
          color="#ffd747"
          emissive="#f59e0b"
          emissiveIntensity={0.8}
        />

        {/* Golden Trophy + Ceremonial Double Arch Gate */}
        <VBox pos={[0, 0.65, 0.1]} size={[0.68, 0.4, 0.68]} color="#888d9c" />
        <VBox
          pos={[0, 0.95, 0.1]}
          size={[0.22, 0.3, 0.22]}
          color="#ffd747"
          emissive="#ffae00"
          emissiveIntensity={0.9}
          metalness={0.7}
          roughness={0.25}
        />
        <VBox
          pos={[0, 1.24, 0.1]}
          size={[0.55, 0.38, 0.4]}
          color="#ffe266"
          emissive="#ffb700"
          emissiveIntensity={1.1}
          metalness={0.75}
          roughness={0.2}
        />
        <HingedDoor
          pos={[0, 0.98, 1.1]}
          width={0.72}
          height={1.08}
          isOpen={doorOpenSection === 'achievements'}
          doorColor="#7c4b9e"
          frameColor="#55326e"
        />
        <pointLight color="#ffd154" intensity={1.5} distance={4.5} decay={2} position={[0, 1.35, 0.45]} />
        <VBox pos={[0, 2.0, 0.05]} size={[3.95, 0.3, 2.95]} color="#b03f78" map={tex} />
        <VBox pos={[0, 2.3, 0.05]} size={[3.05, 0.28, 2.45]} color="#cf5793" map={tex} />
        <VBox pos={[0, 2.58, 0.05]} size={[2.05, 0.26, 2.05]} color="#e879b0" map={tex} />
      </BuildingWrapper>

      {/* 6. CONTACT — Village Post Office (Front Right) */}
      <BuildingWrapper
        id="contact"
        position={[cfg.contact.position[0], 0.25, cfg.contact.position[2]]}
        isSelected={selectedSection === 'contact'}
        onSelect={onSelectSection}
      >
        <VBox pos={[0, 0.18, 0]} size={[3.6, 0.36, 2.9]} color="#888c9c" map={tex} />
        <VBox pos={[0, 1.05, 0]} size={[3.2, 1.45, 2.5]} color="#f0d7b4" map={tex} />
        <VBox pos={[-1.55, 1.05, 1.2]} size={[0.22, 1.5, 0.22]} color="#7a4c2e" map={woodTex} />
        <VBox pos={[1.55, 1.05, 1.2]} size={[0.22, 1.5, 0.22]} color="#7a4c2e" map={woodTex} />
        <HingedDoor
          pos={[0, 0.88, 1.27]}
          width={0.68}
          height={1.08}
          isOpen={doorOpenSection === 'contact'}
          doorColor="#8c5430"
          woodTex={woodTex}
        />
        <FramedWindow pos={[-0.98, 1.05, 1.27]} width={0.56} height={0.56} />
        <FramedWindow pos={[0.98, 1.05, 1.27]} width={0.56} height={0.56} />

        {/* Coral-Pink Shingle Roof */}
        <VBox pos={[0, 1.92, 0]} size={[3.75, 0.3, 3.05]} color="#c94f70" map={tex} />
        <VBox pos={[0, 2.24, 0]} size={[3.05, 0.3, 2.65]} color="#df6a8a" map={tex} />
        <VBox pos={[0, 2.54, 0]} size={[2.15, 0.28, 2.25]} color="#f087a4" map={tex} />
        <VBox pos={[0, 2.8, 0]} size={[1.15, 0.24, 1.95]} color="#faa3bc" map={tex} />

        {/* Iconic Bright Red Voxel Mailbox */}
        <VBox pos={[-0.9, 0.45, 1.75]} size={[0.16, 0.65, 0.16]} color="#6b4428" />
        <VBox pos={[-0.9, 0.88, 1.75]} size={[0.46, 0.42, 0.58]} color="#e03a3a" />
        <VBox pos={[-0.9, 1.12, 1.75]} size={[0.38, 0.12, 0.5]} color="#f25252" />
        <VBox pos={[-0.9, 0.88, 2.05]} size={[0.3, 0.08, 0.05]} color="#fff3b0" />
      </BuildingWrapper>
    </group>
  );
};
