import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BUILDING_MAP } from '../../data/portfolioData';
import { JyoshnaCharacter, CharacterBehaviorMode } from '../JyoshnaCharacter';
import {
  ExitDoorProp,
  InspectableProp,
  InteriorHotspot,
  InteriorRoomShell,
  VoxelPottedPlant,
} from './InteriorShared';

export const PROJECTS_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'ai-chatbot',
    label: '01. AI Chatbot System',
    tagPosition: [-2.8, 2.55, -2.5],
    cameraPosition: [-0.8, 2.3, 0.4],
    cameraTarget: [-2.8, 1.45, -2.5],
    accentHex: '#38bdf8',
  },
  {
    id: 'voice-assistant',
    label: '02. Virtual Voice Assistant',
    tagPosition: [2.8, 2.55, -2.5],
    cameraPosition: [0.8, 2.3, 0.4],
    cameraTarget: [2.8, 1.45, -2.5],
    accentHex: '#c084fc',
  },
  {
    id: 'pneumonia-detection',
    label: '03. Pneumonia Detection',
    tagPosition: [-2.7, 2.45, 0.8],
    cameraPosition: [-0.5, 2.2, 3.4],
    cameraTarget: [-2.7, 1.35, 0.8],
    accentHex: '#34d399',
  },
  {
    id: 'sales-prediction',
    label: '04. Sales Prediction',
    tagPosition: [2.8, 2.45, 0.8],
    cameraPosition: [0.5, 2.2, 3.4],
    cameraTarget: [2.8, 1.35, 0.8],
    accentHex: '#fbbf24',
  },
];

export const PROJECTS_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.55];

interface ProjectsInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

export const ProjectsInterior: React.FC<ProjectsInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const holoGlobeRef = useRef<THREE.Mesh>(null);
  const eqBarsRef = useRef<THREE.Group>(null);
  const centerHoloRef = useRef<THREE.Mesh>(null);

  const guideSpot = BUILDING_MAP.projects.interiorGuideSpot;
  const walkWaypoints = useMemo<[number, number, number][]>(() => {
    if (isExiting) return [guideSpot, [-3.6, 0.04, 2.55]];
    return [[-3.7, 0.04, 2.55], guideSpot];
  }, [guideSpot, isExiting]);

  const guideMode: CharacterBehaviorMode = isSpeaking
    ? 'speak'
    : !selectedHotspot
      ? 'wave'
      : 'idle';

  const faceTarget = useMemo<[number, number, number]>(() => {
    const hs = PROJECTS_HOTSPOTS.find((h) => h.id === selectedHotspot);
    return hs ? hs.cameraTarget : [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (holoGlobeRef.current) {
      holoGlobeRef.current.rotation.y = t * 1.1;
      holoGlobeRef.current.position.y = 1.65 + Math.sin(t * 2.2) * 0.06;
    }
    if (centerHoloRef.current) {
      centerHoloRef.current.rotation.y = -t * 0.6;
      centerHoloRef.current.rotation.x = Math.sin(t * 0.9) * 0.25;
    }
    if (eqBarsRef.current) {
      eqBarsRef.current.children.forEach((bar, idx) => {
        bar.scale.y = 0.5 + Math.abs(Math.sin(t * 4.5 + idx * 0.9)) * 1.25;
      });
    }
  });

  return (
    <InteriorRoomShell
      floorColor="#3e4459"
      wallColor="#d7d2eb"
      wainscotColor="#4d446e"
      beamColor="#594a7a"
      useCobbleFloor
      moteColor="#9ce8ff"
    >
      <ambientLight intensity={0.48} color="#d6e9ff" />
      <pointLight position={[0, 4.1, -0.5]} intensity={1.9} color="#7ce8ff" distance={15} decay={1.6} />

      {/* Tech Lab Floor Strip Conduits */}
      <mesh position={[0, 0.02, -0.8]}>
        <boxGeometry args={[6.2, 0.03, 0.14]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.85} />
      </mesh>
      <mesh position={[0, 0.02, -0.8]}>
        <boxGeometry args={[0.14, 0.03, 4.2]} />
        <meshStandardMaterial color="#c084fc" emissive="#9333ea" emissiveIntensity={0.85} />
      </mesh>

      {/* Glowing Ceiling Strips */}
      <mesh position={[-2.2, 4.68, -0.5]}>
        <boxGeometry args={[0.2, 0.08, 6.2]} />
        <meshStandardMaterial color="#80f2ff" emissive="#22d3ee" emissiveIntensity={1.8} />
      </mesh>
      <mesh position={[2.2, 4.68, -0.5]}>
        <boxGeometry args={[0.2, 0.08, 6.2]} />
        <meshStandardMaterial color="#e5a9ff" emissive="#c084fc" emissiveIntensity={1.6} />
      </mesh>

      {/* Back-Wall Mainframe Server Racks */}
      {[-0.85, 0.85].map((sx, idx) => (
        <group key={idx} position={[sx, 1.55, -3.65]}>
          <mesh castShadow>
            <boxGeometry args={[0.92, 3.0, 0.65]} />
            <meshStandardMaterial color="#2a3044" metalness={0.45} roughness={0.5} />
          </mesh>
          {[0.5, 0, -0.5, -1.0].map((ly, j) => (
            <mesh key={j} position={[0, ly, 0.34]}>
              <boxGeometry args={[0.68, 0.14, 0.04]} />
              <meshStandardMaterial
                color={j % 2 === 0 ? '#38bdf8' : '#c084fc'}
                emissive={j % 2 === 0 ? '#0ea5e9' : '#a855f7'}
                emissiveIntensity={1.5}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Central Lab Holo-Pedestal */}
      <mesh position={[0, 0.45, -1.25]}>
        <boxGeometry args={[1.15, 0.9, 1.15]} />
        <meshStandardMaterial color="#4a5168" metalness={0.4} roughness={0.4} />
      </mesh>
      <mesh ref={centerHoloRef} position={[0, 1.4, -1.25]}>
        <boxGeometry args={[0.45, 0.45, 0.45]} />
        <meshStandardMaterial color="#a5f3fc" emissive="#06b6d4" emissiveIntensity={2.0} />
      </mesh>

      {/* Interactive 3D Project Display Shelf against right wall */}
      <group position={[4.1, 0, -1.2]}>
        {/* Vertical Wooden Frame Posts */}
        {[-0.45, 0.45].map((dx, i) => (
          <mesh key={i} position={[dx, 1.5, 0]} castShadow>
            <boxGeometry args={[0.12, 3.0, 0.55]} />
            <meshStandardMaterial color="#593b25" roughness={0.7} />
          </mesh>
        ))}
        {/* Horizontal Display Shelves (4 levels for 4 projects) */}
        {[0.6, 1.3, 2.0, 2.7].map((sy, j) => (
          <group key={j} position={[0, sy, 0]}>
            <mesh castShadow>
              <boxGeometry args={[1.1, 0.08, 0.55]} />
              <meshStandardMaterial color="#734a2e" roughness={0.6} />
            </mesh>
            {/* Glowing Miniature Artifact Box on Shelf */}
            <mesh position={[0, 0.18, 0]}>
              <boxGeometry args={[0.32, 0.28, 0.32]} />
              <meshStandardMaterial
                color={j === 0 ? '#38bdf8' : j === 1 ? '#c084fc' : j === 2 ? '#34d399' : '#fbbf24'}
                emissive={j === 0 ? '#0284c7' : j === 1 ? '#9333ea' : j === 2 ? '#059669' : '#d97706'}
                emissiveIntensity={0.8}
              />
            </mesh>
          </group>
        ))}
      </group>

      <VoxelPottedPlant pos={[4.15, 0, 2.25]} />

      {/* STATION 01: AI Chatbot System (Back Left) */}
      <InspectableProp
        id="ai-chatbot"
        position={[-2.8, 0, -2.5]}
        isSelected={selectedHotspot === 'ai-chatbot'}
        accentHex="#38bdf8"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[2.05, 1.04, 1.15]} />
          <meshStandardMaterial color="#4c5369" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.18, 0.1, 1.25]} />
          <meshStandardMaterial color="#67708c" />
        </mesh>
        {/* Dual NLP Terminal + Wikipedia Globe Hologram */}
        <mesh position={[-0.45, 1.5, -0.25]}>
          <boxGeometry args={[1.0, 0.68, 0.08]} />
          <meshStandardMaterial color="#252b3b" />
        </mesh>
        <mesh position={[-0.45, 1.5, -0.2]}>
          <boxGeometry args={[0.88, 0.56, 0.04]} />
          <meshStandardMaterial color="#70efff" emissive="#0ea5e9" emissiveIntensity={1.7} />
        </mesh>
        <mesh position={[0.48, 1.22, 0]}>
          <boxGeometry args={[0.38, 0.16, 0.38]} />
          <meshStandardMaterial color="#38bdf8" metalness={0.5} />
        </mesh>
        <mesh ref={holoGlobeRef} position={[0.48, 1.65, 0]}>
          <boxGeometry args={[0.44, 0.44, 0.44]} />
          <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={1.8} />
        </mesh>
      </InspectableProp>

      {/* STATION 02: Virtual Voice Assistant (Back Right) */}
      <InspectableProp
        id="voice-assistant"
        position={[2.8, 0, -2.5]}
        isSelected={selectedHotspot === 'voice-assistant'}
        accentHex="#c084fc"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[2.05, 1.04, 1.15]} />
          <meshStandardMaterial color="#4c5369" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.18, 0.1, 1.25]} />
          <meshStandardMaterial color="#67708c" />
        </mesh>
        {/* 7-Band Audio Equalizer Waveform */}
        <group ref={eqBarsRef} position={[0, 1.44, -0.24]}>
          {[-0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6].map((bx, i) => (
            <mesh key={i} position={[bx, 0, 0]}>
              <boxGeometry args={[0.12, 0.46, 0.1]} />
              <meshStandardMaterial color="#d8b4fe" emissive="#a855f7" emissiveIntensity={1.9} />
            </mesh>
          ))}
        </group>
        {/* Condenser Mic Stand & Speaker */}
        <mesh position={[-0.35, 1.2, 0.28]}>
          <boxGeometry args={[0.1, 0.26, 0.1]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.6} />
        </mesh>
        <mesh position={[-0.35, 1.38, 0.28]}>
          <boxGeometry args={[0.2, 0.24, 0.18]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        <mesh position={[0.48, 1.28, 0.24]}>
          <boxGeometry args={[0.42, 0.34, 0.28]} />
          <meshStandardMaterial color="#2f3547" />
        </mesh>
      </InspectableProp>

      {/* STATION 03: Pneumonia Detection System (Front Left) */}
      <InspectableProp
        id="pneumonia-detection"
        position={[-2.7, 0, 0.8]}
        isSelected={selectedHotspot === 'pneumonia-detection'}
        accentHex="#34d399"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[2.05, 1.04, 1.08]} />
          <meshStandardMaterial color="#4c5369" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.18, 0.1, 1.18]} />
          <meshStandardMaterial color="#67708c" />
        </mesh>
        {/* Illuminated X-Ray Viewing Box */}
        <mesh position={[-0.18, 1.58, -0.2]}>
          <boxGeometry args={[1.38, 0.9, 0.1]} />
          <meshStandardMaterial color="#1e293b" />
        </mesh>
        <mesh position={[-0.18, 1.58, -0.14]}>
          <boxGeometry args={[1.2, 0.74, 0.04]} />
          <meshStandardMaterial color="#a7f3d0" emissive="#10b981" emissiveIntensity={1.45} />
        </mesh>
        <mesh position={[-0.4, 1.58, -0.1]}>
          <boxGeometry args={[0.28, 0.44, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.04, 1.58, -0.1]}>
          <boxGeometry args={[0.28, 0.44, 0.04]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Voxel Lab Microscope */}
        <mesh position={[0.72, 1.28, 0.2]}>
          <boxGeometry args={[0.22, 0.36, 0.24]} />
          <meshStandardMaterial color="#e2e8f0" metalness={0.4} />
        </mesh>
      </InspectableProp>

      {/* STATION 04: Sales Prediction System (Front Right) */}
      <InspectableProp
        id="sales-prediction"
        position={[2.8, 0, 0.8]}
        isSelected={selectedHotspot === 'sales-prediction'}
        accentHex="#fbbf24"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[2.05, 1.04, 1.08]} />
          <meshStandardMaterial color="#4c5369" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.18, 0.1, 1.18]} />
          <meshStandardMaterial color="#67708c" />
        </mesh>
        {/* 3D Voxel 30-Day Apparel Category Forecast Bars (Men, Women, Kids) */}
        <mesh position={[-0.55, 1.38, 0]}>
          <boxGeometry args={[0.28, 0.58, 0.28]} />
          <meshStandardMaterial color="#60a5fa" emissive="#3b82f6" emissiveIntensity={1.15} />
        </mesh>
        <mesh position={[0, 1.54, 0]}>
          <boxGeometry args={[0.28, 0.9, 0.28]} />
          <meshStandardMaterial color="#f472b6" emissive="#ec4899" emissiveIntensity={1.25} />
        </mesh>
        <mesh position={[0.55, 1.46, 0]}>
          <boxGeometry args={[0.28, 0.74, 0.28]} />
          <meshStandardMaterial color="#fcd34d" emissive="#f59e0b" emissiveIntensity={1.2} />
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
        position={[-4.55, 0, 2.55]}
        rotationY={Math.PI / 2}
        forceOpen={isExiting}
        onExit={onExit}
      />
    </InteriorRoomShell>
  );
};
