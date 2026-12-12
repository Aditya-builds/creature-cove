import { DoubleSide } from 'three';
import { interiorLayout, interiorOrigin, ROOM, type FurniturePiece } from '../../game/interiors/layout';
import { useCoveStore } from '../../game/state/useCoveStore';
import { lambert } from '../materials';
import { useWorld } from '../world/useWorld';
import { interiorParts } from './models';

function Furniture({ piece }: { piece: FurniturePiece }) {
  if (piece.kind === 'rug') {
    return (
      <mesh geometry={interiorParts.box} position={[piece.x, 0.02, piece.z]} scale={[piece.hx * 2, 0.03, piece.hz * 2]} receiveShadow>
        <primitive object={lambert(piece.color)} attach="material" />
      </mesh>
    );
  }
  if (piece.kind === 'plant' || piece.kind === 'pot') {
    return (
      <group position={[piece.x, 0, piece.z]}>
        <mesh geometry={interiorParts.pot} position={[0, 0.12, 0]} castShadow>
          <primitive object={lambert(piece.color)} attach="material" />
        </mesh>
        <mesh geometry={interiorParts.plant} position={[0, 0.4, 0]} castShadow>
          <primitive object={lambert(piece.accent)} attach="material" />
        </mesh>
        <mesh geometry={interiorParts.bloom} position={[0.06, 0.52, 0.02]}>
          <primitive object={lambert(piece.kind === 'pot' ? piece.accent : '#f48fb4')} attach="material" />
        </mesh>
      </group>
    );
  }
  if (piece.kind === 'lamp') {
    return (
      <group position={[piece.x, 0, piece.z]}>
        <mesh geometry={interiorParts.cylinder} position={[0, piece.h * 0.4, 0]} scale={[0.08, piece.h * 0.8, 0.08]} castShadow>
          <primitive object={lambert(piece.color)} attach="material" />
        </mesh>
        <mesh geometry={interiorParts.shade} position={[0, piece.h * 0.85, 0]}>
          <primitive object={lambert(piece.accent, { emissive: piece.accent, emissiveIntensity: 0.45 })} attach="material" />
        </mesh>
      </group>
    );
  }
  if (piece.kind === 'chair') {
    return (
      <group position={[piece.x, 0, piece.z]}>
        <mesh geometry={interiorParts.box} position={[0, 0.28, 0]} scale={[0.62, 0.16, 0.58]} castShadow>
          <primitive object={lambert(piece.color)} attach="material" />
        </mesh>
        <mesh geometry={interiorParts.box} position={[0, 0.62, -0.24]} scale={[0.62, 0.62, 0.1]} castShadow>
          <primitive object={lambert(piece.accent)} attach="material" />
        </mesh>
      </group>
    );
  }
  if (piece.kind === 'shelf' || piece.kind === 'books') {
    return (
      <group position={[piece.x, 0, piece.z]}>
        <mesh geometry={interiorParts.box} position={[0, piece.h / 2, 0]} scale={[piece.hx * 2, piece.h, piece.hz * 2]} castShadow>
          <primitive object={lambert(piece.color)} attach="material" />
        </mesh>
        {piece.kind === 'books' || piece.kind === 'shelf' ? (
          <mesh geometry={interiorParts.box} position={[0, piece.h * 0.62, 0]} scale={[piece.hx * 1.6, 0.16, piece.hz * 1.6]}>
            <primitive object={lambert(piece.accent)} attach="material" />
          </mesh>
        ) : null}
      </group>
    );
  }
  return (
    <group position={[piece.x, 0, piece.z]}>
      <mesh geometry={interiorParts.box} position={[0, piece.h / 2, 0]} scale={[piece.hx * 2, piece.h, piece.hz * 2]} castShadow receiveShadow>
        <primitive object={lambert(piece.color)} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[0, piece.h + 0.03, 0]} scale={[piece.hx * 2.05, 0.06, piece.hz * 2.05]}>
        <primitive object={lambert(piece.accent)} attach="material" />
      </mesh>
    </group>
  );
}

function Room({ index, seed, visible }: { index: number; seed: number; visible: boolean }) {
  const layout = interiorLayout(seed, index);
  const origin = interiorOrigin(index);
  const width = ROOM.halfWidth * 2;
  const depth = ROOM.halfDepth * 2;

  return (
    <group position={[origin.x, 0, origin.z]} visible={visible}>
      <mesh geometry={interiorParts.box} position={[0, -0.06, 0]} scale={[width, 0.12, depth]} receiveShadow>
        <primitive object={lambert(layout.floor)} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[0, ROOM.height, 0]} scale={[width, 0.1, depth]}>
        <primitive object={lambert(layout.trim)} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[0, ROOM.height / 2, -ROOM.halfDepth]} scale={[width, ROOM.height, ROOM.wall]} receiveShadow>
        <primitive object={lambert(layout.wall, { side: DoubleSide })} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[0, ROOM.height / 2, ROOM.halfDepth]} scale={[width, ROOM.height, ROOM.wall]} receiveShadow>
        <primitive object={lambert(layout.wall, { side: DoubleSide })} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[-ROOM.halfWidth, ROOM.height / 2, 0]} scale={[ROOM.wall, ROOM.height, depth]} receiveShadow>
        <primitive object={lambert(layout.wall, { side: DoubleSide })} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[ROOM.halfWidth, ROOM.height / 2, 0]} scale={[ROOM.wall, ROOM.height, depth]} receiveShadow>
        <primitive object={lambert(layout.wall, { side: DoubleSide })} attach="material" />
      </mesh>
      <mesh geometry={interiorParts.box} position={[0, 0.72, ROOM.halfDepth - 0.1]} scale={[0.72, 1.2, 0.06]}>
        <primitive object={lambert(layout.trim)} attach="material" />
      </mesh>
      {layout.pieces.map((item, pieceIndex) => (
        <Furniture key={`${item.kind}-${pieceIndex}`} piece={item} />
      ))}
      {visible ? <pointLight position={[0, 1.8, 0]} intensity={1.15} distance={8} color="#ffe2b8" /> : null}
    </group>
  );
}

export function CottageInteriors() {
  const seed = useWorld().seed;
  const inside = useCoveStore((state) => state.insideCottage);
  return (
    <group>
      {[0, 1, 2].map((index) => (
        <Room key={index} index={index} seed={seed} visible={inside === index} />
      ))}
    </group>
  );
}
