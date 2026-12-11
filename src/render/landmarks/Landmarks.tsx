import { useEffect, useMemo } from 'react';
import {
  BoxGeometry,
  CanvasTexture,
  DoubleSide,
  LinearFilter,
  MeshLambertMaterial,
  SRGBColorSpace,
  type BufferGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { PALETTE } from '../../game/config/palette';
import { createStoneGeometry } from '../geometry/prototypes';
import { InstancedCopies } from '../instancing/InstancedCopies';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';

const stones = createStoneGeometry();

function createDock(): BufferGeometry {
  const planks = Array.from({ length: 8 }, (_, index) => {
    const plank = new BoxGeometry(1.22, 0.08, 0.4);
    plank.translate(0, 0.18, -0.7 + index * 0.48);
    return plank;
  });
  const merged = mergeGeometries(planks, false);
  for (const plank of planks) plank.dispose();
  if (!merged) throw new Error('Failed to build the dock');
  return merged;
}

function createSignTexture(): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Could not draw the cove sign');
  context.fillStyle = '#f3d7a6';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#8a5736';
  context.lineWidth = 10;
  context.strokeRect(8, 8, canvas.width - 16, canvas.height - 16);
  context.fillStyle = '#6b422c';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = '700 40px Verdana, sans-serif';
  context.fillText('Creature', canvas.width / 2, 48);
  context.fillText('Cove', canvas.width / 2, 90);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

function Dock() {
  const { dock } = useWorld();
  const geometry = useMemo(() => createDock(), []);
  const posts = [-0.55, 0.55].flatMap((x) =>
    [-0.5, 1.15, 2.55].map((z) => ({ x, z })),
  );
  return (
    <group position={dock.position} rotation={[0, dock.rotationY, 0]}>
      <mesh geometry={geometry} castShadow receiveShadow>
        <primitive object={lambert(PALETTE.wood)} attach="material" />
      </mesh>
      {posts.map((post) => (
        <mesh key={`${post.x}-${post.z}`} position={[post.x, -0.08, post.z]} castShadow>
          <cylinderGeometry args={[0.06, 0.07, 0.62, 5]} />
          <primitive object={lambert(PALETTE.woodPost)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function Boat() {
  const { boat } = useWorld();
  return (
    <group position={boat.position} rotation={[0, boat.rotationY, 0]}>
      <mesh position={[0, 0.28, 0]} rotation={[Math.PI, 0, 0]} scale={[0.58, 0.34, 1.2]} castShadow receiveShadow>
        <sphereGeometry args={[1, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <primitive object={lambert(PALETTE.boat, { side: DoubleSide })} attach="material" />
      </mesh>
      <mesh position={[0, 0.34, 0]} receiveShadow>
        <boxGeometry args={[0.7, 0.06, 1.5]} />
        <primitive object={lambert(PALETTE.boatInside)} attach="material" />
      </mesh>
      {[-0.28, 0.32].map((z) => (
        <mesh key={z} position={[0, 0.4, z]} castShadow>
          <boxGeometry args={[0.62, 0.06, 0.22]} />
          <primitive object={lambert(PALETTE.wood)} attach="material" />
        </mesh>
      ))}
      <mesh position={[0.42, 0.48, 0.15]} rotation={[0.4, 0.2, 0.9]} castShadow>
        <boxGeometry args={[0.06, 0.06, 1.15]} />
        <primitive object={lambert(PALETTE.woodPost)} attach="material" />
      </mesh>
    </group>
  );
}

function Picnic() {
  const { picnic } = useWorld();
  return (
    <group position={picnic.position} rotation={[0, picnic.rotationY, 0]}>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <boxGeometry args={[1.7, 0.045, 1.15]} />
        <primitive object={lambert(PALETTE.blanket)} attach="material" />
      </mesh>
      <mesh position={[-0.38, 0.12, -0.12]} castShadow>
        <boxGeometry args={[0.38, 0.12, 0.38]} />
        <primitive object={lambert(PALETTE.cushionA)} attach="material" />
      </mesh>
      <mesh position={[0.42, 0.11, 0.16]} scale={[1, 0.7, 1]} castShadow>
        <sphereGeometry args={[0.16, 6, 5]} />
        <primitive object={lambert(PALETTE.cushionB)} attach="material" />
      </mesh>
    </group>
  );
}

function Sign() {
  const { sign } = useWorld();
  const texture = useMemo(() => createSignTexture(), []);
  const material = useMemo(
    () => new MeshLambertMaterial({ map: texture, flatShading: true }),
    [texture],
  );
  useEffect(
    () => () => {
      texture.dispose();
      material.dispose();
    },
    [material, texture],
  );

  return (
    <group position={sign.position} rotation={[0, sign.rotationY, 0]}>
      {[-0.38, 0.38].map((x) => (
        <mesh key={x} position={[x, 0.48, 0]} castShadow>
          <cylinderGeometry args={[0.045, 0.055, 0.96, 5]} />
          <primitive object={lambert(PALETTE.woodPost)} attach="material" />
        </mesh>
      ))}
      <mesh position={[0, 0.92, 0]} castShadow>
        <boxGeometry args={[1.2, 0.64, 0.08]} />
        <primitive object={lambert(PALETTE.wood)} attach="material" />
      </mesh>
      <mesh position={[0, 0.92, 0.045]} material={material}>
        <planeGeometry args={[1.02, 0.5]} />
      </mesh>
    </group>
  );
}

function Lanterns() {
  const { lanterns } = useWorld();
  return (
    <group>
      {lanterns.map((lantern) => (
        <group
          key={`${lantern.position[0].toFixed(2)}-${lantern.position[2].toFixed(2)}`}
          position={lantern.position}
          rotation={[0, lantern.rotationY, 0]}
        >
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 1.44, 5]} />
            <primitive object={lambert(PALETTE.lanternPost)} attach="material" />
          </mesh>
          <mesh position={[0, 1.5, 0]} castShadow>
            <boxGeometry args={[0.22, 0.28, 0.22]} />
            <primitive object={lambert(PALETTE.lanternHead)} attach="material" />
          </mesh>
          <mesh position={[0, 1.5, 0]}>
            <boxGeometry args={[0.1, 0.12, 0.1]} />
            <primitive
              object={lambert(PALETTE.lanternGlow, {
                emissive: PALETTE.lanternGlow,
                emissiveIntensity: 0.85,
              })}
              attach="material"
            />
          </mesh>
          <mesh position={[0, 1.7, 0]} castShadow>
            <coneGeometry args={[0.16, 0.16, 4]} />
            <primitive object={lambert(PALETTE.woodPost)} attach="material" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Driftwood() {
  const { driftwood } = useWorld();
  return (
    <group>
      {driftwood.map((log, index) => (
        <mesh
          key={`${log.position[0]}-${log.position[2]}`}
          position={log.position}
          rotation={[Math.PI / 2, log.rotationY, index === 0 ? 0.2 : -0.15]}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.1, 0.13, index === 0 ? 1.55 : 1.15, 5]} />
          <primitive object={lambert(index === 0 ? PALETTE.woodPost : PALETTE.woodDark)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

export function Landmarks() {
  const { steppingStones } = useWorld();
  return (
    <group>
      <InstancedCopies geometry={stones} material={lambert('#ffffff')} items={steppingStones} receiveShadow castShadow />
      <Dock />
      <Boat />
      <Picnic />
      <Sign />
      <Lanterns />
      <Driftwood />
    </group>
  );
}
