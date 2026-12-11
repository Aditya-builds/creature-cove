import { LIGHTING } from '../../game/config/lighting';
import { PERFORMANCE } from '../../game/config/performance';
import { PALETTE } from '../../game/config/palette';

export function Lights() {
  return (
    <>
      <ambientLight color={PALETTE.cream} intensity={LIGHTING.ambientIntensity} />
      <hemisphereLight
        color="#d7f3ff"
        groundColor="#b7d48a"
        intensity={LIGHTING.hemisphereIntensity}
      />
      <directionalLight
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
      <directionalLight position={[-16, 10, -12]} color="#d7ecff" intensity={LIGHTING.fillIntensity} />
    </>
  );
}
