import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ThreeEvent, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { detectSoftwareWebGL, getSharedVoxelTextures } from '../voxelUtils';

export interface InteriorHotspot {
  id: string;
  label: string;
  tagPosition: [number, number, number];
  cameraPosition: [number, number, number];
  cameraTarget: [number, number, number];
  accentHex: string;
}

export const INTERIOR_DEFAULT_CAMERA = {
  position: [0, 3.05, 6.28] as [number, number, number],
  target: [0, 1.5, -0.7] as [number, number, number],
};

// Entry threshold view right inside the front doorway looking forward into the room
export const INTERIOR_DOORWAY_ENTRY_CAMERA = {
  position: [-3.4, 1.85, 2.3] as [number, number, number],
  target: [0.2, 1.6, -0.8] as [number, number, number],
};

// Exit approach view facing right out through the open exit door
export const INTERIOR_DOORWAY_EXIT_CAMERA = {
  position: [-2.4, 1.75, 2.35] as [number, number, number],
  target: [-5.4, 1.45, 2.35] as [number, number, number],
};

const _camPos = new THREE.Vector3();
const _camTarget = new THREE.Vector3();

export const InteriorCameraRig: React.FC<{
  activeHotspot: InteriorHotspot | null;
  resetSignal: number;
  isExiting: boolean;
}> = ({ activeHotspot, resetSignal, isExiting }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const transitioningRef = useRef(true);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  // On room enter / resetSignal change: start right inside the doorway and glide smoothly into the room overview
  useEffect(() => {
    const controls = controlsRef.current;
    if (!activeHotspot && !isExiting) {
      camera.position.set(...INTERIOR_DOORWAY_ENTRY_CAMERA.position);
      if (controls) {
        controls.target.set(...INTERIOR_DOORWAY_ENTRY_CAMERA.target);
        controls.update();
      }
    }
    transitioningRef.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  useEffect(() => {
    transitioningRef.current = true;
  }, [activeHotspot, isExiting]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (transitioningRef.current) {
      if (isExiting) {
        _camPos.set(...INTERIOR_DOORWAY_EXIT_CAMERA.position);
        _camTarget.set(...INTERIOR_DOORWAY_EXIT_CAMERA.target);
      } else if (activeHotspot) {
        _camPos.set(...activeHotspot.cameraPosition);
        _camTarget.set(...activeHotspot.cameraTarget);
      } else {
        _camPos.set(...INTERIOR_DEFAULT_CAMERA.position);
        _camTarget.set(...INTERIOR_DEFAULT_CAMERA.target);
      }

      const lambda = isExiting ? 6.0 : 4.8;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPos.x, lambda, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPos.y, lambda, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPos.z, lambda, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _camTarget.x, lambda, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _camTarget.y, lambda, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _camTarget.z, lambda, delta);

      if (
        camera.position.distanceTo(_camPos) < 0.04 &&
        controls.target.distanceTo(_camTarget) < 0.04
      ) {
        transitioningRef.current = false;
      }
    }

    // Hard room-boundary clamp so camera never clips outside walls, floor, or ceiling
    camera.position.x = THREE.MathUtils.clamp(camera.position.x, -4.1, 4.1);
    camera.position.y = THREE.MathUtils.clamp(camera.position.y, 1.15, 4.25);
    camera.position.z = THREE.MathUtils.clamp(camera.position.z, -2.5, 6.45);

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={!isExiting}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.08}
      enablePan={false}
      minDistance={2.2}
      maxDistance={7.6}
      minPolarAngle={Math.PI * 0.25}
      maxPolarAngle={Math.PI * 0.49}
      minAzimuthAngle={-Math.PI * 0.34}
      maxAzimuthAngle={Math.PI * 0.34}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
};

interface InspectablePropProps {
  id: string;
  isSelected: boolean;
  accentHex?: string;
  onSelect: (id: string) => void;
  position?: [number, number, number];
  ringRadius?: number;
  children: React.ReactNode;
}

export const InspectableProp: React.FC<InspectablePropProps> = ({
  id,
  isSelected,
  accentHex = '#f472b6',
  onSelect,
  position = [0, 0, 0],
  ringRadius = 0.85,
  children,
}) => {
  const [hovered, setHovered] = useState(false);

  return (
    <group
      position={position}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {children}
      {(hovered || isSelected) && (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
          <ringGeometry args={[ringRadius * 0.84, ringRadius, 24]} />
          <meshBasicMaterial
            color={accentHex}
            transparent
            opacity={isSelected ? 0.82 : 0.48}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}
    </group>
  );
};

// Interactive Exit Door — swings open automatically during exit sequence or hover
export const ExitDoorProp: React.FC<{
  position: [number, number, number];
  rotationY?: number;
  forceOpen?: boolean;
  onExit: () => void;
}> = ({ position, rotationY = 0, forceOpen = false, onExit }) => {
  const [hovered, setHovered] = useState(false);
  const doorPivotRef = useRef<THREE.Group>(null);
  const { woodTex } = useMemo(() => getSharedVoxelTextures(), []);

  useFrame((_, delta) => {
    if (!doorPivotRef.current) return;
    const targetRot = forceOpen ? -Math.PI * 0.65 : hovered ? -0.48 : 0;
    doorPivotRef.current.rotation.y = THREE.MathUtils.damp(
      doorPivotRef.current.rotation.y,
      targetRot,
      9,
      delta,
    );
  });

  return (
    <group
      position={position}
      rotation={[0, rotationY, 0]}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onExit();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Heavy Timber Doorframe & Header */}
      <mesh position={[-0.65, 1.2, 0]}>
        <boxGeometry args={[0.18, 2.4, 0.28]} />
        <meshStandardMaterial color="#5c3821" roughness={0.85} />
      </mesh>
      <mesh position={[0.65, 1.2, 0]}>
        <boxGeometry args={[0.18, 2.4, 0.28]} />
        <meshStandardMaterial color="#5c3821" roughness={0.85} />
      </mesh>
      <mesh position={[0, 2.44, 0]}>
        <boxGeometry args={[1.5, 0.2, 0.32]} />
        <meshStandardMaterial color="#5c3821" roughness={0.85} />
      </mesh>

      {/* Sunlit Lavender-Pink Island View Portal behind door */}
      <mesh position={[0, 1.18, -0.07]}>
        <boxGeometry args={[1.12, 2.24, 0.04]} />
        <meshBasicMaterial color="#e0a9d9" />
      </mesh>
      {/* Distant silhouette foliage inside portal */}
      <mesh position={[-0.25, 0.9, -0.04]}>
        <boxGeometry args={[0.42, 0.85, 0.02]} />
        <meshBasicMaterial color="#f58ec7" />
      </mesh>
      <mesh position={[0.28, 0.52, -0.04]}>
        <boxGeometry args={[0.38, 0.48, 0.02]} />
        <meshBasicMaterial color="#72b344" />
      </mesh>

      {/* Pivoting Panelled Wood Door Leaf */}
      <group ref={doorPivotRef} position={[-0.54, 1.16, 0.05]}>
        <mesh position={[0.54, 0, 0]} castShadow>
          <boxGeometry args={[1.08, 2.22, 0.1]} />
          <meshStandardMaterial color="#8f5834" map={woodTex} roughness={0.78} />
        </mesh>
        {/* Cross-buck trim + Upper glass peep-pane */}
        <mesh position={[0.54, 0.56, 0.055]}>
          <boxGeometry args={[0.62, 0.48, 0.03]} />
          <meshStandardMaterial color="#f5bfe4" emissive="#c084fc" emissiveIntensity={0.35} />
        </mesh>
        <mesh position={[0.54, -0.42, 0.05]}>
          <boxGeometry args={[0.78, 0.72, 0.03]} />
          <meshStandardMaterial color="#6e4123" roughness={0.85} />
        </mesh>
        {/* Brass doorknob */}
        <mesh position={[0.92, -0.05, 0.08]}>
          <boxGeometry args={[0.1, 0.1, 0.08]} />
          <meshStandardMaterial color="#ffd54f" metalness={0.82} roughness={0.22} />
        </mesh>
      </group>

      {/* Stone Threshold & Woven Welcome Mat */}
      <mesh position={[0, 0.03, 0.34]}>
        <boxGeometry args={[1.38, 0.06, 0.4]} />
        <meshStandardMaterial color="#8f94a3" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.055, 0.76]}>
        <boxGeometry args={[1.22, 0.04, 0.62]} />
        <meshStandardMaterial color="#d97aa8" roughness={0.95} />
      </mesh>

      {/* Warm Brass Wall Sconce beside Exit Door */}
      <mesh position={[0.88, 1.95, 0.14]}>
        <boxGeometry args={[0.18, 0.28, 0.18]} />
        <meshStandardMaterial color="#ffe499" emissive="#ffaa2b" emissiveIntensity={1.6} />
      </mesh>
      <pointLight position={[0.88, 1.95, 0.3]} color="#ffbe55" intensity={0.85} distance={4.5} />
    </group>
  );
};

// Reusable Voxel Potted Plant (Sakura sapling or leafy fern)
export const VoxelPottedPlant: React.FC<{
  pos: [number, number, number];
  sakura?: boolean;
  scale?: number;
}> = ({ pos, sakura = false, scale = 1 }) => (
  <group position={pos} scale={scale}>
    <mesh position={[0, 0.2, 0]} castShadow>
      <boxGeometry args={[0.42, 0.4, 0.42]} />
      <meshStandardMaterial color="#c46e48" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.42, 0]}>
      <boxGeometry args={[0.48, 0.08, 0.48]} />
      <meshStandardMaterial color="#b35c37" roughness={0.85} />
    </mesh>
    <mesh position={[0, 0.45, 0]}>
      <boxGeometry args={[0.36, 0.04, 0.36]} />
      <meshStandardMaterial color="#4f3322" roughness={0.95} />
    </mesh>
    {sakura ? (
      <>
        <mesh position={[0, 0.72, 0]} castShadow>
          <boxGeometry args={[0.14, 0.52, 0.14]} />
          <meshStandardMaterial color="#5c3824" roughness={0.9} />
        </mesh>
        <mesh position={[0, 1.06, 0]} castShadow>
          <boxGeometry args={[0.62, 0.38, 0.62]} />
          <meshStandardMaterial color="#ff9fd0" roughness={0.76} />
        </mesh>
        <mesh position={[0.14, 1.24, -0.08]}>
          <boxGeometry args={[0.38, 0.26, 0.38]} />
          <meshStandardMaterial color="#ffc4e2" roughness={0.76} />
        </mesh>
      </>
    ) : (
      <>
        <mesh position={[0, 0.66, 0]} castShadow>
          <boxGeometry args={[0.52, 0.42, 0.52]} />
          <meshStandardMaterial color="#5ca642" roughness={0.82} />
        </mesh>
        <mesh position={[-0.14, 0.86, 0.12]}>
          <boxGeometry args={[0.3, 0.28, 0.3]} />
          <meshStandardMaterial color="#75c257" roughness={0.82} />
        </mesh>
        <mesh position={[0.18, 0.82, -0.1]}>
          <boxGeometry args={[0.28, 0.24, 0.28]} />
          <meshStandardMaterial color="#83cf65" roughness={0.82} />
        </mesh>
      </>
    )}
  </group>
);

// Reusable Glowing Brass Hanging Lantern
export const HangingLantern: React.FC<{ pos: [number, number, number]; color?: string }> = ({
  pos,
  color = '#ffba42',
}) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.3 + pos[0]) * 0.03;
    }
  });
  return (
    <group ref={ref} position={pos}>
      <mesh position={[0, 0.32, 0]}>
        <boxGeometry args={[0.06, 0.64, 0.06]} />
        <meshStandardMaterial color="#3d3545" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0.05, 0]}>
        <boxGeometry args={[0.38, 0.08, 0.38]} />
        <meshStandardMaterial color="#52465c" metalness={0.65} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.14, 0]}>
        <boxGeometry args={[0.28, 0.32, 0.28]} />
        <meshStandardMaterial
          color="#fff0a6"
          emissive={color}
          emissiveIntensity={1.9}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[0, -0.32, 0]}>
        <boxGeometry args={[0.34, 0.06, 0.34]} />
        <meshStandardMaterial color="#52465c" metalness={0.65} roughness={0.35} />
      </mesh>
    </group>
  );
};

// Floating gentle backlit sakura/dust motes inside warm rooms
const InteriorSunlitMotes: React.FC<{ color?: string }> = ({ color = '#ffe5b4' }) => {
  const count = 28;
  const ref = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        x: ((Math.sin(i * 41.3) + 1) * 0.5 - 0.5) * 7.8,
        y: 0.6 + ((Math.cos(i * 27.1) + 1) * 0.5) * 3.4,
        z: ((Math.sin(i * 63.7) + 1) * 0.5 - 0.5) * 6.4,
        phase: i * 1.17,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    for (let i = 0; i < count; i++) {
      const m = seeds[i];
      dummy.position.set(
        m.x + Math.sin(t * 0.6 + m.phase) * 0.25,
        m.y + Math.cos(t * 0.8 + m.phase) * 0.18,
        m.z + Math.sin(t * 0.5 + m.phase) * 0.2,
      );
      const s = 0.045 + Math.sin(t * 2 + m.phase) * 0.015;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      ref.current.setMatrixAt(i, dummy.matrix);
    }
    ref.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} frustumCulled={false}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={color} transparent opacity={0.68} />
    </instancedMesh>
  );
};

// Framed Open Window Assembly revealing exterior cherry blossom scenery outside
const FramedWallWindow: React.FC<{
  pos: [number, number, number];
  rotY: number;
  beamColor: string;
}> = ({ pos, rotY, beamColor }) => (
  <group position={pos} rotation={[0, rotY, 0]}>
    {/* Frame Perimeter */}
    <mesh position={[-1.08, 0, 0]}>
      <boxGeometry args={[0.16, 1.9, 0.26]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    <mesh position={[1.08, 0, 0]}>
      <boxGeometry args={[0.16, 1.9, 0.26]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    <mesh position={[0, 0.96, 0]}>
      <boxGeometry args={[2.32, 0.16, 0.28]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    <mesh position={[0, -0.96, 0.06]}>
      <boxGeometry args={[2.38, 0.16, 0.36]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    {/* Mullion Bars */}
    <mesh position={[0, 0, 0]}>
      <boxGeometry args={[0.08, 1.82, 0.08]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    <mesh position={[0, 0.1, 0]}>
      <boxGeometry args={[2.06, 0.08, 0.08]} />
      <meshStandardMaterial color={beamColor} roughness={0.82} />
    </mesh>
    {/* Faint Glass Glazing */}
    <mesh position={[0, 0, -0.02]}>
      <boxGeometry args={[2.0, 1.76, 0.02]} />
      <meshStandardMaterial color="#f5e6ff" transparent opacity={0.14} roughness={0.1} />
    </mesh>
  </group>
);

// Living Outdoor Scenery visible outside both interior windows (Sky, Cherry Blossoms, Sunset Clouds)
const ExteriorWindowBackdrop: React.FC = () => {
  const boughLeftRef = useRef<THREE.Group>(null);
  const boughRightRef = useRef<THREE.Group>(null);
  const cloudRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (boughLeftRef.current) {
      boughLeftRef.current.rotation.z = Math.sin(t * 1.1) * 0.035;
    }
    if (boughRightRef.current) {
      boughRightRef.current.rotation.z = Math.cos(t * 1.0) * 0.035;
    }
    if (cloudRef.current) {
      cloudRef.current.position.z = -1.5 + Math.sin(t * 0.25) * 0.8;
    }
  });

  return (
    <group>
      {/* Left Window Exterior Sakura Tree & Garden */}
      <group position={[-7.2, 0, -0.5]}>
        {/* Outer lawn patch */}
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[3.4, 0.4, 6.2]} />
          <meshStandardMaterial color="#6eab42" roughness={0.88} />
        </mesh>
        {/* Sakura tree */}
        <group ref={boughLeftRef} position={[-0.2, 0.1, -0.1]}>
          <mesh position={[0, 1.3, 0]}>
            <boxGeometry args={[0.45, 2.6, 0.45]} />
            <meshStandardMaterial color="#593520" roughness={0.9} />
          </mesh>
          <mesh position={[0.25, 2.6, 0.2]}>
            <boxGeometry args={[1.9, 1.2, 2.2]} />
            <meshStandardMaterial color="#ff96cc" roughness={0.78} />
          </mesh>
          <mesh position={[-0.1, 3.15, -0.15]}>
            <boxGeometry args={[1.3, 0.85, 1.5]} />
            <meshStandardMaterial color="#ffc4e2" roughness={0.78} />
          </mesh>
        </group>
        {/* Flower shrubs outside window sill */}
        <mesh position={[1.1, 0.45, -0.5]}>
          <boxGeometry args={[0.5, 0.65, 1.4]} />
          <meshStandardMaterial color="#72b846" roughness={0.85} />
        </mesh>
        <mesh position={[1.05, 0.82, -0.5]}>
          <boxGeometry args={[0.3, 0.22, 0.9]} />
          <meshStandardMaterial color="#ff85c0" />
        </mesh>
      </group>

      {/* Right Window Exterior Sakura Tree, Distant Island & Sunlit Cloud */}
      <group position={[7.2, 0, -0.5]}>
        <mesh position={[0, -0.1, 0]}>
          <boxGeometry args={[3.4, 0.4, 6.2]} />
          <meshStandardMaterial color="#6eab42" roughness={0.88} />
        </mesh>
        <group ref={boughRightRef} position={[0.2, 0.1, 0.1]}>
          <mesh position={[0, 1.3, 0]}>
            <boxGeometry args={[0.45, 2.6, 0.45]} />
            <meshStandardMaterial color="#593520" roughness={0.9} />
          </mesh>
          <mesh position={[-0.25, 2.65, -0.1]}>
            <boxGeometry args={[1.9, 1.2, 2.2]} />
            <meshStandardMaterial color="#ff8fc7" roughness={0.78} />
          </mesh>
          <mesh position={[0.1, 3.2, 0.1]}>
            <boxGeometry args={[1.3, 0.85, 1.5]} />
            <meshStandardMaterial color="#ffd4eb" roughness={0.78} />
          </mesh>
        </group>
        <group ref={cloudRef} position={[4.5, 3.5, -1.5]}>
          <mesh>
            <boxGeometry args={[1.6, 0.9, 3.2]} />
            <meshBasicMaterial color="#ffeef8" />
          </mesh>
        </group>
      </group>

      {/* Warm Sunlight Beam entering through Right Window */}
      <directionalLight position={[11, 5.5, -0.5]} intensity={1.15} color="#ffd1a6" />
      <directionalLight position={[-11, 4.5, -0.5]} intensity={0.65} color="#d4a6ff" />
    </group>
  );
};

interface InteriorRoomShellProps {
  floorColor?: string;
  wallColor?: string;
  wainscotColor?: string;
  beamColor?: string;
  useCobbleFloor?: boolean;
  moteColor?: string;
  children?: React.ReactNode;
}

export const InteriorRoomShell: React.FC<InteriorRoomShellProps> = ({
  floorColor = '#b37b4f',
  wallColor = '#eedcc6',
  wainscotColor = '#8a5836',
  beamColor = '#6e452a',
  useCobbleFloor = false,
  moteColor = '#ffe5b4',
  children,
}) => {
  const { woodTex, woodFloorTex, cobbleFloorTex } = useMemo(() => getSharedVoxelTextures(), []);

  return (
    <group>
      <ExteriorWindowBackdrop />
      <InteriorSunlitMotes color={moteColor} />

      {/* Floor */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[10.4, 0.2, 8.8]} />
        <meshStandardMaterial
          color={floorColor}
          map={useCobbleFloor ? cobbleFloorTex : woodFloorTex}
          roughness={0.8}
        />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 2.55, -4.1]} receiveShadow>
        <boxGeometry args={[10.4, 5.3, 0.32]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>

      {/* Left Wall with Open Window Bay (z in [-1.5, 0.5], y in [1.15, 3.05]) */}
      <mesh position={[-5.0, 2.55, -2.85]} receiveShadow>
        <boxGeometry args={[0.32, 5.3, 2.7]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-5.0, 2.55, 2.55]} receiveShadow>
        <boxGeometry args={[0.32, 5.3, 4.1]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-5.0, 0.58, -0.5]} receiveShadow>
        <boxGeometry args={[0.32, 1.16, 2.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[-5.0, 4.12, -0.5]} receiveShadow>
        <boxGeometry args={[0.32, 2.16, 2.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <FramedWallWindow pos={[-4.96, 2.1, -0.5]} rotY={Math.PI / 2} beamColor={beamColor} />

      {/* Right Wall with Open Window Bay (z in [-1.5, 0.5], y in [1.15, 3.05]) */}
      <mesh position={[5.0, 2.55, -2.85]} receiveShadow>
        <boxGeometry args={[0.32, 5.3, 2.7]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[5.0, 2.55, 2.55]} receiveShadow>
        <boxGeometry args={[0.32, 5.3, 4.1]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[5.0, 0.58, -0.5]} receiveShadow>
        <boxGeometry args={[0.32, 1.16, 2.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <mesh position={[5.0, 4.12, -0.5]} receiveShadow>
        <boxGeometry args={[0.32, 2.16, 2.0]} />
        <meshStandardMaterial color={wallColor} roughness={0.88} />
      </mesh>
      <FramedWallWindow pos={[4.96, 2.1, -0.5]} rotY={-Math.PI / 2} beamColor={beamColor} />

      {/* Lower Timber Wainscoting & Dado Rail */}
      <mesh position={[0, 0.5, -3.9]}>
        <boxGeometry args={[9.8, 1.0, 0.08]} />
        <meshStandardMaterial color={wainscotColor} map={woodTex} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.04, -3.88]}>
        <boxGeometry args={[9.85, 0.1, 0.12]} />
        <meshStandardMaterial color={beamColor} roughness={0.82} />
      </mesh>

      {/* Vertical Timber Wall Columns */}
      {[
        [-4.82, 2.55, -3.9],
        [4.82, 2.55, -3.9],
        [-2.25, 2.55, -3.92],
        [2.25, 2.55, -3.92],
        [-4.84, 2.55, 4.4],
        [4.84, 2.55, 4.4],
      ].map(([x, y, z], i) => (
        <mesh key={i} position={[x, y, z]}>
          <boxGeometry args={[0.26, 5.1, 0.22]} />
          <meshStandardMaterial color={beamColor} map={woodTex} roughness={0.85} />
        </mesh>
      ))}

      {/* Ceiling & Exposed Overhead Timber Rafters */}
      <mesh position={[0, 5.15, 0.2]}>
        <boxGeometry args={[10.4, 0.22, 8.8]} />
        <meshStandardMaterial color={beamColor} roughness={0.88} />
      </mesh>
      {[-2.8, -0.8, 1.2, 3.2].map((rz, i) => (
        <mesh key={i} position={[0, 4.86, rz]}>
          <boxGeometry args={[9.8, 0.26, 0.28]} />
          <meshStandardMaterial color={beamColor} map={woodTex} roughness={0.85} />
        </mesh>
      ))}

      {children}
    </group>
  );
};
