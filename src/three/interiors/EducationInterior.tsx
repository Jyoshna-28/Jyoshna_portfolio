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

export const EDUCATION_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'degree',
    label: 'Degree Lectern',
    tagPosition: [0, 2.45, -1.6],
    cameraPosition: [0.3, 2.3, 1.5],
    cameraTarget: [0, 1.45, -1.6],
    accentHex: '#f59e0b',
  },
  {
    id: 'timeline',
    label: 'Academic Timeline',
    tagPosition: [0, 3.45, -3.6],
    cameraPosition: [0, 2.55, -0.1],
    cameraTarget: [0, 2.45, -3.8],
    accentHex: '#fbbf24',
  },
  {
    id: 'books',
    label: 'Study Table & Books',
    tagPosition: [2.75, 2.2, -0.4],
    cameraPosition: [0.55, 2.2, 2.1],
    cameraTarget: [2.75, 1.15, -0.4],
    accentHex: '#38bdf8',
  },
];

export const EDUCATION_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.35];

interface EducationInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

const BookshelfUnit: React.FC<{ pos: [number, number, number]; rotY?: number; withLadder?: boolean }> = ({
  pos,
  rotY = 0,
  withLadder = false,
}) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    <mesh position={[0, 1.75, 0]} castShadow>
      <boxGeometry args={[2.1, 3.5, 0.56]} />
      <meshStandardMaterial color="#6e4226" roughness={0.85} />
    </mesh>
    {/* Crown cornice */}
    <mesh position={[0, 3.56, 0.04]}>
      <boxGeometry args={[2.24, 0.14, 0.66]} />
      <meshStandardMaterial color="#59331a" roughness={0.85} />
    </mesh>
    {[0.55, 1.25, 1.95, 2.65].map((by, idx) => (
      <group key={idx} position={[0, by, 0.2]}>
        <mesh position={[-0.65, 0.04, 0]}>
          <boxGeometry args={[0.38, 0.42, 0.22]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#e05a47' : '#3b9ae1'} />
        </mesh>
        <mesh position={[-0.18, 0, 0]}>
          <boxGeometry args={[0.42, 0.36, 0.22]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#f5b841' : '#57b86a'} />
        </mesh>
        <mesh position={[0.35, 0.03, 0]}>
          <boxGeometry args={[0.42, 0.4, 0.22]} />
          <meshStandardMaterial color={idx % 2 === 0 ? '#e87bb4' : '#a78bfa'} />
        </mesh>
        <mesh position={[0.74, -0.02, 0]}>
          <boxGeometry args={[0.24, 0.32, 0.22]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
      </group>
    ))}
    {withLadder && (
      <group position={[0.55, 1.55, 0.48]} rotation={[-0.18, 0, 0]}>
        <mesh position={[-0.22, 0, 0]}>
          <boxGeometry args={[0.08, 2.9, 0.08]} />
          <meshStandardMaterial color="#8f5834" />
        </mesh>
        <mesh position={[0.22, 0, 0]}>
          <boxGeometry args={[0.08, 2.9, 0.08]} />
          <meshStandardMaterial color="#8f5834" />
        </mesh>
        {[-1.0, -0.5, 0, 0.5, 1.0].map((ry, i) => (
          <mesh key={i} position={[0, ry, 0]}>
            <boxGeometry args={[0.42, 0.06, 0.08]} />
            <meshStandardMaterial color="#a36a42" />
          </mesh>
        ))}
      </group>
    )}
  </group>
);

export const EducationInterior: React.FC<EducationInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const globeRef = useRef<THREE.Mesh>(null);
  const guideSpot = BUILDING_MAP.education.interiorGuideSpot;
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
    const hs = EDUCATION_HOTSPOTS.find((h) => h.id === selectedHotspot);
    return hs ? hs.cameraTarget : [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  useFrame(({ clock }) => {
    if (globeRef.current) {
      globeRef.current.rotation.y = clock.getElapsedTime() * 0.45;
    }
  });

  return (
    <InteriorRoomShell
      floorColor="#a86f46"
      wallColor="#ebd5b7"
      wainscotColor="#784829"
      beamColor="#5e3920"
    >
      <ambientLight intensity={0.45} color="#fff0d9" />
      <pointLight position={[0, 4.15, 0]} intensity={1.85} color="#ffd89e" distance={15} decay={1.6} />

      <HangingLantern pos={[-1.9, 4.5, -0.6]} color="#ffc857" />
      <HangingLantern pos={[1.9, 4.5, -0.6]} color="#ffc857" />

      {/* Ornate Library Runner Rug */}
      <mesh position={[0, 0.02, -0.2]} receiveShadow>
        <boxGeometry args={[2.8, 0.04, 5.6]} />
        <meshStandardMaterial color="#b5445b" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.03, -0.2]} receiveShadow>
        <boxGeometry args={[2.2, 0.04, 5.0]} />
        <meshStandardMaterial color="#f5d99d" roughness={0.95} />
      </mesh>

      {/* Tall Oak Library Bookcases & Rolling Ladder */}
      <BookshelfUnit pos={[-3.3, 0, -3.55]} withLadder />
      <BookshelfUnit pos={[3.3, 0, -3.55]} />
      <BookshelfUnit pos={[-4.45, 0, -2.6]} rotY={Math.PI / 2} />
      <BookshelfUnit pos={[4.45, 0, -2.6]} rotY={-Math.PI / 2} />

      <VoxelPottedPlant pos={[-3.8, 0, 0.9]} />
      <VoxelPottedPlant pos={[4.05, 0, 1.5]} sakura />

      {/* Cozy Reading Armchair near Left Window */}
      <group position={[-3.65, 0, -0.65]} rotation={[0, 0.85, 0]}>
        <mesh position={[0, 0.3, 0]} castShadow>
          <boxGeometry args={[0.85, 0.4, 0.85]} />
          <meshStandardMaterial color="#b5445b" roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.68, -0.32]} castShadow>
          <boxGeometry args={[0.85, 0.68, 0.2]} />
          <meshStandardMaterial color="#913046" roughness={0.9} />
        </mesh>
      </group>

      {/* 1. DEGREE LECTERN & MORTARBOARD CREST (Center) */}
      <InspectableProp
        id="degree"
        position={[0, 0, -1.6]}
        isSelected={selectedHotspot === 'degree'}
        accentHex="#f59e0b"
        onSelect={onSelectHotspot}
        ringRadius={1.0}
      >
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[1.1, 0.16, 0.95]} />
          <meshStandardMaterial color="#5e371d" />
        </mesh>
        <mesh position={[0, 0.7, 0]} castShadow>
          <boxGeometry args={[0.68, 1.24, 0.56]} />
          <meshStandardMaterial color="#754728" />
        </mesh>
        <mesh position={[0, 1.38, 0.06]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[1.12, 0.12, 0.84]} />
          <meshStandardMaterial color="#5e371d" />
        </mesh>
        {/* Illuminated B.Tech Degree Scroll */}
        <mesh position={[-0.12, 1.48, 0.06]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.72, 0.08, 0.58]} />
          <meshStandardMaterial color="#f8ebd0" emissive="#ffd88a" emissiveIntensity={0.28} />
        </mesh>
        {/* Gold Wax Seal */}
        <mesh position={[0.12, 1.53, 0.18]} rotation={[0.25, 0, 0]}>
          <boxGeometry args={[0.16, 0.06, 0.16]} />
          <meshStandardMaterial color="#f59e0b" metalness={0.7} />
        </mesh>
        {/* Voxel Graduation Mortarboard */}
        <group position={[0.38, 1.52, -0.05]} rotation={[0.25, -0.25, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <boxGeometry args={[0.24, 0.12, 0.24]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <boxGeometry args={[0.4, 0.05, 0.4]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0.18, 0.06, 0.18]}>
            <boxGeometry args={[0.04, 0.14, 0.04]} />
            <meshStandardMaterial color="#fbbf24" />
          </mesh>
        </group>
      </InspectableProp>

      {/* 2. ACADEMIC TIMELINE WALL DISPLAY (Back Center Wall) */}
      <InspectableProp
        id="timeline"
        position={[0, 0, -3.82]}
        isSelected={selectedHotspot === 'timeline'}
        accentHex="#fbbf24"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 2.48, 0]}>
          <boxGeometry args={[3.5, 1.56, 0.14]} />
          <meshStandardMaterial color="#4f321e" />
        </mesh>
        <mesh position={[0, 2.48, 0.05]}>
          <boxGeometry args={[3.2, 1.28, 0.06]} />
          <meshStandardMaterial color="#f5e6c8" />
        </mesh>
        <mesh position={[0, 2.48, 0.1]}>
          <boxGeometry args={[2.55, 0.08, 0.05]} />
          <meshStandardMaterial color="#8a5e3b" />
        </mesh>
        {[-1.12, -0.37, 0.37, 1.12].map((nx, idx) => (
          <group key={idx} position={[nx, 2.48, 0.12]}>
            <mesh>
              <boxGeometry args={[0.24, 0.24, 0.08]} />
              <meshStandardMaterial
                color="#fbbf24"
                emissive="#f59e0b"
                emissiveIntensity={idx === 3 ? 1.6 : 0.75}
              />
            </mesh>
            <mesh position={[0, -0.28, 0]}>
              <boxGeometry args={[0.42, 0.14, 0.03]} />
              <meshStandardMaterial color="#704425" />
            </mesh>
          </group>
        ))}
      </InspectableProp>

      {/* 3. OAK STUDY TABLE, GLOBE & INTERACTIVE BOOKS (Right Side) */}
      <InspectableProp
        id="books"
        position={[2.75, 0, -0.4]}
        isSelected={selectedHotspot === 'books'}
        accentHex="#38bdf8"
        onSelect={onSelectHotspot}
        ringRadius={1.3}
      >
        <mesh position={[0, 0.9, 0]} castShadow>
          <boxGeometry args={[2.0, 0.14, 1.25]} />
          <meshStandardMaterial color="#8a5634" />
        </mesh>
        {[
          [-0.84, 0.44, -0.48],
          [0.84, 0.44, -0.48],
          [-0.84, 0.44, 0.48],
          [0.84, 0.44, 0.48],
        ].map(([lx, ly, lz], i) => (
          <mesh key={i} position={[lx, ly, lz]}>
            <boxGeometry args={[0.14, 0.88, 0.14]} />
            <meshStandardMaterial color="#693e23" />
          </mesh>
        ))}
        {/* Wooden Study Chairs */}
        <group position={[0, 0, 0.92]}>
          <mesh position={[0, 0.48, 0]}>
            <boxGeometry args={[0.62, 0.1, 0.56]} />
            <meshStandardMaterial color="#7a4c2d" />
          </mesh>
          <mesh position={[0, 0.82, 0.22]}>
            <boxGeometry args={[0.6, 0.62, 0.08]} />
            <meshStandardMaterial color="#693e23" />
          </mesh>
        </group>

        {/* Stacked Textbooks */}
        <mesh position={[-0.55, 1.04, -0.15]}>
          <boxGeometry args={[0.48, 0.14, 0.36]} />
          <meshStandardMaterial color="#2563eb" />
        </mesh>
        <mesh position={[-0.55, 1.18, -0.15]} rotation={[0, 0.2, 0]}>
          <boxGeometry args={[0.44, 0.14, 0.32]} />
          <meshStandardMaterial color="#e11d48" />
        </mesh>
        {/* Open Illuminated Tome */}
        <mesh position={[0.18, 1.02, 0.18]}>
          <boxGeometry args={[0.66, 0.08, 0.46]} />
          <meshStandardMaterial color="#fff8e8" />
        </mesh>
        {/* Brass Study Globe */}
        <mesh position={[-0.58, 1.04, 0.32]}>
          <boxGeometry args={[0.24, 0.1, 0.24]} />
          <meshStandardMaterial color="#d4a359" metalness={0.75} />
        </mesh>
        <mesh ref={globeRef} position={[-0.58, 1.28, 0.32]}>
          <boxGeometry args={[0.3, 0.3, 0.3]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.4} />
        </mesh>
        {/* Green Banker's Reading Lamp */}
        <mesh position={[0.68, 1.25, -0.35]}>
          <boxGeometry args={[0.1, 0.56, 0.1]} />
          <meshStandardMaterial color="#d4a359" metalness={0.7} />
        </mesh>
        <mesh position={[0.68, 1.56, -0.35]}>
          <boxGeometry args={[0.38, 0.2, 0.26]} />
          <meshStandardMaterial color="#22c55e" emissive="#16a34a" emissiveIntensity={0.95} />
        </mesh>
        <pointLight position={[0.68, 1.4, -0.25]} color="#ffe599" intensity={1.3} distance={4.5} />
      </InspectableProp>

      {/* Guide Avatar inside Library */}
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
