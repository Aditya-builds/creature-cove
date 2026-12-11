import { FrontSide, MeshLambertMaterial, type Side } from 'three';

const cache = new Map<string, MeshLambertMaterial>();

export function lambert(
  color: string,
  options?: { emissive?: string; emissiveIntensity?: number; side?: Side },
): MeshLambertMaterial {
  const key = `${color}|${options?.emissive ?? ''}|${options?.emissiveIntensity ?? 0}|${options?.side ?? FrontSide}`;
  const cached = cache.get(key);
  if (cached) return cached;
  const material = new MeshLambertMaterial({
    color,
    flatShading: true,
    emissive: options?.emissive ?? '#000000',
    emissiveIntensity: options?.emissiveIntensity ?? 0,
    side: options?.side ?? FrontSide,
  });
  cache.set(key, material);
  return material;
}

export const terrainMaterial = new MeshLambertMaterial({
  vertexColors: true,
  flatShading: true,
});

/** Shared clock for the breeze shaders. Updated once per frame from the scene. */
export const swayTime = { value: 0 };

export function createSwayMaterial(options: {
  amplitude: number;
  vertexColors: boolean;
  key: string;
}): MeshLambertMaterial {
  const material = new MeshLambertMaterial({
    color: '#ffffff',
    vertexColors: options.vertexColors,
    flatShading: true,
  });
  material.customProgramCacheKey = () => options.key;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTime = swayTime;
    shader.uniforms.uSway = { value: options.amplitude };
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
uniform float uTime;
uniform float uSway;`,
      )
      .replace(
        '#include <begin_vertex>',
        `vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif
#ifdef USE_INSTANCING
	float phase = instanceMatrix[3].x * 0.37 + instanceMatrix[3].z * 0.21;
#else
	float phase = 0.0;
#endif
float swayMask = smoothstep(0.12, 0.85, transformed.y);
float sway = sin(uTime * 1.25 + phase) * uSway * swayMask;
transformed.x += sway;
transformed.z += sway * 0.42;`,
      );
  };
  return material;
}

export const treeMaterial = createSwayMaterial({
  amplitude: 0.055,
  vertexColors: true,
  key: 'cove-tree-sway',
});

export const coverMaterial = createSwayMaterial({
  amplitude: 0.035,
  vertexColors: false,
  key: 'cove-cover-sway',
});
