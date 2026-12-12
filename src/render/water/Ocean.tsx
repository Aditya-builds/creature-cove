import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { Color, PlaneGeometry, ShaderMaterial, Vector3 } from 'three';
import { LIGHTING } from '../../game/config/lighting';
import { PALETTE } from '../../game/config/palette';
import { PERFORMANCE } from '../../game/config/performance';
import { clockRuntime, sampleAtmosphere } from '../../game/simulation/clock';

const vertexShader = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec3 p = position;
    float wave =
      sin(p.x * 0.16 + uTime * 0.85) * 0.075 +
      cos(p.z * 0.14 + uTime * 0.62) * 0.06 +
      sin((p.x + p.z) * 0.09 + uTime * 0.42) * 0.035;
    p.y += wave;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uShallow;
  uniform vec3 uMid;
  uniform vec3 uDeep;
  uniform vec3 uSand;
  uniform vec3 uFoam;
  uniform vec3 uFog;
  uniform vec3 uLight;
  uniform float uTime;
  varying vec3 vWorld;
  void main() {
    vec3 n = normalize(cross(dFdx(vWorld), dFdy(vWorld)));
    if (n.y < 0.0) n = -n;
    float light = clamp(dot(n, uLight), 0.0, 1.0);
    float dist = length(vWorld.xz);
    float depth = smoothstep(16.0, 48.0, dist);
    vec3 col = mix(uShallow, uMid, smoothstep(9.0, 26.0, dist));
    col = mix(col, uDeep, depth * 0.72);
    float shallows = smoothstep(26.0, 14.0, dist);
    col = mix(col, uSand, shallows * 0.62);
    float horizon = smoothstep(36.0, 92.0, dist);
    col = mix(col, uFog, horizon * 0.92);
    col *= 0.74 + 0.4 * light;
    float coast = smoothstep(15.2, 19.4, dist) * smoothstep(25.4, 20.6, dist);
    float ripple = 0.5 + 0.5 * sin(dist * 1.55 - uTime * 1.25);
    float foam = coast * smoothstep(0.58, 0.92, ripple);
    col = mix(col, uFoam, foam * 0.72);
    vec3 viewDir = normalize(cameraPosition - vWorld);
    vec3 halfVec = normalize(uLight + viewDir);
    float spec = pow(max(dot(n, halfVec), 0.0), 36.0);
    col += spec * 0.18;
    float fog = smoothstep(70.0, 165.0, length(cameraPosition - vWorld));
    col = mix(col, uFog, fog);
    gl_FragColor = vec4(col, 0.58);
  }
`;

export function Ocean() {
  const material = useRef<ShaderMaterial>(null);
  const geometry = useMemo(() => {
    const plane = new PlaneGeometry(
      PERFORMANCE.waterSize,
      PERFORMANCE.waterSize,
      PERFORMANCE.waterSegments,
      PERFORMANCE.waterSegments,
    );
    plane.rotateX(-Math.PI / 2);
    return plane;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallow: { value: new Color(PALETTE.waterShallow) },
      uMid: { value: new Color(PALETTE.waterMid) },
      uDeep: { value: new Color(PALETTE.waterDeep) },
      uSand: { value: new Color(PALETTE.waterSand) },
      uFoam: { value: new Color(PALETTE.foam) },
      uFog: { value: new Color(PALETTE.fog) },
      uLight: { value: new Vector3(...LIGHTING.sunPosition).normalize() },
    }),
    [],
  );

  useFrame(({ clock }) => {
    const shader = material.current;
    if (!shader) return;
    shader.uniforms.uTime!.value = clock.elapsedTime;
    const look = sampleAtmosphere(clockRuntime.time);
    shader.uniforms.uFog!.value.setRGB(look.fog[0], look.fog[1], look.fog[2]);
    shader.uniforms.uLight!.value.set(look.sunX, look.sunY, look.sunZ).normalize();
  });

  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <mesh geometry={geometry} frustumCulled={false} position={[0, 0.02, 0]} renderOrder={2}>
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        transparent
        opacity={0.58}
        depthWrite={false}
      />
    </mesh>
  );
}
