import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef, type ComponentRef } from 'react';
import { CAMERA } from '../../game/config/camera';

export function OrbitCamera() {
  const controls = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();

  useLayoutEffect(() => {
    const orbit = controls.current;
    if (!orbit) return;
    camera.position.set(CAMERA.position[0], CAMERA.position[1], CAMERA.position[2]);
    orbit.target.set(CAMERA.target[0], CAMERA.target[1], CAMERA.target[2]);
    orbit.update();
  }, [camera]);

  useFrame(() => {
    const orbit = controls.current;
    if (!orbit) return;
    const { targetClamp: limits } = CAMERA;
    orbit.target.x = Math.min(limits.maxX, Math.max(limits.minX, orbit.target.x));
    orbit.target.y = Math.min(limits.maxY, Math.max(limits.minY, orbit.target.y));
    orbit.target.z = Math.min(limits.maxZ, Math.max(limits.minZ, orbit.target.z));
  });

  return (
    <OrbitControls
      ref={controls}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.82}
      zoomSpeed={0.85}
      panSpeed={0.7}
      minDistance={CAMERA.minDistance}
      maxDistance={CAMERA.maxDistance}
      minPolarAngle={CAMERA.minPolar}
      maxPolarAngle={CAMERA.maxPolar}
    />
  );
}
