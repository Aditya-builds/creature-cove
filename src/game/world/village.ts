import { COTTAGES, LAYOUT, cottageFacing, pathPoint } from '../config/layout';
import { PALETTE } from '../config/palette';
import { pickHex } from './math';
import { hash01 } from './rng';
import { nearestPath, sampleHeight, shorePoint } from './height';
import type { Noise } from './noise';
import type { CottagePlacement, Landmark, Placement } from './types';

export type Settlement = {
  cottages: CottagePlacement[];
  trees: Placement[];
  flowers: Placement[];
  bushes: Placement[];
  steppingStones: Placement[];
  lanterns: Landmark[];
  dock: Landmark;
  boat: Landmark;
  picnic: Landmark;
  sign: Landmark;
  driftwood: Landmark[];
  plaza: { position: [number, number, number]; radius: number };
};

function sideOfPath(t: number, side: number): { x: number; z: number; rotationY: number } {
  const a = pathPoint(t);
  const b = pathPoint(Math.min(1, t + 0.04));
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const length = Math.hypot(dx, dz) || 1;
  const rx = -dz / length;
  const rz = dx / length;
  return {
    x: a.x + rx * side,
    z: a.z + rz * side,
    rotationY: Math.atan2(dx, dz),
  };
}

function behindCottage(x: number, z: number, side: number, back: number): { x: number; z: number } {
  const facing = cottageFacing(x, z);
  const lx = side;
  const lz = -back;
  return {
    x: x + Math.sin(facing) * lz + Math.cos(facing) * lx,
    z: z + Math.cos(facing) * lz - Math.sin(facing) * lx,
  };
}

export function buildSettlement(noise: Noise): Settlement {
  const cottages: CottagePlacement[] = COTTAGES.map((plan) => ({
    position: [plan.x, sampleHeight(plan.x, plan.z, noise), plan.z],
    rotationY: cottageFacing(plan.x, plan.z),
    wall: plan.wall,
    roof: plan.roof,
    door: plan.door,
    accent: plan.accent,
    feature: plan.feature,
    garden: plan.garden,
    barrels: plan.barrels,
  }));

  const trees: Placement[] = [];
  const flowers: Placement[] = [];
  const bushes: Placement[] = [];

  COTTAGES.forEach((plan, index) => {
    const spot = behindCottage(plan.x, plan.z, index === 1 ? 1.4 : -1.15, 2.35);
    const scale = 0.95 + (index % 2) * 0.12;
    trees.push({
      position: [spot.x, sampleHeight(spot.x, spot.z, noise), spot.z],
      rotation: [0, hash01(plan.x * 4 + plan.z) * Math.PI * 2, 0],
      scale: [scale, scale, scale],
      variant: index === 2 ? 0 : 2,
      color: '#ffffff',
    });

    const bush = behindCottage(plan.x, plan.z, index === 0 ? 1.7 : -1.65, 0.2);
    bushes.push({
      position: [bush.x, sampleHeight(bush.x, bush.z, noise), bush.z],
      rotation: [0, index, 0],
      scale: [0.7, 0.55, 0.7],
      variant: 0,
      color: pickHex(PALETTE.bush, 0.2 + index * 0.2),
    });
  });

  const meadowTree = { x: -1.4, z: -6.3 };
  trees.push({
    position: [meadowTree.x, sampleHeight(meadowTree.x, meadowTree.z, noise), meadowTree.z],
    rotation: [0, 0.8, 0],
    scale: [1.15, 1.2, 1.15],
    variant: 0,
    color: '#ffffff',
  });

  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + 0.35;
    const radius = LAYOUT.plaza.radius + 0.72;
    const x = LAYOUT.plaza.x + Math.cos(angle) * radius;
    const z = LAYOUT.plaza.z + Math.sin(angle) * radius;
    flowers.push({
      position: [x, sampleHeight(x, z, noise), z],
      rotation: [0, angle, 0],
      scale: [0.95, 0.95, 0.95],
      variant: 0,
      color: PALETTE.flower[i % PALETTE.flower.length] ?? PALETTE.flower[0],
    });
  }

  const steppingStones: Placement[] = [];
  for (const plan of COTTAGES) {
    const facing = cottageFacing(plan.x, plan.z);
    const fx = Math.sin(facing);
    const fz = Math.cos(facing);
    for (let i = 0; i < 4; i += 1) {
      const distance = 1.95 + i * 0.7;
      const x = plan.x + fx * distance;
      const z = plan.z + fz * distance;
      if (Math.hypot(x - LAYOUT.plaza.x, z - LAYOUT.plaza.z) < LAYOUT.plaza.radius + 0.05) break;
      const scale = 0.82 + hash01(x * 9 + z) * 0.28;
      steppingStones.push({
        position: [x, sampleHeight(x, z, noise) + 0.015, z],
        rotation: [0, hash01(z * 3 + x) * Math.PI, 0],
        scale: [scale, 1, scale * 0.92],
        variant: 0,
        color: pickHex(PALETTE.rock, hash01(i + x)),
      });
    }
  }

  const lanterns: Landmark[] = [0.24, 0.46, 0.68].map((t) => {
    const spot = sideOfPath(t, 1.05);
    return {
      position: [spot.x, sampleHeight(spot.x, spot.z, noise), spot.z],
      rotationY: spot.rotationY,
    };
  });

  const shoreAngle = Math.atan2(LAYOUT.path.beach.z, LAYOUT.path.beach.x);
  const dockPoint = shorePoint(shoreAngle, 2.4);
  const boatPoint = shorePoint(shoreAngle - 0.28, 3.4);
  const woodA = shorePoint(shoreAngle - 0.38, 1.35);
  const woodB = shorePoint(shoreAngle + 0.16, 1.05);

  const signSpot = sideOfPath(0.8, -1.2);
  const signPath = nearestPath(signSpot.x, signSpot.z);

  return {
    cottages,
    trees,
    flowers,
    bushes,
    steppingStones,
    lanterns,
    plaza: {
      position: [LAYOUT.plaza.x, sampleHeight(LAYOUT.plaza.x, LAYOUT.plaza.z, noise), LAYOUT.plaza.z],
      radius: LAYOUT.plaza.radius,
    },
    dock: {
      position: [dockPoint.x, sampleHeight(dockPoint.x, dockPoint.z, noise), dockPoint.z],
      rotationY: Math.atan2(Math.cos(shoreAngle), Math.sin(shoreAngle)),
    },
    boat: {
      position: [boatPoint.x, sampleHeight(boatPoint.x, boatPoint.z, noise), boatPoint.z],
      rotationY: shoreAngle + 0.35,
    },
    picnic: {
      position: [
        LAYOUT.picnic.x,
        sampleHeight(LAYOUT.picnic.x, LAYOUT.picnic.z, noise),
        LAYOUT.picnic.z,
      ],
      rotationY: 0.45,
    },
    sign: {
      position: [signSpot.x, sampleHeight(signSpot.x, signSpot.z, noise), signSpot.z],
      rotationY: Math.atan2(
        pathPoint(Math.max(0, signPath.t - 0.08)).x - signSpot.x,
        pathPoint(Math.max(0, signPath.t - 0.08)).z - signSpot.z,
      ),
    },
    driftwood: [
      {
        position: [woodA.x, sampleHeight(woodA.x, woodA.z, noise) + 0.06, woodA.z],
        rotationY: shoreAngle + 0.9,
      },
      {
        position: [woodB.x, sampleHeight(woodB.x, woodB.z, noise) + 0.05, woodB.z],
        rotationY: shoreAngle - 0.4,
      },
    ],
  };
}
