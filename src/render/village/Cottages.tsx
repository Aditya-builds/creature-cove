import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, DoubleSide, Group } from 'three';
import { PALETTE } from '../../game/config/palette';
import type { CottagePlacement } from '../../game/world/types';
import { cottageLanternParts, cottageWindowMaterial, lanternGlowMaterial } from '../lighting/nightMaterials';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';

const WIDTH = 3.2;
const DEPTH = 2.5;
const WALL = 1.58;
const RISE = 1.18;

function createRoof(width: number, depth: number, rise: number): BufferGeometry {
  const hw = width / 2;
  const hd = depth / 2;
  const positions = new Float32Array([
    -hw, 0, -hd, -hw, 0, hd, 0, rise, hd, -hw, 0, -hd, 0, rise, hd, 0, rise, -hd,
    hw, 0, hd, hw, 0, -hd, 0, rise, -hd, hw, 0, hd, 0, rise, -hd, 0, rise, hd,
    -hw, 0, hd, hw, 0, hd, 0, rise, hd, hw, 0, -hd, -hw, 0, -hd, 0, rise, -hd,
  ]);
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function Smoke() {
  const group = useRef<Group>(null);
  useFrame(({ clock }) => {
    const root = group.current;
    if (!root) return;
    const time = clock.elapsedTime;
    root.children.forEach((child, index) => {
      const phase = (time * 0.32 + index * 0.34) % 1;
      const scale = phase < 0.12 ? (phase / 0.12) * 0.16 : 0.16 + phase * 0.18;
      child.position.set(Math.sin(phase * 6.2 + index) * 0.08, phase * 1.05, Math.cos(phase * 4 + index) * 0.06);
      child.scale.setScalar(scale * (1 - phase * 0.35));
    });
  });

  return (
    <group ref={group} position={[-0.78, 2.45, 0.28]}>
      {[0, 1, 2].map((puff) => (
        <mesh key={puff} scale={0.12}>
          <sphereGeometry args={[1, 6, 5]} />
          <primitive object={lambert(PALETTE.smoke)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function FlowerBox({ x }: { x: number }) {
  return (
    <group position={[x, 0.72, DEPTH / 2 + 0.16]}>
      <mesh castShadow receiveShadow>
        <boxGeometry args={[0.72, 0.14, 0.22]} />
        <primitive object={lambert(PALETTE.trim)} attach="material" />
      </mesh>
      {[-0.18, 0, 0.18].map((offset, index) => (
        <mesh key={offset} position={[offset, 0.16, 0]} castShadow>
          <coneGeometry args={[0.08, 0.18, 4]} />
          <primitive
            object={lambert(index === 1 ? PALETTE.flower[1] : PALETTE.flower[0])}
            attach="material"
          />
        </mesh>
      ))}
    </group>
  );
}

function Garden() {
  return (
    <group position={[WIDTH / 2 + 0.7, 0, 0.1]}>
      <mesh position={[0, 0.07, 0]} receiveShadow castShadow>
        <boxGeometry args={[1.25, 0.14, 0.9]} />
        <primitive object={lambert(PALETTE.soil)} attach="material" />
      </mesh>
      {[
        [-0.38, 0.18],
        [-0.12, -0.16],
        [0.16, 0.2],
        [0.4, -0.12],
      ].map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x ?? 0, 0.22, z ?? 0]} castShadow>
          <coneGeometry args={[0.1, 0.28, 4]} />
          <primitive object={lambert(PALETTE.sprout)} attach="material" />
        </mesh>
      ))}
      <mesh position={[-0.28, 0.2, 0.28]} scale={[1, 0.75, 1]} castShadow>
        <sphereGeometry args={[0.12, 6, 5]} />
        <primitive object={lambert(PALETTE.pumpkin)} attach="material" />
      </mesh>
      <mesh position={[0.32, 0.18, 0.32]} scale={[0.85, 0.7, 0.85]} castShadow>
        <sphereGeometry args={[0.1, 6, 5]} />
        <primitive object={lambert(PALETTE.pumpkin)} attach="material" />
      </mesh>
    </group>
  );
}

function Barrels() {
  return (
    <group position={[-WIDTH * 0.34, 0, DEPTH / 2 + 0.48]}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.22, 0.24, 0.52, 7]} />
        <primitive object={lambert(PALETTE.woodDark)} attach="material" />
      </mesh>
      <mesh position={[0, 0.4, 0]}>
        <cylinderGeometry args={[0.235, 0.235, 0.05, 7]} />
        <primitive object={lambert(PALETTE.metal)} attach="material" />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.235, 0.235, 0.05, 7]} />
        <primitive object={lambert(PALETTE.metal)} attach="material" />
      </mesh>
      <mesh position={[0.42, 0.18, 0.06]} rotation={[0, 0.4, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.34, 0.34]} />
        <primitive object={lambert(PALETTE.wood)} attach="material" />
      </mesh>
    </group>
  );
}

function Cottage({ cottage }: { cottage: CottagePlacement }) {
  const roof = useMemo(() => createRoof(WIDTH + 0.72, DEPTH + 0.7, RISE), []);
  const wallY = 0.18 + WALL / 2;
  const roofY = 0.18 + WALL - 0.04;

  return (
    <group position={cottage.position} rotation={[0, cottage.rotationY, 0]}>
      <mesh position={[0, 0.04, 0]} receiveShadow castShadow>
        <boxGeometry args={[WIDTH + 0.28, 0.28, DEPTH + 0.24]} />
        <primitive object={lambert(PALETTE.foundation)} attach="material" />
      </mesh>
      <mesh position={[0, wallY, 0]} castShadow receiveShadow>
        <boxGeometry args={[WIDTH, WALL, DEPTH]} />
        <primitive object={lambert(cottage.wall)} attach="material" />
      </mesh>
      <mesh position={[0, roofY - 0.02, 0]} castShadow>
        <boxGeometry args={[WIDTH + 0.12, 0.16, DEPTH + 0.12]} />
        <primitive object={lambert(PALETTE.trim)} attach="material" />
      </mesh>
      <mesh position={[0, roofY, 0]} geometry={roof} castShadow receiveShadow>
        <primitive object={lambert(cottage.roof, { side: DoubleSide })} attach="material" />
      </mesh>

      <mesh position={[0, 0.72, DEPTH / 2 + 0.04]} castShadow>
        <boxGeometry args={[0.72, 1.16, 0.06]} />
        <primitive object={lambert(PALETTE.trim)} attach="material" />
      </mesh>
      <mesh position={[0, 0.7, DEPTH / 2 + 0.08]} castShadow>
        <boxGeometry args={[0.56, 1.02, 0.06]} />
        <primitive object={lambert(cottage.door)} attach="material" />
      </mesh>
      <mesh position={[0.16, 0.68, DEPTH / 2 + 0.13]}>
        <sphereGeometry args={[0.035, 6, 5]} />
        <primitive object={lambert(PALETTE.knob)} attach="material" />
      </mesh>
      <mesh position={[0, 0.1, DEPTH / 2 + 0.28]} receiveShadow castShadow>
        <boxGeometry args={[0.9, 0.1, 0.42]} />
        <primitive object={lambert(PALETTE.foundation)} attach="material" />
      </mesh>

      {[-0.78, 0.78].map((x) => (
        <group key={x}>
          <mesh position={[x, 1.12, DEPTH / 2 + 0.04]} castShadow>
            <boxGeometry args={[0.46, 0.46, 0.06]} />
            <primitive object={cottageWindowMaterial} attach="material" />
          </mesh>
          {[-0.28, 0.28].map((side) => (
            <mesh key={side} position={[x + side, 1.12, DEPTH / 2 + 0.05]} castShadow>
              <boxGeometry args={[0.08, 0.52, 0.05]} />
              <primitive object={lambert(cottage.accent)} attach="material" />
            </mesh>
          ))}
          <FlowerBox x={x} />
        </group>
      ))}

      {cottage.feature === 'chimney' ? (
        <>
          <mesh position={[-0.78, roofY + 0.72, 0.28]} castShadow>
            <boxGeometry args={[0.32, 0.86, 0.32]} />
            <primitive object={lambert(PALETTE.chimney)} attach="material" />
          </mesh>
          <mesh position={[-0.78, roofY + 1.18, 0.28]} castShadow>
            <boxGeometry args={[0.4, 0.1, 0.4]} />
            <primitive object={lambert(PALETTE.chimneyCap)} attach="material" />
          </mesh>
          <Smoke />
        </>
      ) : (
        <group position={[0, roofY + RISE * 0.62, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.62, 0.58, 0.62]} />
            <primitive object={lambert(cottage.wall)} attach="material" />
          </mesh>
          <mesh position={[0, 0.18, 0.32]}>
            <boxGeometry args={[0.22, 0.22, 0.04]} />
            <primitive object={cottageWindowMaterial} attach="material" />
          </mesh>
          <mesh position={[0, 0.46, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.52, 0.42, 4]} />
            <primitive object={lambert(cottage.roof)} attach="material" />
          </mesh>
        </group>
      )}

      <group position={[0.62, 0.18, DEPTH / 2 + 0.28]}>
        <mesh geometry={cottageLanternParts.post} castShadow>
          <primitive object={lambert(PALETTE.lanternPost)} attach="material" />
        </mesh>
        <mesh geometry={cottageLanternParts.head} position={[0, 0.82, 0]} castShadow>
          <primitive object={lambert(PALETTE.lanternHead)} attach="material" />
        </mesh>
        <mesh geometry={cottageLanternParts.glow} position={[0, 0.82, 0]}>
          <primitive object={lanternGlowMaterial} attach="material" />
        </mesh>
      </group>

      {cottage.garden ? <Garden /> : null}
      {cottage.barrels ? <Barrels /> : null}
    </group>
  );
}

export function Cottages() {
  const { cottages } = useWorld();
  return (
    <group>
      {cottages.map((cottage) => (
        <Cottage key={`${cottage.position[0]}-${cottage.position[2]}`} cottage={cottage} />
      ))}
    </group>
  );
}
