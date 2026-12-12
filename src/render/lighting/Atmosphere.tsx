import { useFrame, useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { Color } from 'three';
import {
  advanceTime,
  clockRuntime,
  dayPeriod,
  sampleAtmosphere,
} from '../../game/simulation/clock';
import { useCoveStore } from '../../game/state/useCoveStore';
import { cottageWindowMaterial, lanternGlowMaterial } from './nightMaterials';

const fogColor = new Color();

export function Atmosphere() {
  const { scene } = useThree();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== 'KeyP' || event.repeat) return;
      useCoveStore.getState().toggleClock();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useFrame((_, dt) => {
    const state = useCoveStore.getState();
    clockRuntime.time = advanceTime(clockRuntime.time, dt, {
      paused: state.clockPaused,
      speed: state.clockSpeed,
      dayLength: state.dayLength,
    });

    const look = sampleAtmosphere(clockRuntime.time);
    fogColor.setRGB(look.fog[0], look.fog[1], look.fog[2]);
    if (scene.background instanceof Color) scene.background.copy(fogColor);
    if (scene.fog && 'color' in scene.fog) scene.fog.color.copy(fogColor);

    cottageWindowMaterial.emissiveIntensity = look.windowGlow;
    lanternGlowMaterial.emissiveIntensity = look.lanternGlow;

    const period = dayPeriod(clockRuntime.time);
    if (period !== clockRuntime.period || state.clockPaused !== clockRuntime.pausedShown) {
      clockRuntime.period = period;
      clockRuntime.pausedShown = state.clockPaused;
      state.setDayPeriod(period, state.clockPaused);
    }
  });

  return null;
}
