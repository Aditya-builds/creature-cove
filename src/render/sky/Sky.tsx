import { useFrame } from '@react-three/fiber';
import { useLayoutEffect, useMemo, useRef } from 'react';
import {
  BackSide,
  Color,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  Mesh,
  MeshBasicMaterial,
  MeshLambertMaterial,
  Object3D,
  ShaderMaterial,
  Vector3,
} from 'three';
import { LIGHTING } from '../../game/config/lighting';
import { PALETTE } from '../../game/config/palette';
import { clockRuntime, sampleAtmosphere } from '../../game/simulation/clock';

const skyVertex = /* glsl */ `
  varying vec3 vWorld;
  void main() {
    vec4 world = modelMatrix * vec4(position, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const skyFragment = /* glsl */ `
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uHorizon;
  uniform vec3 uWarm;
  uniform vec3 uSun;
  varying vec3 vWorld;
  void main() {
    vec3 dir = normalize(vWorld);
    float h = dir.y;
    vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.28, h));
    col = mix(col, uTop, smoothstep(0.18, 0.82, h));
    col = mix(uWarm, col, smoothstep(-0.18, 0.08, h));
    float sun = pow(max(dot(dir, uSun), 0.0), 140.0);
    float glow = pow(max(dot(dir, uSun), 0.0), 7.0);
    col += vec3(1.0, 0.93, 0.75) * sun * 0.9;
    col += uWarm * glow * 0.22;
    gl_FragColor = vec4(col, 1.0);
  }
`;

type Puff = {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  rx: number;
  ry: number;
  rz: number;
};

function cloudPuffs(): Puff[] {
  const clusters = [
    { x: -18, y: 30, z: -12, scale: 1 },
    { x: 14, y: 34, z: -26, scale: 0.85 },
    { x: 30, y: 28, z: 4, scale: 1.05 },
    { x: -32, y: 32, z: 16, scale: 0.7 },
    { x: 2, y: 38, z: 24, scale: 0.8 },
    { x: -6, y: 29, z: 32, scale: 0.95 },
  ];
  const offsets = [
    [0, 0, 0, 1.15],
    [1.5, 0.35, 0.4, 0.9],
    [-1.4, 0.2, 0.5, 0.8],
    [0.6, 0.55, -0.8, 0.7],
    [-0.3, -0.15, 1.2, 0.62],
  ];
  const puffs: Puff[] = [];
  clusters.forEach((cluster, clusterIndex) => {
    offsets.forEach((offset, index) => {
      puffs.push({
        x: cluster.x + (offset[0] ?? 0) * cluster.scale,
        y: cluster.y + (offset[1] ?? 0) * cluster.scale,
        z: cluster.z + (offset[2] ?? 0) * cluster.scale,
        scale: (offset[3] ?? 1) * cluster.scale * 2.1,
        speed: 0.85 + clusterIndex * 0.08,
        rx: index * 0.4,
        ry: clusterIndex + index,
        rz: index * 0.2,
      });
    });
  });
  return puffs;
}

const dummy = new Object3D();
const sunScratch = new Vector3();

function Clouds() {
  const puffs = useMemo(cloudPuffs, []);
  const geometry = useMemo(() => new IcosahedronGeometry(1, 0), []);
  const material = useMemo(
    () => new MeshLambertMaterial({ color: PALETTE.cloud, flatShading: true }),
    [],
  );
  const cloudMaterial = material;
  const ref = useRef<InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    puffs.forEach((puff, index) => {
      dummy.position.set(puff.x, puff.y, puff.z);
      dummy.rotation.set(puff.rx, puff.ry, puff.rz);
      dummy.scale.setScalar(puff.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [puffs]);

  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh) return;
    const time = clock.elapsedTime;
    puffs.forEach((puff, index) => {
      const span = 150;
      const traveled = (puff.x + span / 2 + time * puff.speed) % span;
      dummy.position.set(traveled - span / 2, puff.y, puff.z);
      dummy.rotation.set(puff.rx, puff.ry + time * 0.01, puff.rz);
      dummy.scale.setScalar(puff.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    const night = sampleAtmosphere(clockRuntime.time).nightAmount;
    cloudMaterial.color.setRGB(0.97 - night * 0.42, 0.98 - night * 0.4, 1 - night * 0.28);
  });

  return (
    <instancedMesh ref={ref} args={[geometry, material, puffs.length]} frustumCulled={false} />
  );
}

function Birds() {
  const group = useRef<Group>(null);
  const phases = useMemo(() => [0.2, 1.4, 2.3, 3.5], []);

  useFrame(({ clock }) => {
    const root = group.current;
    if (!root) return;
    const time = clock.elapsedTime;
    root.children.forEach((bird, index) => {
      const phase = phases[index] ?? 0;
      const angle = time * 0.18 + phase;
      const radius = 13 + (index % 3) * 2.4;
      bird.position.set(Math.cos(angle) * radius, 12.5 + Math.sin(time * 1.4 + phase) * 0.45, Math.sin(angle) * radius * 0.82);
      bird.rotation.y = -angle + Math.PI / 2;
      const flap = Math.sin(time * 7 + phase * 6) * 0.45;
      const left = bird.children[1];
      const right = bird.children[2];
      if (left) left.rotation.z = 0.35 + flap;
      if (right) right.rotation.z = -0.35 - flap;
    });
  });

  return (
    <group ref={group}>
      {phases.map((phase) => (
        <group key={phase}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.05]}>
            <coneGeometry args={[0.07, 0.36, 4]} />
            <meshLambertMaterial color={PALETTE.bird} flatShading />
          </mesh>
          <mesh position={[-0.16, 0.02, 0]}>
            <boxGeometry args={[0.22, 0.025, 0.1]} />
            <meshLambertMaterial color={PALETTE.birdWing} flatShading />
          </mesh>
          <mesh position={[0.16, 0.02, 0]}>
            <boxGeometry args={[0.22, 0.025, 0.1]} />
            <meshLambertMaterial color={PALETTE.birdWing} flatShading />
          </mesh>
          <mesh position={[0, 0.02, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.03, 0.1, 4]} />
            <meshLambertMaterial color={PALETTE.beak} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Sky() {
  const sunDirection = useMemo(() => {
    const direction = new Vector3(...LIGHTING.sunPosition).normalize();
    return direction;
  }, []);

  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        uniforms: {
          uTop: { value: new Color(PALETTE.skyTop) },
          uMid: { value: new Color(PALETTE.skyMid) },
          uHorizon: { value: new Color(PALETTE.skyHorizon) },
          uWarm: { value: new Color(PALETTE.skyWarm) },
          uSun: { value: sunDirection },
        },
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
      }),
    [sunDirection],
  );

  const sun = useRef<Mesh>(null);
  const glow = useRef<Mesh>(null);
  const sunDistance = 168;

  useFrame(() => {
    const look = sampleAtmosphere(clockRuntime.time);
    material.uniforms.uTop!.value.setRGB(look.skyTop[0], look.skyTop[1], look.skyTop[2]);
    material.uniforms.uMid!.value.setRGB(look.skyMid[0], look.skyMid[1], look.skyMid[2]);
    material.uniforms.uHorizon!.value.setRGB(look.skyHorizon[0], look.skyHorizon[1], look.skyHorizon[2]);
    material.uniforms.uWarm!.value.setRGB(look.skyWarm[0], look.skyWarm[1], look.skyWarm[2]);
    const direction = sunScratch.set(look.sunX, look.sunY, look.sunZ).normalize();
    sunDirection.copy(direction);
    const x = direction.x * sunDistance;
    const y = direction.y * sunDistance;
    const z = direction.z * sunDistance;
    if (sun.current) {
      sun.current.position.set(x, y, z);
      const mat = sun.current.material as MeshBasicMaterial;
      mat.color.setRGB(look.sunColor[0], look.sunColor[1], look.sunColor[2]);
    }
    if (glow.current) {
      glow.current.position.set(x, y, z);
      const mat = glow.current.material as MeshBasicMaterial;
      mat.opacity = 0.12 + (1 - look.nightAmount) * 0.2;
    }
  });

  const sunPosition: [number, number, number] = [
    sunDirection.x * sunDistance,
    sunDirection.y * sunDistance,
    sunDirection.z * sunDistance,
  ];

  return (
    <group>
      <mesh frustumCulled={false} renderOrder={-20}>
        <sphereGeometry args={[220, 28, 18]} />
        <primitive object={material} attach="material" />
      </mesh>
      <mesh ref={sun} position={sunPosition} renderOrder={-10}>
        <sphereGeometry args={[8, 16, 12]} />
        <meshBasicMaterial color={PALETTE.sun} toneMapped={false} />
      </mesh>
      <mesh ref={glow} position={sunPosition} renderOrder={-10}>
        <sphereGeometry args={[14, 16, 12]} />
        <meshBasicMaterial color={PALETTE.sunGlow} transparent opacity={0.28} depthWrite={false} toneMapped={false} />
      </mesh>
      <Clouds />
      <Birds />
    </group>
  );
}
