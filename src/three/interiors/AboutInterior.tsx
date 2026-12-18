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

export const ABOUT_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'portrait',
    label: 'Framed Profile',
    tagPosition: [0, 3.45, -3.6],
    cameraPosition: [0, 2.5, -0.2],
    cameraTarget: [0, 2.35, -3.85],
    accentHex: '#f472b6',
  },
  {
    id: 'fireplace',
    label: 'Cozy Hearth',
    tagPosition: [-3.7, 2.65, -2.5],
    cameraPosition: [-0.9, 2.05, 0.2],
    cameraTarget: [-3.9, 1.35, -2.5],
    accentHex: '#fb923c',
  },
  {
    id: 'desk',
    label: 'Writing Desk',
    tagPosition: [3.05, 2.45, -2.2],
    cameraPosition: [0.85, 2.25, 0.85],
    cameraTarget: [3.1, 1.25, -2.25],
    accentHex: '#38bdf8',
  },
  {
    id: 'cabinet',
    label: 'Trophy Cabinet',
    tagPosition: [-3.5, 2.45, 0.0],
    cameraPosition: [-1.2, 2.2, 1.8],
    cameraTarget: [-3.5, 1.5, 0.0],
    accentHex: '#fbbf24',
  },
  {
    id: 'character',
    label: 'Meet Jyoshna',
    tagPosition: [-1.45, 2.45, -0.15],
    cameraPosition: [0.25, 2.15, 2.85],
    cameraTarget: [-1.45, 1.3, -0.15],
    accentHex: '#f472b6',
  },
];

export const ABOUT_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.35];

interface AboutInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

export const AboutInterior: React.FC<AboutInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const flameRef = useRef<THREE.Group>(null);
  const fireLightRef = useRef<THREE.PointLight>(null);
  const steamRef = useRef<THREE.Group>(null);

  const guideSpot = BUILDING_MAP.about.interiorGuideSpot;
  const walkWaypoints = useMemo<[number, number, number][]>(() => {
    if (isExiting) return [guideSpot, [-3.6, 0.04, 2.35]];
    return [[-3.7, 0.04, 2.35], guideSpot];
  }, [guideSpot, isExiting]);

  const guideMode: CharacterBehaviorMode = isSpeaking
    ? 'speak'
    : selectedHotspot === 'character' || !selectedHotspot
      ? 'wave'
      : 'idle';

  const faceTarget = useMemo<[number, number, number]>(() => {
    const hs = ABOUT_HOTSPOTS.find((h) => h.id === selectedHotspot);
    if (hs && hs.id !== 'character') return hs.cameraTarget;
    return [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (flameRef.current) {
      flameRef.current.children.forEach((f, idx) => {
        f.scale.y = 0.78 + Math.sin(t * 9.5 + idx * 2.1) * 0.32;
      });
    }
    if (fireLightRef.current) {
      fireLightRef.current.intensity = 2.6 + Math.sin(t * 8.2) * 0.38;
    }
    if (steamRef.current) {
      steamRef.current.children.forEach((s, idx) => {
        const cycle = (t * 0.65 + idx * 0.33) % 1;
        s.position.y = cycle * 0.38;
        s.position.x = Math.sin(t * 2 + idx) * 0.04;
        s.scale.setScalar(0.06 + cycle * 0.03);
      });
    }
  });

  return (
    <InteriorRoomShell
      floorColor="#b87e52"
      wallColor="#f5e6d2"
      wainscotColor="#8c5938"
      beamColor="#6e4226"
    >
      <ambientLight intensity={0.46} color="#f8e3f4" />
      <pointLight position={[0, 4.15, 0.1]} intensity={1.75} color="#ffe0ad" distance={15} decay={1.6} />

      {/* Hanging Chandelier Lantern */}
      <HangingLantern pos={[0, 4.5, -0.3]} color="#ffbe55" />

      {/* Layered Braided Pastel Rug in Center */}
      <mesh position={[0, 0.02, 0.15]} receiveShadow>
        <boxGeometry args={[4.8, 0.04, 3.5]} />
        <meshStandardMaterial color="#e879b0" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.03, 0.15]} receiveShadow>
        <boxGeometry args={[4.1, 0.04, 2.8]} />
        <meshStandardMaterial color="#f7d09c" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.04, 0.15]} receiveShadow>
        <boxGeometry args={[3.3, 0.04, 2.1]} />
        <meshStandardMaterial color="#fff1dc" roughness={0.95} />
      </mesh>

      {/* Cozy Corner Bookshelf & Trailing Vine (Back-Left between Fireplace & Portrait) */}
      <group position={[-2.15, 0, -3.55]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[1.25, 2.9, 0.55]} />
          <meshStandardMaterial color="#704427" roughness={0.85} />
        </mesh>
        {[0.55, 1.25, 1.95, 2.6].map((by, idx) => (
          <group key={idx} position={[0, by, 0.22]}>
            <mesh position={[-0.32, 0, 0]}>
              <boxGeometry args={[0.38, 0.34, 0.18]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#f472b6' : '#38bdf8'} />
            </mesh>
            <mesh position={[0.2, 0.02, 0]}>
              <boxGeometry args={[0.42, 0.38, 0.18]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#fbbf24' : '#34d399'} />
            </mesh>
          </group>
        ))}
        {/* Potted trailing ivy on shelf top */}
        <mesh position={[0.25, 3.05, 0]}>
          <boxGeometry args={[0.32, 0.28, 0.32]} />
          <meshStandardMaterial color="#c46e48" />
        </mesh>
        <mesh position={[0.25, 3.24, 0.08]}>
          <boxGeometry args={[0.5, 0.24, 0.44]} />
          <meshStandardMaterial color="#67b346" />
        </mesh>
      </group>

      {/* 3D Photo Gallery & Achievement Trophy Cabinet against Left Wall */}
      <group position={[-4.1, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 1.45, 0]} castShadow>
          <boxGeometry args={[2.2, 2.9, 0.48]} />
          <meshStandardMaterial color="#5c361e" roughness={0.75} />
        </mesh>
        {/* Glass Cabinet Shelves with Trophy Cups & Framed Achievement Photos */}
        {[0.8, 1.5, 2.2].map((sy, j) => (
          <group key={j} position={[0, sy, 0]}>
            <mesh castShadow>
              <boxGeometry args={[2.0, 0.06, 0.42]} />
              <meshStandardMaterial color="#784f33" roughness={0.6} />
            </mesh>
            {/* Miniature Trophy / Photo Frame on Shelf */}
            <mesh position={[-0.5, 0.18, 0]}>
              <boxGeometry args={[0.28, 0.32, 0.28]} />
              <meshStandardMaterial
                color={j === 0 ? '#ffd700' : j === 1 ? '#c084fc' : '#38bdf8'}
                metalness={0.7}
                roughness={0.2}
              />
            </mesh>
            <mesh position={[0.5, 0.2, 0]}>
              <boxGeometry args={[0.32, 0.36, 0.08]} />
              <meshStandardMaterial color="#d4af37" metalness={0.5} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Window Bench Cushion & Potted Sakura Sapling beside Right Window */}
      <group position={[4.3, 0, -0.5]}>
        <mesh position={[0, 0.36, 0]} castShadow>
          <boxGeometry args={[0.92, 0.72, 2.1]} />
          <meshStandardMaterial color="#784b2c" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.78, 0]}>
          <boxGeometry args={[0.84, 0.14, 1.95]} />
          <meshStandardMaterial color="#f59fc8" roughness={0.95} />
        </mesh>
        <mesh position={[0.18, 0.96, -0.68]} rotation={[0, 0, -0.25]}>
          <boxGeometry args={[0.3, 0.36, 0.38]} />
          <meshStandardMaterial color="#fff3df" roughness={0.95} />
        </mesh>
      </group>
      <VoxelPottedPlant pos={[4.15, 0, 1.35]} sakura scale={1.1} />
      <VoxelPottedPlant pos={[-2.95, 0, 3.55]} scale={0.95} />

      {/* 1. FRAMED PROFILE PORTRAIT GALLERY (Center Back Wall) */}
      <InspectableProp
        id="portrait"
        position={[0, 0, -3.86]}
        isSelected={selectedHotspot === 'portrait'}
        accentHex="#f472b6"
        onSelect={onSelectHotspot}
        ringRadius={1.05}
      >
        {/* Outer Timber Frame */}
        <mesh position={[0, 2.45, 0]} castShadow>
          <boxGeometry args={[2.1, 1.9, 0.14]} />
          <meshStandardMaterial color="#633a20" roughness={0.82} />
        </mesh>
        {/* Gold Inner Fillet */}
        <mesh position={[0, 2.45, 0.04]}>
          <boxGeometry args={[1.82, 1.62, 0.08]} />
          <meshStandardMaterial color="#e6b85c" metalness={0.55} roughness={0.35} />
        </mesh>
        {/* Cream Passe-Partout Backing */}
        <mesh position={[0, 2.45, 0.07]}>
          <boxGeometry args={[1.64, 1.44, 0.04]} />
          <meshStandardMaterial color="#fae8f2" />
        </mesh>
        {/* Detailed Voxel Portrait of Jyoshna */}
        <mesh position={[0, 2.48, 0.095]}>
          <boxGeometry args={[0.68, 0.92, 0.04]} />
          <meshStandardMaterial color="#3b2318" />
        </mesh>
        <mesh position={[0, 2.54, 0.115]}>
          <boxGeometry args={[0.48, 0.46, 0.04]} />
          <meshStandardMaterial color="#f5c5a8" />
        </mesh>
        <mesh position={[0, 2.75, 0.12]}>
          <boxGeometry args={[0.52, 0.16, 0.04]} />
          <meshStandardMaterial color="#3b2318" />
        </mesh>
        <mesh position={[-0.1, 2.55, 0.138]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#1f1410" />
        </mesh>
        <mesh position={[0.1, 2.55, 0.138]}>
          <boxGeometry args={[0.07, 0.09, 0.02]} />
          <meshStandardMaterial color="#1f1410" />
        </mesh>
        <mesh position={[0, 2.15, 0.115]}>
          <boxGeometry args={[0.52, 0.34, 0.04]} />
          <meshStandardMaterial color="#e85bb2" />
        </mesh>
        {/* Brass Picture Light above Frame */}
        <mesh position={[0, 3.5, 0.16]}>
          <boxGeometry args={[0.68, 0.1, 0.18]} />
          <meshStandardMaterial color="#ffd54f" emissive="#ffb733" emissiveIntensity={0.9} metalness={0.65} />
        </mesh>
        {/* Mantle Console Table under Portrait */}
        <mesh position={[0, 0.72, 0.32]} castShadow>
          <boxGeometry args={[2.15, 0.12, 0.65]} />
          <meshStandardMaterial color="#78492b" roughness={0.82} />
        </mesh>
        <mesh position={[-0.85, 0.36, 0.32]}>
          <boxGeometry args={[0.14, 0.72, 0.52]} />
          <meshStandardMaterial color="#61381e" />
        </mesh>
        <mesh position={[0.85, 0.36, 0.32]}>
          <boxGeometry args={[0.14, 0.72, 0.52]} />
          <meshStandardMaterial color="#61381e" />
        </mesh>
        <mesh position={[-0.45, 0.92, 0.32]}>
          <boxGeometry args={[0.24, 0.28, 0.24]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        <mesh position={[0.5, 0.88, 0.32]}>
          <boxGeometry args={[0.42, 0.2, 0.32]} />
          <meshStandardMaterial color="#f6e7cb" />
        </mesh>
      </InspectableProp>

      {/* 2. STONE HEARTH, FIREPLACE & ARMCHAIR (Back-Left Corner) */}
      <InspectableProp
        id="fireplace"
        position={[-3.95, 0, -2.55]}
        isSelected={selectedHotspot === 'fireplace'}
        accentHex="#fb923c"
        onSelect={onSelectHotspot}
        ringRadius={1.3}
      >
        {/* Stone Hearth Base & Chimney Breast */}
        <mesh position={[0.25, 0.1, 0]} receiveShadow>
          <boxGeometry args={[1.65, 0.2, 2.55]} />
          <meshStandardMaterial color="#7a7f91" roughness={0.85} />
        </mesh>
        <mesh position={[0, 1.3, 0]} castShadow>
          <boxGeometry args={[1.3, 2.6, 2.2]} />
          <meshStandardMaterial color="#878d9e" roughness={0.86} />
        </mesh>
        <mesh position={[-0.1, 3.6, 0]} castShadow>
          <boxGeometry args={[0.95, 2.2, 1.35]} />
          <meshStandardMaterial color="#7a7f91" roughness={0.88} />
        </mesh>
        {/* Oak Mantel Shelf & Decor */}
        <mesh position={[0.16, 1.72, 0]} castShadow>
          <boxGeometry args={[1.45, 0.16, 2.45]} />
          <meshStandardMaterial color="#6e4226" roughness={0.8} />
        </mesh>
        <mesh position={[0.25, 1.98, 0]}>
          <boxGeometry args={[0.26, 0.34, 0.42]} />
          <meshStandardMaterial color="#4f321e" />
        </mesh>
        <mesh position={[0.38, 1.98, 0]}>
          <boxGeometry args={[0.04, 0.2, 0.2]} />
          <meshStandardMaterial color="#fff3d1" />
        </mesh>
        <mesh position={[0.22, 1.95, -0.78]}>
          <boxGeometry args={[0.16, 0.3, 0.16]} />
          <meshStandardMaterial color="#ffe499" emissive="#ffaa22" emissiveIntensity={1.5} />
        </mesh>
        <mesh position={[0.22, 1.95, 0.78]}>
          <boxGeometry args={[0.16, 0.3, 0.16]} />
          <meshStandardMaterial color="#ffe499" emissive="#ffaa22" emissiveIntensity={1.5} />
        </mesh>

        {/* Firebox Cavern & Birch Logs */}
        <mesh position={[0.45, 0.7, 0]}>
          <boxGeometry args={[0.5, 0.98, 1.24]} />
          <meshStandardMaterial color="#231c26" roughness={0.95} />
        </mesh>
        <mesh position={[0.48, 0.34, 0]}>
          <boxGeometry args={[0.34, 0.2, 0.88]} />
          <meshStandardMaterial color="#4f2d1b" />
        </mesh>
        {/* Flickering 4-Tongue Voxel Flames */}
        <group ref={flameRef} position={[0.5, 0.56, 0]}>
          <mesh position={[0, 0.15, -0.22]}>
            <boxGeometry args={[0.24, 0.44, 0.24]} />
            <meshStandardMaterial color="#ff9e38" emissive="#ff5e14" emissiveIntensity={2.5} />
          </mesh>
          <mesh position={[0.05, 0.22, 0.02]}>
            <boxGeometry args={[0.28, 0.56, 0.28]} />
            <meshStandardMaterial color="#ffd154" emissive="#ff7a14" emissiveIntensity={2.7} />
          </mesh>
          <mesh position={[-0.02, 0.14, 0.26]}>
            <boxGeometry args={[0.22, 0.38, 0.22]} />
            <meshStandardMaterial color="#ff7326" emissive="#ea420a" emissiveIntensity={2.3} />
          </mesh>
        </group>
        <pointLight ref={fireLightRef} position={[1.15, 0.85, 0]} color="#ff8e36" intensity={2.6} distance={8} decay={2} />

        {/* Cozy Fireside Armchair */}
        <group position={[1.55, 0, 1.05]} rotation={[0, -0.65, 0]}>
          <mesh position={[0, 0.32, 0]} castShadow>
            <boxGeometry args={[0.92, 0.44, 0.88]} />
            <meshStandardMaterial color="#e074a6" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.72, -0.34]} castShadow>
            <boxGeometry args={[0.92, 0.72, 0.2]} />
            <meshStandardMaterial color="#cc5e92" roughness={0.9} />
          </mesh>
          <mesh position={[-0.38, 0.54, 0]} castShadow>
            <boxGeometry args={[0.16, 0.38, 0.84]} />
            <meshStandardMaterial color="#cc5e92" roughness={0.9} />
          </mesh>
          <mesh position={[0.38, 0.54, 0]} castShadow>
            <boxGeometry args={[0.16, 0.38, 0.84]} />
            <meshStandardMaterial color="#cc5e92" roughness={0.9} />
          </mesh>
        </group>
      </InspectableProp>

      {/* 3. WRITER'S & DEVELOPER'S OAK DESK (Back-Right) */}
      <InspectableProp
        id="desk"
        position={[3.05, 0, -2.25]}
        isSelected={selectedHotspot === 'desk'}
        accentHex="#38bdf8"
        onSelect={onSelectHotspot}
        ringRadius={1.3}
      >
        {/* Tabletop & Side Drawer Pedestals */}
        <mesh position={[0, 0.94, 0]} castShadow>
          <boxGeometry args={[2.1, 0.14, 1.15]} />
          <meshStandardMaterial color="#8f5834" roughness={0.78} />
        </mesh>
        <mesh position={[-0.78, 0.45, 0]} castShadow>
          <boxGeometry args={[0.48, 0.9, 1.0]} />
          <meshStandardMaterial color="#704224" roughness={0.85} />
        </mesh>
        <mesh position={[0.78, 0.45, 0]} castShadow>
          <boxGeometry args={[0.48, 0.9, 1.0]} />
          <meshStandardMaterial color="#704224" roughness={0.85} />
        </mesh>
        {/* Brass drawer pulls */}
        <mesh position={[-0.78, 0.65, 0.52]}>
          <boxGeometry args={[0.18, 0.05, 0.04]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.8} />
        </mesh>
        <mesh position={[0.78, 0.65, 0.52]}>
          <boxGeometry args={[0.18, 0.05, 0.04]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.8} />
        </mesh>

        {/* Wooden Chair & Cushion */}
        <group position={[0, 0, 0.85]} rotation={[0, -0.18, 0]}>
          <mesh position={[0, 0.48, 0]} castShadow>
            <boxGeometry args={[0.64, 0.12, 0.6]} />
            <meshStandardMaterial color="#7a4c2d" />
          </mesh>
          <mesh position={[0, 0.56, 0]}>
            <boxGeometry args={[0.56, 0.06, 0.52]} />
            <meshStandardMaterial color="#f472b6" />
          </mesh>
          <mesh position={[0, 0.84, 0.24]}>
            <boxGeometry args={[0.62, 0.64, 0.1]} />
            <meshStandardMaterial color="#6e4226" />
          </mesh>
          {[
            [-0.24, 0.22, -0.22],
            [0.24, 0.22, -0.22],
            [-0.24, 0.22, 0.22],
            [0.24, 0.22, 0.22],
          ].map(([lx, ly, lz], idx) => (
            <mesh key={idx} position={[lx, ly, lz]}>
              <boxGeometry args={[0.1, 0.44, 0.1]} />
              <meshStandardMaterial color="#59331a" />
            </mesh>
          ))}
        </group>

        {/* Developer Laptop & Glowing Code Screen */}
        <mesh position={[-0.08, 1.05, 0.06]}>
          <boxGeometry args={[0.78, 0.06, 0.52]} />
          <meshStandardMaterial color="#2f364a" roughness={0.5} metalness={0.3} />
        </mesh>
        <mesh position={[-0.08, 1.32, -0.18]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.78, 0.52, 0.06]} />
          <meshStandardMaterial color="#1f2536" />
        </mesh>
        <mesh position={[-0.08, 1.32, -0.14]} rotation={[-0.18, 0, 0]}>
          <boxGeometry args={[0.68, 0.42, 0.03]} />
          <meshStandardMaterial color="#6ee7ff" emissive="#22d3ee" emissiveIntensity={1.25} />
        </mesh>

        {/* Open Notebook Stack & Steaming Tea Mug */}
        <mesh position={[-0.68, 1.06, 0.12]}>
          <boxGeometry args={[0.38, 0.1, 0.3]} />
          <meshStandardMaterial color="#fff7e6" />
        </mesh>
        <mesh position={[-0.68, 1.15, 0.12]} rotation={[0, 0.22, 0]}>
          <boxGeometry args={[0.34, 0.08, 0.28]} />
          <meshStandardMaterial color="#f472b6" />
        </mesh>
        <mesh position={[0.52, 1.1, 0.18]}>
          <boxGeometry args={[0.18, 0.2, 0.18]} />
          <meshStandardMaterial color="#fff0f5" />
        </mesh>
        <group ref={steamRef} position={[0.52, 1.24, 0.18]}>
          {[0, 1, 2].map((idx) => (
            <mesh key={idx}>
              <boxGeometry args={[1, 1, 1]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.55} />
            </mesh>
          ))}
        </group>

        {/* Brass Desk Lamp */}
        <mesh position={[0.72, 1.28, -0.24]}>
          <boxGeometry args={[0.1, 0.54, 0.1]} />
          <meshStandardMaterial color="#d4a359" metalness={0.75} roughness={0.25} />
        </mesh>
        <mesh position={[0.64, 1.56, -0.18]}>
          <boxGeometry args={[0.34, 0.2, 0.28]} />
          <meshStandardMaterial color="#ffd76a" emissive="#ffaa22" emissiveIntensity={1.2} />
        </mesh>
        <pointLight position={[0.64, 1.45, -0.1]} color="#ffda8f" intensity={1.15} distance={4} />
      </InspectableProp>

      {/* 4. LIVING JYOSHNA GUIDE INSIDE COTTAGE */}
      <InspectableProp
        id="character"
        position={[0, 0, 0]}
        isSelected={selectedHotspot === 'character'}
        accentHex="#f472b6"
        onSelect={() => {
          onSelectHotspot('character');
          onClickGuide();
        }}
        ringRadius={0.01}
      >
        <JyoshnaCharacter
          walkWaypoints={walkWaypoints}
          walkSpeed={3.4}
          mode={guideMode}
          faceTarget={faceTarget}
          onClickCharacter={() => {
            onSelectHotspot('character');
            onClickGuide();
          }}
        />
      </InspectableProp>

      <ExitDoorProp
        position={[-4.55, 0, 2.35]}
        rotationY={Math.PI / 2}
        forceOpen={isExiting}
        onExit={onExit}
      />
    </InteriorRoomShell>
  );
};
