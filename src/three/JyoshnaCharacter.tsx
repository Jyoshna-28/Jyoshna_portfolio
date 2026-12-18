import React, { useEffect, useMemo, useRef } from 'react';
import { ThreeEvent, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export type CharacterBehaviorMode = 'idle' | 'wave' | 'speak';

interface JyoshnaCharacterProps {
  /** Target waypoints in local space. When changed, character walks smoothly along path. */
  walkWaypoints?: [number, number, number][];
  /** Direct fallback position if no walkWaypoints are provided */
  position?: [number, number, number];
  /** Resting animation when not walking */
  mode?: CharacterBehaviorMode;
  /** World/local coordinates the character turns to face when resting */
  faceTarget?: [number, number, number];
  /** Optional explicit yaw angle (radians) when not walking and no faceTarget */
  restRotationY?: number;
  walkSpeed?: number;
  scale?: number;
  onClickCharacter?: () => void;
  onArriveAtDestination?: () => void;
  /** Live position ref read by exterior camera follow without React state updates */
  livePositionRef?: React.MutableRefObject<THREE.Vector3>;
}

const _stepTarget = new THREE.Vector3();
const _deltaVec = new THREE.Vector3();

export const JyoshnaCharacter: React.FC<JyoshnaCharacterProps> = ({
  walkWaypoints,
  position = [0, 0.31, 5.1],
  mode = 'wave',
  faceTarget,
  restRotationY = 0.14,
  walkSpeed = 5.4,
  scale = 1,
  onClickCharacter,
  onArriveAtDestination,
  livePositionRef,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Mesh>(null);
  const rightEyeRef = useRef<THREE.Mesh>(null);
  const mouthRef = useRef<THREE.Mesh>(null);
  const sparklesRef = useRef<THREE.Group>(null);

  const currentPosRef = useRef(new THREE.Vector3(...(walkWaypoints?.[0] ?? position)));
  const waypointIndexRef = useRef(0);
  const isWalkingRef = useRef(false);
  const arrivedFiredRef = useRef(false);
  const walkCycleRef = useRef(0);

  const onArriveRef = useRef(onArriveAtDestination);
  onArriveRef.current = onArriveAtDestination;

  const waypointsKey = useMemo(
    () => (walkWaypoints ? walkWaypoints.map((p) => p.join(',')).join('|') : ''),
    [walkWaypoints],
  );

  // Trigger walk whenever waypoint sequence changes cleanly
  useEffect(() => {
    if (walkWaypoints && walkWaypoints.length > 0) {
      const startPt = walkWaypoints[0];
      if (walkWaypoints.length === 1) {
        currentPosRef.current.set(...startPt);
        waypointIndexRef.current = 0;
        isWalkingRef.current = false;
        arrivedFiredRef.current = true;
      } else {
        // If character is far away from waypoint[0] (e.g., room teleport initialization), snap to waypoint[0]
        if (currentPosRef.current.distanceToSquared(new THREE.Vector3(...startPt)) > 100) {
          currentPosRef.current.set(...startPt);
        }
        waypointIndexRef.current = 1;
        isWalkingRef.current = true;
        arrivedFiredRef.current = false;
      }
    } else {
      isWalkingRef.current = false;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [waypointsKey]);

  // Sync static position when no waypoints are used
  useEffect(() => {
    if (!walkWaypoints) {
      currentPosRef.current.set(...position);
      isWalkingRef.current = false;
    }
  }, [walkWaypoints, position]);

  useFrame(({ clock }, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = clock.getElapsedTime();

    let walkingNow = false;
    let desiredYaw = restRotationY;

    // 1. Waypoint locomotion
    if (walkWaypoints && walkWaypoints.length > 0 && isWalkingRef.current) {
      const idx = Math.min(waypointIndexRef.current, walkWaypoints.length - 1);
      _stepTarget.set(...walkWaypoints[idx]);
      _deltaVec.subVectors(_stepTarget, currentPosRef.current);
      const dist = _deltaVec.length();
      const moveStep = walkSpeed * delta;

      if (dist <= moveStep + 0.03) {
        currentPosRef.current.copy(_stepTarget);
        if (idx < walkWaypoints.length - 1) {
          waypointIndexRef.current = idx + 1;
          walkingNow = true;
        } else {
          isWalkingRef.current = false;
          if (!arrivedFiredRef.current) {
            arrivedFiredRef.current = true;
            onArriveRef.current?.();
          }
        }
      } else {
        walkingNow = true;
        _deltaVec.normalize();
        currentPosRef.current.addScaledVector(_deltaVec, moveStep);
        if (Math.hypot(_deltaVec.x, _deltaVec.z) > 0.001) {
          desiredYaw = Math.atan2(_deltaVec.x, _deltaVec.z);
        }
      }
    } else if (faceTarget) {
      const dx = faceTarget[0] - currentPosRef.current.x;
      const dz = faceTarget[2] - currentPosRef.current.z;
      if (Math.hypot(dx, dz) > 0.05) {
        desiredYaw = Math.atan2(dx, dz);
      }
    }

    if (livePositionRef) {
      livePositionRef.current.copy(currentPosRef.current);
    }

    // Apply root transform & smooth turning
    if (rootRef.current) {
      rootRef.current.position.copy(currentPosRef.current);
      let diff = desiredYaw - rootRef.current.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rootRef.current.rotation.y += diff * (1 - Math.exp(-10 * delta));
    }

    // 2. Limb kinematics (walk / speak / wave / idle)
    if (walkingNow) {
      walkCycleRef.current += delta * 10.5;
      const swing = Math.sin(walkCycleRef.current) * 0.65;

      if (leftLegRef.current) leftLegRef.current.rotation.x = swing;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -swing;
      if (leftArmRef.current) {
        leftArmRef.current.rotation.x = -swing * 0.72;
        leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, 0.14, 12, delta);
      }
      if (rightArmRef.current) {
        rightArmRef.current.rotation.x = swing * 0.72;
        rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, -0.14, 12, delta);
      }
      if (bodyRef.current) {
        bodyRef.current.position.y = Math.abs(Math.sin(walkCycleRef.current)) * 0.085;
        bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0.06, 10, delta);
      }
      if (headRef.current) {
        headRef.current.rotation.z = THREE.MathUtils.damp(headRef.current.rotation.z, 0, 10, delta);
        headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, -0.03, 10, delta);
      }
    } else {
      // Damp legs smoothly back to neutral stand
      if (leftLegRef.current) {
        leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, 0, 10, delta);
      }
      if (rightLegRef.current) {
        rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, 0, 10, delta);
      }

      if (mode === 'speak') {
        if (bodyRef.current) {
          bodyRef.current.position.y = Math.abs(Math.sin(t * 4.2)) * 0.035;
          bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0.04, 8, delta);
        }
        if (headRef.current) {
          headRef.current.rotation.x = Math.sin(t * 7.5) * 0.07;
          headRef.current.rotation.z = Math.sin(t * 3.1) * 0.06;
        }
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = -0.55 + Math.sin(t * 6.2) * 0.25;
          leftArmRef.current.rotation.z = 0.28 + Math.cos(t * 4.5) * 0.12;
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = -0.62 + Math.cos(t * 5.8) * 0.28;
          rightArmRef.current.rotation.z = -0.32 + Math.sin(t * 4.2) * 0.14;
        }
      } else if (mode === 'wave') {
        if (bodyRef.current) {
          bodyRef.current.position.y = Math.abs(Math.sin(t * 2.6)) * 0.045;
          bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0, 8, delta);
        }
        if (headRef.current) {
          headRef.current.rotation.z = Math.sin(t * 1.4) * 0.045;
          headRef.current.rotation.x = Math.sin(t * 2.0) * 0.03;
        }
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, 0, 10, delta);
          leftArmRef.current.rotation.z = THREE.MathUtils.damp(
            leftArmRef.current.rotation.z,
            0.14 + Math.sin(t * 2.6) * 0.05,
            10,
            delta,
          );
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0.15, 10, delta);
          rightArmRef.current.rotation.z = THREE.MathUtils.damp(
            rightArmRef.current.rotation.z,
            -2.35 + Math.sin(t * 5.2) * 0.28,
            10,
            delta,
          );
        }
      } else {
        // Idle breathing & relaxed arms
        if (bodyRef.current) {
          bodyRef.current.position.y = Math.sin(t * 2.1) * 0.02 + 0.02;
          bodyRef.current.rotation.x = THREE.MathUtils.damp(bodyRef.current.rotation.x, 0, 8, delta);
        }
        if (headRef.current) {
          headRef.current.rotation.z = Math.sin(t * 1.2) * 0.04;
          headRef.current.rotation.x = Math.sin(t * 1.7) * 0.025;
        }
        if (leftArmRef.current) {
          leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, 0, 10, delta);
          leftArmRef.current.rotation.z = THREE.MathUtils.damp(
            leftArmRef.current.rotation.z,
            0.12 + Math.sin(t * 2.1) * 0.04,
            10,
            delta,
          );
        }
        if (rightArmRef.current) {
          rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, 0, 10, delta);
          rightArmRef.current.rotation.z = THREE.MathUtils.damp(
            rightArmRef.current.rotation.z,
            -0.12 - Math.sin(t * 2.1) * 0.04,
            10,
            delta,
          );
        }
      }
    }

    // 3. Natural eye blink & talking mouth expression
    const blinkCycle = t % 4.2;
    const eyeScaleY = blinkCycle > 4.05 ? 0.15 : 1;
    if (leftEyeRef.current) leftEyeRef.current.scale.y = eyeScaleY;
    if (rightEyeRef.current) rightEyeRef.current.scale.y = eyeScaleY;

    if (mouthRef.current) {
      mouthRef.current.scale.y = !walkingNow && mode === 'speak' ? 0.9 + Math.abs(Math.sin(t * 14)) * 1.3 : 1;
    }

    if (sparklesRef.current) {
      const showWave = !walkingNow && mode === 'wave';
      sparklesRef.current.visible = showWave;
      if (showWave) {
        sparklesRef.current.scale.setScalar(0.85 + Math.sin(t * 6) * 0.18);
      }
    }
  });

  return (
    <group
      ref={rootRef}
      scale={scale}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onClickCharacter?.();
      }}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = 'auto';
      }}
    >
      {/* Ground contact shadow disc */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <circleGeometry args={[0.55, 16]} />
        <meshBasicMaterial color="#1d1430" transparent opacity={0.35} depthWrite={false} />
      </mesh>

      <group ref={bodyRef}>
        {/* Left Leg (hip pivot at y=0.66) */}
        <group ref={leftLegRef} position={[-0.17, 0.66, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.26, 0.52, 0.28]} />
            <meshStandardMaterial color="#2a3044" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.56, 0.04]} castShadow>
            <boxGeometry args={[0.28, 0.16, 0.38]} />
            <meshStandardMaterial color="#f5dec4" roughness={0.7} />
          </mesh>
        </group>

        {/* Right Leg (hip pivot at y=0.66) */}
        <group ref={rightLegRef} position={[0.17, 0.66, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.26, 0.52, 0.28]} />
            <meshStandardMaterial color="#2a3044" roughness={0.85} />
          </mesh>
          <mesh position={[0, -0.56, 0.04]} castShadow>
            <boxGeometry args={[0.28, 0.16, 0.38]} />
            <meshStandardMaterial color="#f5dec4" roughness={0.7} />
          </mesh>
        </group>

        {/* Torso: Pink Cardigan + White Inner Top */}
        <group position={[0, 1.05, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.62, 0.68, 0.34]} />
            <meshStandardMaterial color="#e85bb2" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.02, 0.16]}>
            <boxGeometry args={[0.24, 0.62, 0.05]} />
            <meshStandardMaterial color="#fff5f8" roughness={0.7} />
          </mesh>
          <mesh position={[-0.17, 0.02, 0.17]}>
            <boxGeometry args={[0.1, 0.6, 0.04]} />
            <meshStandardMaterial color="#c93c94" roughness={0.75} />
          </mesh>
          <mesh position={[0.17, 0.02, 0.17]}>
            <boxGeometry args={[0.1, 0.6, 0.04]} />
            <meshStandardMaterial color="#c93c94" roughness={0.75} />
          </mesh>
        </group>

        {/* Viewer-Left Arm */}
        <group ref={leftArmRef} position={[-0.43, 1.32, 0]}>
          <mesh position={[0, -0.24, 0]} castShadow>
            <boxGeometry args={[0.22, 0.5, 0.24]} />
            <meshStandardMaterial color="#e85bb2" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.54, 0]} castShadow>
            <boxGeometry args={[0.19, 0.16, 0.2]} />
            <meshStandardMaterial color="#f5c5a8" roughness={0.7} />
          </mesh>
        </group>

        {/* Viewer-Right Arm */}
        <group ref={rightArmRef} position={[0.43, 1.32, 0]}>
          <mesh position={[0, -0.22, 0]} castShadow>
            <boxGeometry args={[0.22, 0.48, 0.24]} />
            <meshStandardMaterial color="#e85bb2" roughness={0.75} />
          </mesh>
          <mesh position={[0, -0.52, 0]} castShadow>
            <boxGeometry args={[0.2, 0.18, 0.2]} />
            <meshStandardMaterial color="#f5c5a8" roughness={0.7} />
          </mesh>
          <group ref={sparklesRef} position={[0.15, -0.68, 0]}>
            <mesh position={[0.14, 0.08, 0]} rotation={[0, 0, 0.3]}>
              <boxGeometry args={[0.16, 0.05, 0.05]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
            <mesh position={[0.18, -0.05, 0]}>
              <boxGeometry args={[0.16, 0.05, 0.05]} />
              <meshBasicMaterial color="#ffe799" />
            </mesh>
            <mesh position={[0.12, -0.18, 0]} rotation={[0, 0, -0.3]}>
              <boxGeometry args={[0.16, 0.05, 0.05]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
        </group>

        {/* Head & Long Dark Brown Voxel Hair */}
        <group ref={headRef} position={[0, 1.78, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, 0.68, 0.68]} />
            <meshStandardMaterial color="#f5c5a8" roughness={0.7} />
          </mesh>

          <mesh ref={leftEyeRef} position={[-0.16, 0.02, 0.35]}>
            <boxGeometry args={[0.1, 0.14, 0.03]} />
            <meshStandardMaterial color="#1f1410" roughness={0.4} />
          </mesh>
          <mesh ref={rightEyeRef} position={[0.16, 0.02, 0.35]}>
            <boxGeometry args={[0.1, 0.14, 0.03]} />
            <meshStandardMaterial color="#1f1410" roughness={0.4} />
          </mesh>
          <mesh position={[-0.14, 0.06, 0.365]}>
            <boxGeometry args={[0.04, 0.05, 0.02]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>
          <mesh position={[0.18, 0.06, 0.365]}>
            <boxGeometry args={[0.04, 0.05, 0.02]} />
            <meshBasicMaterial color="#ffffff" />
          </mesh>

          <mesh position={[-0.24, -0.09, 0.345]}>
            <boxGeometry args={[0.1, 0.06, 0.02]} />
            <meshStandardMaterial color="#f28d98" roughness={0.8} />
          </mesh>
          <mesh position={[0.24, -0.09, 0.345]}>
            <boxGeometry args={[0.1, 0.06, 0.02]} />
            <meshStandardMaterial color="#f28d98" roughness={0.8} />
          </mesh>
          <mesh ref={mouthRef} position={[0, -0.15, 0.345]}>
            <boxGeometry args={[0.18, 0.05, 0.02]} />
            <meshStandardMaterial color="#c45c5c" roughness={0.7} />
          </mesh>

          <mesh position={[0, 0.32, -0.02]} castShadow>
            <boxGeometry args={[0.8, 0.22, 0.78]} />
            <meshStandardMaterial color="#3b2318" roughness={0.88} />
          </mesh>
          <mesh position={[-0.18, 0.2, 0.36]} castShadow>
            <boxGeometry args={[0.36, 0.16, 0.08]} />
            <meshStandardMaterial color="#462a1d" roughness={0.88} />
          </mesh>
          <mesh position={[0.2, 0.22, 0.36]} castShadow>
            <boxGeometry args={[0.32, 0.14, 0.08]} />
            <meshStandardMaterial color="#3b2318" roughness={0.88} />
          </mesh>
          <mesh position={[0, -0.22, -0.34]} castShadow>
            <boxGeometry args={[0.8, 1.05, 0.18]} />
            <meshStandardMaterial color="#3b2318" roughness={0.88} />
          </mesh>
          <mesh position={[-0.39, -0.18, 0.06]} castShadow>
            <boxGeometry args={[0.14, 0.92, 0.56]} />
            <meshStandardMaterial color="#462a1d" roughness={0.88} />
          </mesh>
          <mesh position={[0.39, -0.18, 0.06]} castShadow>
            <boxGeometry args={[0.14, 0.92, 0.56]} />
            <meshStandardMaterial color="#462a1d" roughness={0.88} />
          </mesh>
        </group>
      </group>
    </group>
  );
};
