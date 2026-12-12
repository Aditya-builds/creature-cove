import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import type { AmbientLight, DirectionalLight, HemisphereLight } from 'three';
import { LIGHTING } from '../../game/config/lighting';
import { PERFORMANCE } from '../../game/config/performance';
import { clockRuntime, sampleAtmosphere } from '../../game/simulation/clock';

export function Lights() {
  const ambient = useRef<AmbientLight>(null);
  const hemisphere = useRef<HemisphereLight>(null);
  const sun = useRef<DirectionalLight>(null);
  const fill = useRef<DirectionalLight>(null);

  useFrame(() => {
    const look = sampleAtmosphere(clockRuntime.time);
    if (ambient.current) {
      ambient.current.intensity = look.ambientIntensity;
      ambient.current.color.setRGB(look.ambientColor[0], look.ambientColor[1], look.ambientColor[2]);
    }
    if (hemisphere.current) hemisphere.current.intensity = look.hemisphereIntensity;
    if (sun.current) {
      sun.current.position.set(look.sunX, look.sunY, look.sunZ);
      sun.current.intensity = look.sunIntensity;
      sun.current.color.setRGB(look.sunColor[0], look.sunColor[1], look.sunColor[2]);
    }
    if (fill.current) fill.current.intensity = look.fillIntensity;
  });

  return (
    <>
      <ambientLight ref={ambient} color="#fff8ee" intensity={LIGHTING.ambientIntensity} />
      <hemisphereLight
        ref={hemisphere}
        color="#d7f3ff"
        groundColor="#b7d48a"
        intensity={LIGHTING.hemisphereIntensity}
      />
      <directionalLight
        ref={sun}
        position={LIGHTING.sunPosition}
        color="#fff3dc"
        intensity={LIGHTING.sunIntensity}
        castShadow
        shadow-mapSize-width={PERFORMANCE.shadowMapSize}
        shadow-mapSize-height={PERFORMANCE.shadowMapSize}
        shadow-bias={PERFORMANCE.shadowBias}
        shadow-normalBias={PERFORMANCE.shadowNormalBias}
        shadow-camera-near={1}
        shadow-camera-far={PERFORMANCE.shadowFar}
        shadow-camera-left={-PERFORMANCE.shadowExtent}
        shadow-camera-right={PERFORMANCE.shadowExtent}
        shadow-camera-top={PERFORMANCE.shadowExtent}
        shadow-camera-bottom={-PERFORMANCE.shadowExtent}
      />
      <directionalLight ref={fill} position={[-16, 10, -12]} color="#d7ecff" intensity={LIGHTING.fillIntensity} />
    </>
  );
}
