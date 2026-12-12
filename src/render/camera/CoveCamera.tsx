import { playerView } from '../../game/player/view';
import { FollowCamera } from './FollowCamera';
import { OrbitCamera } from './OrbitCamera';
import { useFrame } from '@react-three/fiber';
import { useState } from 'react';

function OrbitFallback() {
  const [enabled, setEnabled] = useState(playerView.orbitFallback);

  useFrame(() => {
    if (enabled !== playerView.orbitFallback) setEnabled(playerView.orbitFallback);
  });

  return enabled ? <OrbitCamera /> : null;
}

export function CoveCamera() {
  return (
    <>
      <FollowCamera />
      <OrbitFallback />
    </>
  );
}
