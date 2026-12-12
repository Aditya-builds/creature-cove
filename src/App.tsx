import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ACESFilmicToneMapping, PCFShadowMap } from 'three';
import { CAMERA } from './game/config/camera';
import { LIGHTING } from './game/config/lighting';
import { PALETTE } from './game/config/palette';
import { PERFORMANCE } from './game/config/performance';
import { Scene } from './render/Scene';
import { Hud } from './ui/Hud';

type BoundaryState = { message: string | null };

class SceneBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { message: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { message: error.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(error, info.componentStack);
  }

  render() {
    if (this.state.message) {
      return (
        <div className="webgl-fallback">
          <p>Creature Cove could not start. {this.state.message}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function App({ startupMessage = '' }: { startupMessage?: string }) {
  return (
    <div className="app">
      <SceneBoundary>
        <Canvas
          shadows={{ type: PCFShadowMap }}
          dpr={[1, PERFORMANCE.maxDpr]}
          camera={{
            position: CAMERA.position,
            fov: CAMERA.fov,
            near: CAMERA.near,
            far: CAMERA.far,
          }}
          gl={{
            antialias: true,
            alpha: false,
            stencil: false,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.toneMapping = ACESFilmicToneMapping;
            gl.toneMappingExposure = LIGHTING.exposure;
            gl.setClearColor(PALETTE.fog);
          }}
        >
          <Scene />
        </Canvas>
      </SceneBoundary>
      <Hud startupMessage={startupMessage} />
    </div>
  );
}
