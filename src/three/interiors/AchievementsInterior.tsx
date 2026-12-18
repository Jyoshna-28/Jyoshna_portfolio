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

export const ACHIEVEMENTS_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'leadership',
    label: 'Leadership Trophy',
    tagPosition: [0, 2.85, -2.1],
    cameraPosition: [0, 2.45, 1.3],
    cameraTarget: [0, 1.55, -2.1],
    accentHex: '#facc15',
  },
  {
    id: 'cert-java',
    label: 'Java Programming (edX)',
    tagPosition: [-3.1, 2.25, -2.2],
    cameraPosition: [-0.9, 2.2, 0.8],
    cameraTarget: [-3.1, 1.35, -2.2],
    accentHex: '#60a5fa',
  },
  {
    id: 'cert-aws',
    label: 'AWS Cloud Practitioner',
    tagPosition: [3.1, 2.25, -2.2],
    cameraPosition: [0.9, 2.2, 0.8],
    cameraTarget: [3.1, 1.35, -2.2],
    accentHex: '#fb923c',
  },
  {
    id: 'cert-ml',
    label: 'Machine Learning Cert',
    tagPosition: [-2.6, 2.1, 0.6],
    cameraPosition: [-0.5, 2.1, 3.3],
    cameraTarget: [-2.6, 1.25, 0.6],
    accentHex: '#c084fc',
  },
  {
    id: 'cert-python',
    label: 'Python for Data Science',
    tagPosition: [2.6, 2.1, 0.6],
    cameraPosition: [0.5, 2.1, 3.3],
    cameraTarget: [2.6, 1.25, 0.6],
    accentHex: '#34d399',
  },
];

export const ACHIEVEMENTS_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.35];

interface AchievementsInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

const CertPedestal: React.FC<{
  id: string;
  pos: [number, number, number];
  plaqueColor: string;
  isSelected: boolean;
  onSelect: (id: string) => void;
}> = ({ id, pos, plaqueColor, isSelected, onSelect }) => (
  <InspectableProp
    id={id}
    position={pos}
    isSelected={isSelected}
    accentHex={plaqueColor}
    onSelect={onSelect}
    ringRadius={0.88}
  >
    <mesh position={[0, 0.08, 0]}>
      <boxGeometry args={[1.1, 0.16, 1.1]} />
      <meshStandardMaterial color="#666b7d" />
    </mesh>
    <mesh position={[0, 0.56, 0]} castShadow>
      <boxGeometry args={[0.88, 0.96, 0.88]} />
      <meshStandardMaterial color="#7d8294" />
    </mesh>
    <mesh position={[0, 1.08, 0]}>
      <boxGeometry args={[1.05, 0.12, 1.05]} />
      <meshStandardMaterial color="#a6acb8" />
    </mesh>
    {/* Framed Certificate Plaque */}
    <mesh position={[0, 1.52, 0]} rotation={[-0.2, 0, 0]}>
      <boxGeometry args={[0.88, 0.66, 0.1]} />
      <meshStandardMaterial color="#6e4429" />
    </mesh>
    <mesh position={[0, 1.52, 0.04]} rotation={[-0.2, 0, 0]}>
      <boxGeometry args={[0.72, 0.52, 0.06]} />
      <meshStandardMaterial color="#f8edd2" emissive={plaqueColor} emissiveIntensity={0.28} />
    </mesh>
    <mesh position={[0.2, 1.4, 0.08]} rotation={[-0.2, 0, 0]}>
      <boxGeometry args={[0.16, 0.16, 0.04]} />
      <meshStandardMaterial color={plaqueColor} emissive={plaqueColor} emissiveIntensity={0.85} />
    </mesh>
  </InspectableProp>
);

export const AchievementsInterior: React.FC<AchievementsInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const trophyRef = useRef<THREE.Group>(null);
  const guideSpot = BUILDING_MAP.achievements.interiorGuideSpot;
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
    const hs = ACHIEVEMENTS_HOTSPOTS.find((h) => h.id === selectedHotspot);
    return hs ? hs.cameraTarget : [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  useFrame(({ clock }) => {
    if (trophyRef.current) {
      trophyRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.7) * 0.25;
    }
  });

  return (
    <InteriorRoomShell
      floorColor="#8e94a6"
      wallColor="#eddde9"
      wainscotColor="#683b6e"
      beamColor="#6b3770"
      useCobbleFloor
      moteColor="#ffe299"
    >
      <ambientLight intensity={0.48} color="#f9e6ff" />
      <pointLight position={[0, 4.15, -0.5]} intensity={1.9} color="#ffe399" distance={15} decay={1.6} />

      <HangingLantern pos={[-1.9, 4.5, -0.8]} color="#ffd54f" />
      <HangingLantern pos={[1.9, 4.5, -0.8]} color="#ffd54f" />

      {/* Royal Purple & Gold Carpet Runner */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[2.5, 0.04, 5.8]} />
        <meshStandardMaterial color="#6f36bc" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[2.0, 0.04, 5.3]} />
        <meshStandardMaterial color="#fbbf24" roughness={0.8} />
      </mesh>

      {/* Hanging Jignasa Club Heraldic Banners on Back Wall */}
      {[-1.5, 1.5].map((bx, idx) => (
        <group key={idx} position={[bx, 2.55, -3.84]}>
          <mesh position={[0, 1.0, 0]}>
            <boxGeometry args={[0.98, 0.1, 0.1]} />
            <meshStandardMaterial color="#d4a359" metalness={0.7} />
          </mesh>
          <mesh>
            <boxGeometry args={[0.82, 1.95, 0.08]} />
            <meshStandardMaterial color="#6f36bc" />
          </mesh>
          <mesh position={[0, 0.22, 0.05]}>
            <boxGeometry args={[0.36, 0.46, 0.04]} />
            <meshStandardMaterial color="#ffd747" emissive="#f59e0b" emissiveIntensity={0.85} />
          </mesh>
        </group>
      ))}

      <VoxelPottedPlant pos={[-4.05, 0, -3.25]} sakura />
      <VoxelPottedPlant pos={[4.05, 0, -3.25]} sakura />

      {/* 1. LEADERSHIP GOLDEN CHALICE TROPHY ON DAIS (Center Back) */}
      <InspectableProp
        id="leadership"
        position={[0, 0, -2.1]}
        isSelected={selectedHotspot === 'leadership'}
        accentHex="#facc15"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 0.2, 0]} receiveShadow>
          <boxGeometry args={[2.15, 0.4, 1.65]} />
          <meshStandardMaterial color="#767b8c" />
        </mesh>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[1.05, 0.75, 1.05]} />
          <meshStandardMaterial color="#969cad" />
        </mesh>
        <group ref={trophyRef} position={[0, 1.48, 0]}>
          {/* Stepped Pedestal Base */}
          <mesh position={[0, -0.32, 0]}>
            <boxGeometry args={[0.52, 0.14, 0.52]} />
            <meshStandardMaterial color="#8f5834" />
          </mesh>
          {/* Chalice Stem */}
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.24, 0.3, 0.24]} />
            <meshStandardMaterial color="#ffd747" metalness={0.78} roughness={0.2} />
          </mesh>
          {/* Cup Bowl */}
          <mesh position={[0, 0.16, 0]}>
            <boxGeometry args={[0.64, 0.46, 0.46]} />
            <meshStandardMaterial
              color="#ffe266"
              emissive="#ffb700"
              emissiveIntensity={0.95}
              metalness={0.8}
              roughness={0.18}
            />
          </mesh>
          {/* Left & Right Trophy Handles */}
          <mesh position={[-0.4, 0.2, 0]}>
            <boxGeometry args={[0.16, 0.32, 0.12]} />
            <meshStandardMaterial color="#ffd747" metalness={0.8} roughness={0.2} />
          </mesh>
          <mesh position={[0.4, 0.2, 0]}>
            <boxGeometry args={[0.16, 0.32, 0.12]} />
            <meshStandardMaterial color="#ffd747" metalness={0.8} roughness={0.2} />
          </mesh>
        </group>
      </InspectableProp>

      {/* 4 CERTIFICATION PEDESTALS */}
      <CertPedestal
        id="cert-java"
        pos={[-3.1, 0, -2.2]}
        plaqueColor="#60a5fa"
        isSelected={selectedHotspot === 'cert-java'}
        onSelect={onSelectHotspot}
      />
      <CertPedestal
        id="cert-aws"
        pos={[3.1, 0, -2.2]}
        plaqueColor="#fb923c"
        isSelected={selectedHotspot === 'cert-aws'}
        onSelect={onSelectHotspot}
      />
      <CertPedestal
        id="cert-ml"
        pos={[-2.6, 0, 0.6]}
        plaqueColor="#c084fc"
        isSelected={selectedHotspot === 'cert-ml'}
        onSelect={onSelectHotspot}
      />
      <CertPedestal
        id="cert-python"
        pos={[2.6, 0, 0.6]}
        plaqueColor="#34d399"
        isSelected={selectedHotspot === 'cert-python'}
        onSelect={onSelectHotspot}
      />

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
