import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  BUILDING_CONFIGS,
  BUILDING_MAP,
  DEFAULT_CAMERA,
  MOBILE_CAMERA,
  PLAZA_HOME_SPOT,
  SectionId,
} from '../data/portfolioData';
import { detectSoftwareWebGL, getSharedVoxelTextures } from './voxelUtils';
import { IslandTerrain } from './IslandTerrain';
import { VoxelBuildings } from './VoxelBuildings';
import { SakuraAndAtmosphere } from './SakuraAndAtmosphere';
import { JyoshnaCharacter } from './JyoshnaCharacter';
import { BuildingSignsOverlay } from '../components/BuildingSignsOverlay';
import { getInteriorMeta, InteriorScene } from './interiors/InteriorScene';

export type ViewPhase =
  | 'exterior'
  | 'walking_in'
  | 'door_dolly_in'
  | 'interior'
  | 'exiting_interior'
  | 'exiting_exterior';

interface SavedCameraState {
  pos: THREE.Vector3;
  target: THREE.Vector3;
}

interface WorldSceneProps {
  viewPhase: ViewPhase;
  activeSection: SectionId | null;
  exitingFromSection: SectionId | null;
  walkWaypoints: [number, number, number][];
  doorOpenSection: SectionId | null;
  onEnterBuilding: (id: SectionId) => void;
  onExitToIsland: () => void;
  onCharacterArrive: () => void;
  onClickGuide: () => void;
  isSpeaking: boolean;
  selectedHotspotId: string | null;
  onSelectHotspot: (id: string | null) => void;
  resetSignal: number;
  roomResetSignal: number;
  showLabels: boolean;
  interiorTagRefs: React.MutableRefObject<Record<string, HTMLButtonElement | null>>;
}

const _desiredPos = new THREE.Vector3();
const _desiredTarget = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _doorVec = new THREE.Vector3();

// Populates scene.environment with procedural RoomEnvironment & warms shared voxel textures once
const StudioEnvironment: React.FC<{ isSoftwareGl: boolean }> = ({ isSoftwareGl }) => {
  const { gl, scene, camera } = useThree();

  useEffect(() => {
    getSharedVoxelTextures();
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    scene.environmentIntensity = 0.45;
    if (!isSoftwareGl) {
      gl.compile(scene, camera);
    }
    return () => {
      scene.environment = null;
      envTex.dispose();
      pmrem.dispose();
    };
  }, [gl, scene, camera, isSoftwareGl]);

  return null;
};

interface ExteriorCameraRigProps {
  viewPhase: ViewPhase;
  activeSection: SectionId | null;
  exitingFromSection: SectionId | null;
  resetSignal: number;
  isMobile: boolean;
  savedExteriorCamRef: React.MutableRefObject<SavedCameraState | null>;
  pendingRestoreRef: React.MutableRefObject<boolean>;
  liveCharacterPosRef: React.MutableRefObject<THREE.Vector3>;
}

const ExteriorCameraRig: React.FC<ExteriorCameraRigProps> = ({
  viewPhase,
  activeSection,
  exitingFromSection,
  resetSignal,
  isMobile,
  savedExteriorCamRef,
  pendingRestoreRef,
  liveCharacterPosRef,
}) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const transitioningRef = useRef(false);
  const prevPhaseRef = useRef<ViewPhase>(viewPhase);
  const prevResetRef = useRef(resetSignal);
  const exitingElapsedRef = useRef(0);
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);

  // Initial mount: default overview, or continuous doorway pull-out when exiting an interior
  useEffect(() => {
    const controls = controlsRef.current;
    if (viewPhase === 'exiting_exterior' && exitingFromSection) {
      const cfg = BUILDING_MAP[exitingFromSection];
      camera.position.set(...cfg.doorwayPassPosition);
      if (controls) {
        controls.target.set(...cfg.entranceCameraTarget);
        controls.update();
      }
      exitingElapsedRef.current = 0;
      transitioningRef.current = true;
    } else if (viewPhase === 'walking_in' && exitingFromSection) {
      // Room-to-room cross-walk via exterior plaza: begin at previous doorway
      const cfg = BUILDING_MAP[exitingFromSection];
      camera.position.set(...cfg.entranceCameraPosition);
      if (controls) {
        controls.target.set(...cfg.entranceCameraTarget);
        controls.update();
      }
      transitioningRef.current = true;
    } else if (pendingRestoreRef.current && savedExteriorCamRef.current) {
      camera.position.copy(savedExteriorCamRef.current.pos);
      if (controls) {
        controls.target.copy(savedExteriorCamRef.current.target);
        controls.update();
      }
      transitioningRef.current = true;
    } else if (controls) {
      const home = isMobile ? MOBILE_CAMERA : DEFAULT_CAMERA;
      camera.position.set(...home.position);
      controls.target.set(...home.target);
      controls.update();
      transitioningRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Explicit Home / Reset Camera signal or responsive mobile switch
  useEffect(() => {
    if (prevResetRef.current !== resetSignal) {
      prevResetRef.current = resetSignal;
      savedExteriorCamRef.current = null;
      pendingRestoreRef.current = false;
      transitioningRef.current = true;
    }
  }, [resetSignal, savedExteriorCamRef, pendingRestoreRef]);

  useEffect(() => {
    if (viewPhase === 'exterior') {
      savedExteriorCamRef.current = null;
      pendingRestoreRef.current = false;
      transitioningRef.current = true;
    }
  }, [isMobile, viewPhase, savedExteriorCamRef, pendingRestoreRef]);

  // Capture saved island camera position right as visitor clicks into a building from exterior
  useEffect(() => {
    const controls = controlsRef.current;
    if (viewPhase === 'walking_in' && prevPhaseRef.current === 'exterior' && controls) {
      savedExteriorCamRef.current = {
        pos: camera.position.clone(),
        target: controls.target.clone(),
      };
      pendingRestoreRef.current = true;
      transitioningRef.current = true;
    } else if (viewPhase === 'walking_in' || viewPhase === 'door_dolly_in') {
      transitioningRef.current = true;
    } else if (viewPhase === 'exiting_exterior') {
      exitingElapsedRef.current = 0;
      transitioningRef.current = true;
    }
    prevPhaseRef.current = viewPhase;
  }, [viewPhase, camera, savedExteriorCamRef, pendingRestoreRef]);

  useFrame((_, rawDelta) => {
    const controls = controlsRef.current;
    if (!controls) return;
    const delta = Math.min(rawDelta, 0.05);

    if (viewPhase === 'walking_in' && activeSection) {
      const cfg = BUILDING_MAP[activeSection];
      const charPos = liveCharacterPosRef.current;
      const finalWp = cfg.walkPath[cfg.walkPath.length - 1];
      _doorVec.set(...finalWp);
      const distToDoor = charPos.distanceTo(_doorVec);
      // Blend from high safe pathway tracking camera down to exact doorway framing near porch
      const approachBlend = THREE.MathUtils.clamp(1 - (distToDoor - 1.2) / 3.4, 0, 1);

      const followX = charPos.x * 0.65;
      const followY = Math.max(4.4, charPos.y + 3.4);
      const followZ = charPos.z + 6.6;

      _desiredPos.set(
        THREE.MathUtils.lerp(followX, cfg.entranceCameraPosition[0], approachBlend),
        THREE.MathUtils.lerp(followY, cfg.entranceCameraPosition[1], approachBlend),
        THREE.MathUtils.lerp(followZ, cfg.entranceCameraPosition[2], approachBlend),
      );
      _desiredTarget.set(
        THREE.MathUtils.lerp(charPos.x, cfg.entranceCameraTarget[0], approachBlend),
        THREE.MathUtils.lerp(charPos.y + 1.35, cfg.entranceCameraTarget[1], approachBlend),
        THREE.MathUtils.lerp(charPos.z - 0.6, cfg.entranceCameraTarget[2], approachBlend),
      );

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 4.4, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 4.4, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 4.4, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 5.2, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 5.2, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 5.2, delta);
    } else if (viewPhase === 'door_dolly_in' && activeSection) {
      const cfg = BUILDING_MAP[activeSection];
      _desiredPos.set(...cfg.doorwayPassPosition);
      _desiredTarget.set(...cfg.entranceCameraTarget);

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 7.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 7.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 7.2, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 7.2, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 7.2, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 7.2, delta);
    } else if (viewPhase === 'exiting_exterior') {
      exitingElapsedRef.current += delta;
      if (exitingElapsedRef.current < 0.24 && exitingFromSection) {
        const cfg = BUILDING_MAP[exitingFromSection];
        _desiredPos.set(...cfg.entranceCameraPosition);
        _desiredTarget.set(...cfg.entranceCameraTarget);
        const lambda = 7.4;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, lambda, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, lambda, delta);
      } else {
        if (pendingRestoreRef.current && savedExteriorCamRef.current) {
          _desiredPos.copy(savedExteriorCamRef.current.pos);
          _desiredTarget.copy(savedExteriorCamRef.current.target);
        } else {
          const home = isMobile ? MOBILE_CAMERA : DEFAULT_CAMERA;
          _desiredPos.set(...home.position);
          _desiredTarget.set(...home.target);
        }
        const lambda = 6.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, lambda, delta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, lambda, delta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, lambda, delta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, lambda, delta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, lambda, delta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, lambda, delta);
      }
    } else if (transitioningRef.current) {
      if (pendingRestoreRef.current && savedExteriorCamRef.current) {
        _desiredPos.copy(savedExteriorCamRef.current.pos);
        _desiredTarget.copy(savedExteriorCamRef.current.target);
      } else {
        const home = isMobile ? MOBILE_CAMERA : DEFAULT_CAMERA;
        _desiredPos.set(...home.position);
        _desiredTarget.set(...home.target);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredPos.x, 5.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredPos.y, 5.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredPos.z, 5.2, delta);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, _desiredTarget.x, 5.2, delta);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, _desiredTarget.y, 5.2, delta);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, _desiredTarget.z, 5.2, delta);

      if (
        camera.position.distanceTo(_desiredPos) < 0.05 &&
        controls.target.distanceTo(_desiredTarget) < 0.05
      ) {
        transitioningRef.current = false;
        if (pendingRestoreRef.current) {
          pendingRestoreRef.current = false;
          savedExteriorCamRef.current = null;
        }
      }
    }

    controls.update();
  });

  const isChoreographing = viewPhase !== 'exterior' || transitioningRef.current;

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={viewPhase === 'exterior'}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      enablePan={false}
      minDistance={isChoreographing ? 0.5 : 8}
      maxDistance={54}
      minPolarAngle={Math.PI * 0.14}
      maxPolarAngle={Math.PI * 0.47}
      onStart={() => {
        transitioningRef.current = false;
        pendingRestoreRef.current = false;
      }}
    />
  );
};

// Projects 3D building sign anchors onto pure-DOM BuildingSignsOverlay at 60fps
const SignProjectionUpdater: React.FC<{
  signRefs: React.MutableRefObject<Record<SectionId, HTMLButtonElement | null>>;
  showLabels: boolean;
}> = ({ signRefs, showLabels }) => {
  const { camera, size } = useThree();

  useFrame(({ clock }) => {
    if (!showLabels) return;
    const islandFloatY = Math.sin(clock.getElapsedTime() * 0.7) * 0.12;
    const halfW = size.width * 0.5;
    const halfH = size.height * 0.5;

    for (let i = 0; i < BUILDING_CONFIGS.length; i++) {
      const cfg = BUILDING_CONFIGS[i];
      const el = signRefs.current[cfg.id];
      if (!el) continue;

      _projVec.set(
        cfg.signPosition[0],
        cfg.signPosition[1] + islandFloatY,
        cfg.signPosition[2],
      );
      _projVec.project(camera);

      if (_projVec.z > 1) {
        el.style.visibility = 'hidden';
      } else {
        const px = _projVec.x * halfW + halfW;
        const py = -_projVec.y * halfH + halfH;
        el.style.visibility = 'visible';
        el.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%)`;
      }
    }
  });

  return null;
};

const FloatingIslandGroup: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = Math.sin(clock.getElapsedTime() * 0.7) * 0.12;
    }
  });
  return <group ref={ref}>{children}</group>;
};

export const WorldScene: React.FC<WorldSceneProps> = ({
  viewPhase,
  activeSection,
  exitingFromSection,
  walkWaypoints,
  doorOpenSection,
  onEnterBuilding,
  onExitToIsland,
  onCharacterArrive,
  onClickGuide,
  isSpeaking,
  selectedHotspotId,
  onSelectHotspot,
  resetSignal,
  roomResetSignal,
  showLabels,
  interiorTagRefs,
}) => {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false,
  );

  const savedExteriorCamRef = useRef<SavedCameraState | null>(null);
  const pendingRestoreRef = useRef(false);
  const liveCharacterPosRef = useRef(new THREE.Vector3(...PLAZA_HOME_SPOT));

  const signRefs = useRef<Record<SectionId, HTMLButtonElement | null>>({
    about: null,
    education: null,
    projects: null,
    skills: null,
    achievements: null,
    contact: null,
  });

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 1024);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isInteriorView = viewPhase === 'interior' || viewPhase === 'exiting_interior';
  const interiorBgColor = activeSection ? getInteriorMeta(activeSection).bgColor : '#433b7a';

  if (contextLost) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-[#281e52] text-white p-6 text-center">
        <p className="font-pixel text-2xl text-pink-300 mb-2">3D Viewport Paused</p>
        <p className="text-sm text-purple-200 max-w-md mb-4">
          Your browser temporarily paused the WebGL context. Reload or switch to Recruiter Mode to inspect the full portfolio.
        </p>
        <button
          type="button"
          onClick={() => setContextLost(false)}
          className="px-4 py-2 rounded-lg bg-pink-500 text-white text-sm font-medium hover:bg-pink-400 transition-colors cursor-pointer"
        >
          Restore 3D World
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full relative">
      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{
          fov: 38,
          near: 0.25,
          far: 180,
          position: DEFAULT_CAMERA.position,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.06,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const dom = gl.domElement;
          dom.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            setContextLost(true);
          });
          dom.addEventListener('webglcontextrestored', () => {
            setContextLost(false);
          });
        }}
        onPointerMissed={() => {
          if (viewPhase === 'interior' && selectedHotspotId) {
            onSelectHotspot(null);
          }
        }}
      >
        <StudioEnvironment isSoftwareGl={isSoftwareGl} />
        <color attach="background" args={[isInteriorView ? interiorBgColor : '#382661']} />
        <fog
          attach="fog"
          args={isInteriorView ? ['#8c6496', 60, 145] : ['#724a82', 44, 112]}
        />

        {/* Persistent Exterior World (stays mounted for instant seamless entry/exit) */}
        <group visible={!isInteriorView}>
          <hemisphereLight args={['#c8a6ed', '#4f3159', 0.96]} />
          <directionalLight
            position={[20, 18, 12]}
            intensity={2.05}
            color="#ffd4a3"
            castShadow={!isSoftwareGl}
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-camera-left={-15}
            shadow-camera-right={15}
            shadow-camera-top={15}
            shadow-camera-bottom={-15}
            shadow-camera-near={2}
            shadow-camera-far={55}
            shadow-bias={-0.0005}
            shadow-normalBias={0.02}
          />
          <directionalLight position={[-16, 10, -14]} intensity={0.7} color="#f58ec7" />

          <SakuraAndAtmosphere />

          <FloatingIslandGroup>
            <IslandTerrain />
            <VoxelBuildings
              selectedSection={activeSection}
              doorOpenSection={doorOpenSection}
              onSelectSection={onEnterBuilding}
            />
            <JyoshnaCharacter
              walkWaypoints={walkWaypoints}
              walkSpeed={6.4}
              mode={isSpeaking ? 'speak' : 'wave'}
              faceTarget={
                viewPhase === 'walking_in' && activeSection
                  ? BUILDING_MAP[activeSection].position
                  : undefined
              }
              restRotationY={0.14}
              onClickCharacter={onClickGuide}
              onArriveAtDestination={onCharacterArrive}
              livePositionRef={liveCharacterPosRef}
            />
          </FloatingIslandGroup>
        </group>

        {!isInteriorView && (
          <>
            <ExteriorCameraRig
              viewPhase={viewPhase}
              activeSection={activeSection}
              exitingFromSection={exitingFromSection}
              resetSignal={resetSignal}
              isMobile={isMobile}
              savedExteriorCamRef={savedExteriorCamRef}
              pendingRestoreRef={pendingRestoreRef}
              liveCharacterPosRef={liveCharacterPosRef}
            />
            <SignProjectionUpdater
              signRefs={signRefs}
              showLabels={viewPhase === 'exterior' && showLabels}
            />
          </>
        )}

        {/* Preloads silently during exterior approach, activates cleanly at doorway threshold */}
        {activeSection && (
          <InteriorScene
            active={isInteriorView}
            section={activeSection}
            selectedHotspotId={selectedHotspotId}
            onSelectHotspot={onSelectHotspot}
            onExit={onExitToIsland}
            isExiting={viewPhase === 'exiting_interior'}
            isSpeaking={isSpeaking}
            onClickGuide={onClickGuide}
            roomResetSignal={roomResetSignal}
            tagRefs={interiorTagRefs}
          />
        )}
      </Canvas>

      {/* Pure-DOM 3D-Projected Building Signs (only shown on exterior island overview) */}
      {viewPhase === 'exterior' && (
        <BuildingSignsOverlay
          selectedSection={activeSection}
          onSelectSection={onEnterBuilding}
          showLabels={showLabels}
          signRefs={signRefs}
        />
      )}
    </div>
  );
};
