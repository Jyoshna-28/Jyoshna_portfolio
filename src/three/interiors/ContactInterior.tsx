import React, { useMemo } from 'react';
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

export const CONTACT_HOTSPOTS: InteriorHotspot[] = [
  {
    id: 'email',
    label: 'Email Letter Desk',
    tagPosition: [0, 2.25, -1.3],
    cameraPosition: [0.3, 2.3, 1.8],
    cameraTarget: [0, 1.25, -1.3],
    accentHex: '#fb7185',
  },
  {
    id: 'noticeboard',
    label: 'Contact Noticeboard',
    tagPosition: [0, 3.45, -3.65],
    cameraPosition: [0, 2.6, -0.2],
    cameraTarget: [0, 2.45, -3.8],
    accentHex: '#fbbf24',
  },
  {
    id: 'mailbox',
    label: 'LinkedIn Postbox',
    tagPosition: [-2.9, 2.1, -0.4],
    cameraPosition: [-0.7, 2.2, 2.1],
    cameraTarget: [-2.9, 1.15, -0.4],
    accentHex: '#38bdf8',
  },
  {
    id: 'github',
    label: 'GitHub Parcel Crate',
    tagPosition: [2.9, 1.95, -0.4],
    cameraPosition: [0.7, 2.1, 2.1],
    cameraTarget: [2.9, 1.0, -0.4],
    accentHex: '#c084fc',
  },
];

export const CONTACT_EXIT_ANCHOR: [number, number, number] = [-4.15, 2.8, 2.35];

interface ContactInteriorProps {
  selectedHotspot: string | null;
  onSelectHotspot: (id: string) => void;
  onExit: () => void;
  isExiting: boolean;
  isSpeaking: boolean;
  onClickGuide: () => void;
}

export const ContactInterior: React.FC<ContactInteriorProps> = ({
  selectedHotspot,
  onSelectHotspot,
  onExit,
  isExiting,
  isSpeaking,
  onClickGuide,
}) => {
  const guideSpot = BUILDING_MAP.contact.interiorGuideSpot;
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
    const hs = CONTACT_HOTSPOTS.find((h) => h.id === selectedHotspot);
    return hs ? hs.cameraTarget : [0.3, 1.2, 4.8];
  }, [selectedHotspot]);

  return (
    <InteriorRoomShell
      floorColor="#b87e52"
      wallColor="#f6e3ce"
      wainscotColor="#875434"
      beamColor="#704426"
    >
      <ambientLight intensity={0.48} color="#ffeedd" />
      <pointLight position={[0, 4.15, 0]} intensity={1.85} color="#ffdca8" distance={15} decay={1.6} />

      <HangingLantern pos={[0, 4.5, -0.4]} color="#ffb84d" />

      {/* Warm Checkered Post Office Mat */}
      <mesh position={[0, 0.02, -0.5]} receiveShadow>
        <boxGeometry args={[4.4, 0.04, 3.4]} />
        <meshStandardMaterial color="#e0677f" roughness={0.95} />
      </mesh>
      <mesh position={[0, 0.03, -0.5]} receiveShadow>
        <boxGeometry args={[3.7, 0.04, 2.7]} />
        <meshStandardMaterial color="#f7dfba" roughness={0.95} />
      </mesh>

      {/* Postal Cubby Pigeonholes packed with Colorful Letters */}
      {[-3.25, 3.25].map((cx, idx) => (
        <group key={idx} position={[cx, 1.45, -3.65]}>
          <mesh castShadow>
            <boxGeometry args={[1.95, 2.5, 0.52]} />
            <meshStandardMaterial color="#754728" />
          </mesh>
          {[0.4, 1.0, 1.6, 2.2].map((cy, r) => (
            <group key={r} position={[0, cy - 1.2, 0.2]}>
              <mesh>
                <boxGeometry args={[1.7, 0.1, 0.16]} />
                <meshStandardMaterial color="#59331a" />
              </mesh>
              <mesh position={[-0.45, 0.18, 0.06]}>
                <boxGeometry args={[0.38, 0.22, 0.18]} />
                <meshStandardMaterial color={r % 2 === 0 ? '#fde68a' : '#fbcfe8'} />
              </mesh>
              <mesh position={[0.42, 0.16, 0.06]}>
                <boxGeometry args={[0.44, 0.2, 0.18]} />
                <meshStandardMaterial color={r % 2 === 0 ? '#bae6fd' : '#bbf7d0'} />
              </mesh>
            </group>
          ))}
        </group>
      ))}

      <VoxelPottedPlant pos={[4.05, 0, 2.6]} sakura />

      {/* 1. EMAIL LETTER COUNTER & INTERACTIVE LETTERS (Center) */}
      <InspectableProp
        id="email"
        position={[0, 0, -1.3]}
        isSelected={selectedHotspot === 'email'}
        accentHex="#fb7185"
        onSelect={onSelectHotspot}
        ringRadius={1.35}
      >
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[2.55, 1.04, 1.08]} />
          <meshStandardMaterial color="#875434" />
        </mesh>
        <mesh position={[0, 1.08, 0]}>
          <boxGeometry args={[2.72, 0.14, 1.24]} />
          <meshStandardMaterial color="#a86d48" />
        </mesh>
        {/* Sealed Wax Letters & Brass Counter Scales */}
        <mesh position={[-0.5, 1.19, 0.12]} rotation={[0, 0.18, 0]}>
          <boxGeometry args={[0.58, 0.06, 0.42]} />
          <meshStandardMaterial color="#fff7ed" />
        </mesh>
        <mesh position={[-0.5, 1.23, 0.12]}>
          <boxGeometry args={[0.14, 0.04, 0.14]} />
          <meshStandardMaterial color="#e11d48" emissive="#fb7185" emissiveIntensity={0.65} />
        </mesh>
        <mesh position={[0.25, 1.2, -0.05]} rotation={[0, -0.22, 0]}>
          <boxGeometry args={[0.55, 0.08, 0.4]} />
          <meshStandardMaterial color="#fce7f3" />
        </mesh>
        {/* Brass Service Bell */}
        <mesh position={[0.92, 1.24, 0.25]}>
          <cylinderGeometry args={[0.12, 0.16, 0.16, 12]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
        </mesh>
      </InspectableProp>

      {/* 2. CONTACT NOTICEBOARD (Back Center Wall) */}
      <InspectableProp
        id="noticeboard"
        position={[0, 0, -3.82]}
        isSelected={selectedHotspot === 'noticeboard'}
        accentHex="#fbbf24"
        onSelect={onSelectHotspot}
        ringRadius={1.25}
      >
        <mesh position={[0, 2.48, 0]}>
          <boxGeometry args={[2.85, 1.68, 0.12]} />
          <meshStandardMaterial color="#6e4429" />
        </mesh>
        <mesh position={[0, 2.48, 0.04]}>
          <boxGeometry args={[2.56, 1.4, 0.06]} />
          <meshStandardMaterial color="#c9955e" />
        </mesh>
        <mesh position={[-0.64, 2.58, 0.09]}>
          <boxGeometry args={[0.88, 0.74, 0.03]} />
          <meshStandardMaterial color="#f6e7cb" />
        </mesh>
        <mesh position={[0.6, 2.4, 0.09]}>
          <boxGeometry args={[0.94, 0.7, 0.03]} />
          <meshStandardMaterial color="#fce7f3" />
        </mesh>
        <mesh position={[-0.64, 2.9, 0.12]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
        <mesh position={[0.6, 2.7, 0.12]}>
          <boxGeometry args={[0.1, 0.1, 0.04]} />
          <meshStandardMaterial color="#38bdf8" />
        </mesh>
      </InspectableProp>

      {/* 3. INDOOR RED POSTBOX (LinkedIn Dispatch — Left) */}
      <InspectableProp
        id="mailbox"
        position={[-2.9, 0, -0.4]}
        isSelected={selectedHotspot === 'mailbox'}
        accentHex="#38bdf8"
        onSelect={onSelectHotspot}
        ringRadius={0.95}
      >
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[0.26, 0.96, 0.26]} />
          <meshStandardMaterial color="#693e23" />
        </mesh>
        <mesh position={[0, 1.15, 0]} castShadow>
          <boxGeometry args={[0.68, 0.62, 0.78]} />
          <meshStandardMaterial color="#e03a3a" />
        </mesh>
        <mesh position={[0, 1.5, 0]}>
          <boxGeometry args={[0.56, 0.14, 0.7]} />
          <meshStandardMaterial color="#f25252" />
        </mesh>
        <mesh position={[0, 1.2, 0.4]}>
          <boxGeometry args={[0.42, 0.1, 0.04]} />
          <meshStandardMaterial color="#fff3b0" />
        </mesh>
      </InspectableProp>

      {/* 4. GITHUB PARCEL CRATE (Right) */}
      <InspectableProp
        id="github"
        position={[2.9, 0, -0.4]}
        isSelected={selectedHotspot === 'github'}
        accentHex="#c084fc"
        onSelect={onSelectHotspot}
        ringRadius={1.05}
      >
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.05, 0.96, 1.05]} />
          <meshStandardMaterial color="#9e673f" />
        </mesh>
        <mesh position={[0, 1.18, -0.1]} rotation={[0, 0.25, 0]} castShadow>
          <boxGeometry args={[0.65, 0.48, 0.65]} />
          <meshStandardMaterial color="#b88154" />
        </mesh>
        <mesh position={[0, 0.56, 0.54]}>
          <boxGeometry args={[0.36, 0.36, 0.05]} />
          <meshStandardMaterial color="#a855f7" emissive="#9333ea" emissiveIntensity={0.75} />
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
