import { useThree } from '@react-three/fiber';
import { useEffect } from 'react';
import { EquirectangularReflectionMapping } from 'three';
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';

const hdrUrl = `${import.meta.env.BASE_URL}models/studio-small-03.hdr`;

export default function StudioLighting({ onStatus }) {
  const get = useThree((state) => state.get);

  useEffect(() => {
    const { scene, invalidate } = get();
    let active = true;
    let environment;

    new HDRLoader().loadAsync(hdrUrl).then((texture) => {
      if (!active) {
        texture.dispose();
        return;
      }
      // Use the HDR image for reflections and lighting while keeping the chosen background.
      environment = texture;
      texture.mapping = EquirectangularReflectionMapping;
      scene.environment = texture;
      onStatus('Studio lighting active.');
      invalidate();
    }).catch(() => {
      if (active) onStatus('Studio lighting could not load. Standard lights are still active.');
    });

    return () => {
      active = false;
      if (environment && scene.environment === environment) scene.environment = null;
      environment?.dispose();
      invalidate();
    };
  }, [get, onStatus]);

  return null;
}
