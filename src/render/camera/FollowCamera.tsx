import { useFrame, useThree } from '@react-three/fiber';
import { useEffect, useRef } from 'react';
import { useRapier } from '@react-three/rapier';
import { FOLLOW_CAMERA } from '../../game/player/config';
import { playerView } from '../../game/player/view';
import { clamp } from '../../game/world/math';

export function FollowCamera() {
  const { camera, gl } = useThree();
  const { world, rapier } = useRapier();
  const dragging = useRef(false);
  const snapped = useRef(false);

  useEffect(() => {
    playerView.yaw = FOLLOW_CAMERA.startYaw;
    playerView.pitch = FOLLOW_CAMERA.startPitch;
    playerView.distance = FOLLOW_CAMERA.distance;
    snapped.current = false;

    const canvas = gl.domElement;
    const onPointerDown = (event: PointerEvent) => {
      if (playerView.orbitFallback) return;
      if (event.button !== 0 && event.button !== 2) return;
      dragging.current = true;
      canvas.setPointerCapture(event.pointerId);
    };
    const onPointerUp = (event: PointerEvent) => {
      dragging.current = false;
      if (canvas.hasPointerCapture(event.pointerId)) canvas.releasePointerCapture(event.pointerId);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (!dragging.current || playerView.orbitFallback) return;
      playerView.yaw -= event.movementX * FOLLOW_CAMERA.lookSensitivity;
      playerView.pitch = clamp(
        playerView.pitch + event.movementY * FOLLOW_CAMERA.lookSensitivity,
        FOLLOW_CAMERA.minPitch,
        FOLLOW_CAMERA.maxPitch,
      );
    };
    const onWheel = (event: WheelEvent) => {
      if (playerView.orbitFallback) return;
      event.preventDefault();
      playerView.distance = clamp(
        playerView.distance + event.deltaY * FOLLOW_CAMERA.zoomSensitivity,
        FOLLOW_CAMERA.minDistance,
        FOLLOW_CAMERA.maxDistance,
      );
    };
    const onContextMenu = (event: MouseEvent) => event.preventDefault();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'KeyO' || event.repeat) return;
      playerView.orbitFallback = !playerView.orbitFallback;
      snapped.current = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('wheel', onWheel, { passive: false });
    canvas.addEventListener('contextmenu', onContextMenu);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('wheel', onWheel);
      canvas.removeEventListener('contextmenu', onContextMenu);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [gl]);

  useFrame((_, dt) => {
    if (playerView.orbitFallback) return;
    if (playerView.snapCamera) {
      snapped.current = false;
      playerView.snapCamera = false;
    }

    const focusX = playerView.x;
    const focusY = playerView.y + FOLLOW_CAMERA.lookHeight - 0.55;
    const focusZ = playerView.z;
    const cosPitch = Math.cos(playerView.pitch);
    const offsetX = Math.sin(playerView.yaw) * cosPitch * playerView.distance;
    const offsetY = Math.sin(playerView.pitch) * playerView.distance;
    const offsetZ = Math.cos(playerView.yaw) * cosPitch * playerView.distance;

    let distance = playerView.distance;
    const dirLen = Math.hypot(offsetX, offsetY, offsetZ) || 1;
    const dir = { x: offsetX / dirLen, y: offsetY / dirLen, z: offsetZ / dirLen };
    const ray = new rapier.Ray({ x: focusX, y: focusY, z: focusZ }, dir);
    const hit = world.castRay(ray, playerView.distance, true, undefined, undefined, undefined, undefined, (collider) => {
      const parent = collider.parent();
      return parent === null || !parent.isKinematic();
    });
    if (hit && hit.timeOfImpact > 0.4) {
      distance = Math.max(FOLLOW_CAMERA.minDistance * 0.55, hit.timeOfImpact - FOLLOW_CAMERA.collisionPadding);
    }

    const desiredX = focusX + dir.x * distance;
    const desiredY = Math.max(focusY + 0.35, focusY + dir.y * distance);
    const desiredZ = focusZ + dir.z * distance;

    if (!snapped.current) {
      camera.position.set(desiredX, desiredY, desiredZ);
      snapped.current = true;
    } else {
      const alpha = 1 - Math.exp(-FOLLOW_CAMERA.follow * Math.min(dt, 0.05));
      camera.position.x += (desiredX - camera.position.x) * alpha;
      camera.position.y += (desiredY - camera.position.y) * alpha;
      camera.position.z += (desiredZ - camera.position.z) * alpha;
    }
    camera.lookAt(focusX, focusY, focusZ);
    playerView.lookYaw = playerView.yaw;
  });

  return null;
}
