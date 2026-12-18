import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDING_MAP } from '../../data/portfolioData';
import { JyoshnaCharacter, CharacterBehaviorMode } from '../JyoshnaCharacter';
import {
  ExitDoorProp,
  HangingLantern,
  InspectableProp,
  InteriorHotspot,
  InteriorRoomShell,
  VoxelPottedPlant,
} from './InteriorShared';

export const SKILLS_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'languages',
    label: 'Programming Tomes',
    tagPosition: [-3.1, 2.6, -2.5],
    cameraPosition: [-1.0, 2.3, 0.6],
    cameraTarget: [-3.1, 1.45, -2.6],
    accentHex: '#fb923c',
  },
  {
    id: 'databases',
    label: 'Database Crafting Table',
    tagPosition: [0.0, 2.2, -1.6],
    cameraPosition: [0.2, 2.4, 1.6],
    cameraTarget: [0.0, 1.2, -1.6],
    accentHex: '#38bdf8',
  },
  {
    id: 'web',
    label: 'Web Crafting Bench',
    tagPosition: [3.15, 2.4, -1.8],
    cameraPosition: [0.9, 2.2, 1.2],
    cameraTarget: [3.15, 1.25, -1.8],
    accentHex: '#f472b6',
  },
  {
    id: 'tools',
    label: 'Tool Rack & Anvil',
    tagPosition: [2.8, 2.1, 1.2],
    cameraPosition: [0.4, 2.1, 3.6],
    cameraTarget: [2.8, 1.0, 1.2],
    accentHex: '#fbbf24',
  },
];

export const SKILLS_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.35];

interface SkillsInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

export const SkillsInterior: React.FC<SkillsInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const forgeLightRef = useRef<THREE.PointLight>(null);
  const guideSpot = BUILDING_MAP.skills.interiorGuideSpot;
  const walkWaypoints = useMemo<[number, number, number][]>(() => {
    if (isExiting) return [guideSpot, [-3.6, 0.04, 2.35]];
    return [[-3.7, 0.04, 2.35], guideSpot];
  }, [guideSpot, isExiting]);

  const guideMode: CharacterBehaviorMode = isSpeaking
    ? 'speak'
    : !selectedHotspot
      ? 'wave'
      : 'idle';

  const faceTarget = useMemo<[number, number, number]>(() => {
    const hs = SKILLS_HOTSPOTS.find((h) => h.id === selectedHotspot);
    return hs ? hs.cameraTarget : [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  useFrame(({ clock }) => {
    if (forgeLightRef.current) {
      forgeLightRef.current.intensity = 2.3 + Math.sin(clock.getElapsedTime() * 8) * 0.38;
    }
  });

  return (
    <InteriorRoomShell
      floorColor="#6f7485"
      wallColor="#dfc5a5"
      wainscotColor="#6e452a"
      beamColor="#5e3a21"
      useCobbleFloor
    >
      <ambientLight intensity={0.45} color="#ffe7cc" />
      <pointLight
        ref={forgeLightRef}
        position={[-3.4, 1.5, -0.4]}
        color="#ff8a33"
        intensity={2.3}
        distance={9}
        decay={2}
      />
      <pointLight position={[1.5, 4.0, 0]} color="#ffdfa8" intensity={1.5} distance={14} />

      <HangingLantern pos={[0, 4.5, 0.2]} color="#ffb84d" />

      {/* Warm Stone Smithy Forge (Back-Left alcove) */}
      <mesh position={[-4.2, 1.3, -2.2]} castShadow>
        <boxGeometry args={[1.15, 2.6, 1.75]} />
        <meshStandardMaterial color="#5c6070" />
      </mesh>
      <mesh position={[-3.75, 0.72, -2.2]}>
        <boxGeometry args={[0.35, 0.75, 0.92]} />
        <meshStandardMaterial color="#ff9933" emissive="#ff5e14" emissiveIntensity={2.3} />
      </mesh>

      {/* Water Quench Barrel beside Door */}
      <mesh position={[-3.4, 0.42, 3.35]} castShadow>
        <cylinderGeometry args={[0.38, 0.42, 0.84, 10]} />
        <meshStandardMaterial color="#7d4f2e" />
      </mesh>
      <mesh position={[-3.4, 0.8, 3.35]}>
        <cylinderGeometry args={[0.33, 0.33, 0.04, 10]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.2} />
      </mesh>

      <VoxelPottedPlant pos={[4.1, 0, 2.9]} />

      {/* 1. LANGUAGES — Programming Bookshelf & Inventory Chest (Back Left) */}
      <InspectableProp
        id="languages"
        position={[-2.9, 0, -3.2]}
        isSelected={selectedHotspot === 'languages'}
        accentHex="#fb923c"
        onSelect={onSelectHotspot}
        ringRadius={1.2}
      >
        <mesh position={[0, 1.3, -0.3]} castShadow>
          <boxGeometry args={[1.95, 2.6, 0.56]} />
          <meshStandardMaterial color="#6e4226" />
        </mesh>
        {/* 4 Color-Coded Programming Volumes: Java, Python, JavaScript, SQL */}
        {[
          { x: -0.58, col: '#ef4444' },
          { x: -0.2, col: '#3b82f6' },
          { x: 0.18, col: '#eab308' },
          { x: 0.56, col: '#22c55e' },
        ].map((b, idx) => (
          <mesh key={idx} position={[b.x, 1.55, -0.06]}>
            <boxGeometry args={[0.28, 0.58, 0.28]} />
            <meshStandardMaterial color={b.col} />
          </mesh>
        ))}
        {/* Oak & Brass Inventory Chest */}
        <mesh position={[0, 0.38, 0.55]} castShadow>
          <boxGeometry args={[1.15, 0.76, 0.68]} />
          <meshStandardMaterial color="#8f5630" />
        </mesh>
        <mesh position={[0, 0.48, 0.9]}>
          <boxGeometry args={[0.22, 0.24, 0.06]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.8} />
        </mesh>
      </InspectableProp>

      {/* 2. DATABASES — Crafting Table with Relational Schema Nodes (Center) */}
      <InspectableProp
        id="databases"
        position={[0, 0, -1.6]}
        isSelected={selectedHotspot === 'databases'}
        accentHex="#38bdf8"
        onSelect={onSelectHotspot}
        ringRadius={1.2}
      >
        <mesh position={[0, 0.5, 0]} castShadow>
          <boxGeometry args={[1.65, 1.0, 1.2]} />
          <meshStandardMaterial color="#7d4f2e" />
        </mesh>
        <mesh position={[0, 1.05, 0]}>
          <boxGeometry args={[1.78, 0.12, 1.32]} />
          <meshStandardMaterial color="#a67248" />
        </mesh>
        <mesh position={[-0.4, 1.36, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.48, 12]} />
          <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0.4, 1.36, 0]}>
          <cylinderGeometry args={[0.24, 0.24, 0.48, 12]} />
          <meshStandardMaterial color="#34d399" emissive="#059669" emissiveIntensity={0.85} />
        </mesh>
        <mesh position={[0, 1.34, 0]}>
          <boxGeometry args={[0.52, 0.1, 0.1]} />
          <meshStandardMaterial color="#fde047" />
        </mesh>
      </InspectableProp>

      {/* 3. WEB — React & UI Crafting Bench (Back Right) */}
      <InspectableProp
        id="web"
        position={[3.15, 0, -1.8]}
        isSelected={selectedHotspot === 'web'}
        accentHex="#f472b6"
        onSelect={onSelectHotspot}
        ringRadius={1.2}
      >
        <mesh position={[0, 0.85, 0]} castShadow>
          <boxGeometry args={[1.85, 0.14, 1.05]} />
          <meshStandardMaterial color="#8c5835" />
        </mesh>
        <mesh position={[-0.78, 0.42, 0]}>
          <boxGeometry args={[0.16, 0.84, 0.88]} />
          <meshStandardMaterial color="#693e23" />
        </mesh>
        <mesh position={[0.78, 0.42, 0]}>
          <boxGeometry args={[0.16, 0.84, 0.88]} />
          <meshStandardMaterial color="#693e23" />
        </mesh>
        {/* Layered UI Blueprint Screen & Swatches */}
        <mesh position={[0, 1.38, -0.22]}>
          <boxGeometry args={[1.25, 0.74, 0.08]} />
          <meshStandardMaterial color="#f472b6" emissive="#db2777" emissiveIntensity={1.05} />
        </mesh>
        <mesh position={[-0.36, 0.98, 0.2]}>
          <boxGeometry args={[0.32, 0.1, 0.26]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
        <mesh position={[0.1, 0.98, 0.2]}>
          <boxGeometry args={[0.32, 0.1, 0.26]} />
          <meshStandardMaterial color="#f97316" />
        </mesh>
      </InspectableProp>

      {/* 4. TOOLS — Wall Tool Rack & Iron Anvil (Front Right) */}
      <InspectableProp
        id="tools"
        position={[2.8, 0, 1.2]}
        isSelected={selectedHotspot === 'tools'}
        accentHex="#fbbf24"
        onSelect={onSelectHotspot}
        ringRadius={1.15}
      >
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[1.25, 0.24, 1.05]} />
          <meshStandardMaterial color="#888c9c" />
        </mesh>
        <mesh position={[0, 0.4, 0]}>
          <boxGeometry args={[0.45, 0.34, 0.34]} />
          <meshStandardMaterial color="#3b3f4d" metalness={0.65} roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.65, 0]}>
          <boxGeometry args={[0.88, 0.22, 0.44]} />
          <meshStandardMaterial color="#4e5466" metalness={0.7} roughness={0.25} />
        </mesh>
        <mesh position={[0.12, 0.84, 0]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.55, 0.1, 0.1]} />
          <meshStandardMaterial color="#8a5634" />
        </mesh>
        <mesh position={[-0.12, 0.86, 0.08]} rotation={[0, 0.4, 0]}>
          <boxGeometry args={[0.18, 0.2, 0.24]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} />
        </mesh>
      </InspectableProp>

      <JyoshnaCharacter
        walkWaypoints={walkWaypoints}
        walkSpeed={3.4}
        mode={guideMode}
        faceTarget={faceTarget}
        onClickCharacter={onClickGuide}
      />

      <ExitDoorProp
        position={[-4.55, 0, 2.35]}
        rotationY={Math.PI / 2}
        forceOpen={isExiting}
        onExit={onExit}
      />
    </InteriorRoomShell>
  );
};
