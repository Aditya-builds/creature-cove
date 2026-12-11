import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, Color, Mesh, MeshLambertMaterial } from 'three';
import { PALETTE } from '../../game/config/palette';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';

const plazaMaterial = new MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
  polygonOffset: true,
  polygonOffsetFactor: -2,
  polygonOffsetUnits: -2,
});

function createDisc(radius: number): BufferGeometry {
  const segments = 18;
  const positions: number[] = [];
  const colors: number[] = [];
  const color = new Color();
  for (let segment = 0; segment < segments; segment += 1) {
    const a0 = (segment / segments) * Math.PI * 2;
    const a1 = ((segment + 1) / segments) * Math.PI * 2;
    color.set(segment % 2 === 0 ? PALETTE.plaza[0] : PALETTE.plaza[2]);
    const push = (x: number, z: number) => {
      positions.push(x, 0, z);
      colors.push(color.r, color.g, color.b);
    };
    push(0, 0);
    push(Math.cos(a0) * radius, Math.sin(a0) * radius);
    push(Math.cos(a1) * radius, Math.sin(a1) * radius);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.setAttribute('color', new BufferAttribute(new Float32Array(colors), 3));
  geometry.computeVertexNormals();
  return geometry;
}

function Bench() {
  return (
    <group>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.86, 0.08, 0.32]} />
        <primitive object={lambert(PALETTE.wood)} attach="material" />
      </mesh>
      <mesh position={[0, 0.46, -0.14]} castShadow>
        <boxGeometry args={[0.86, 0.3, 0.07]} />
        <primitive object={lambert(PALETTE.woodDark)} attach="material" />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <mesh key={x} position={[x, 0.14, 0]} castShadow>
          <boxGeometry args={[0.08, 0.28, 0.28]} />
          <primitive object={lambert(PALETTE.woodPost)} attach="material" />
        </mesh>
      ))}
    </group>
  );
}

function Fountain() {
  const water = useRef<Mesh>(null);
  useFrame(({ clock }) => {
    if (water.current) water.current.position.y = 0.36 + Math.sin(clock.elapsedTime * 1.5) * 0.012;
  });
  return (
    <group>
      <mesh position={[0, 0.16, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.78, 0.9, 0.32, 8]} />
        <primitive object={lambert(PALETTE.rock[0])} attach="material" />
      </mesh>
      <mesh ref={water} position={[0, 0.36, 0]}>
        <cylinderGeometry args={[0.58, 0.58, 0.07, 8]} />
        <primitive
          object={lambert(PALETTE.waterShallow, { emissive: PALETTE.waterMid, emissiveIntensity: 0.18 })}
          attach="material"
        />
      </mesh>
      <mesh position={[0, 0.58, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 0.48, 6]} />
        <primitive object={lambert(PALETTE.rock[2])} attach="material" />
      </mesh>
      <mesh position={[0, 0.88, 0]} castShadow>
        <sphereGeometry args={[0.12, 6, 5]} />
        <primitive object={lambert(PALETTE.rock[1])} attach="material" />
      </mesh>
    </group>
  );
}

export function Plaza() {
  const { plaza } = useWorld();
  const disc = useMemo(() => createDisc(plaza.radius), [plaza.radius]);
  const y = plaza.position[1] + 0.03;

  return (
    <group position={[plaza.position[0], y, plaza.position[2]]}>
      <mesh geometry={disc} material={plazaMaterial} receiveShadow />
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.08, 0]} castShadow receiveShadow>
        <torusGeometry args={[plaza.radius - 0.02, 0.1, 4, 22]} />
        <primitive object={lambert(PALETTE.rock[3])} attach="material" />
      </mesh>
      <Fountain />
      {[0, 1, 2, 3].map((index) => {
        const angle = (index / 4) * Math.PI * 2 + 0.4;
        const radius = plaza.radius - 0.7;
        const facing = Math.atan2(-Math.cos(angle), -Math.sin(angle));
        return (
          <group
            key={angle}
            position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}
            rotation={[0, facing, 0]}
          >
            <Bench />
          </group>
        );
      })}
    </group>
  );
}
