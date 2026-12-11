import { useGLTF } from '@react-three/drei';
import { useEffect, useMemo } from 'react';
import { Box3, Sphere } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

/**
 * Display a GLB or GLTF scene centered at the origin with a unit bounding radius.
 * @param {{url: string, onReady: (ready: boolean) => void}} props
 */
export default function Model({ url, onReady }) {
  const { scene } = useGLTF(url, false, false);
  const { instance, offset, scale, skeletons } = useMemo(() => {
    // Give each viewer its own hierarchy. Mesh geometry, materials and textures
    // remain owned by the loader cache and must not be mutated or disposed here.
    const instance = clone(scene);
    instance.updateMatrixWorld(true);
    const bounds = new Box3().setFromObject(instance, true);
    const sphere = bounds.getBoundingSphere(new Sphere());

    if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) {
      throw new Error('The model has no usable bounds.');
    }

    const scale = 1 / sphere.radius;
    const skeletons = new Set();
    instance.traverse((object) => {
      if (object.isSkinnedMesh) skeletons.add(object.skeleton);
    });
    return { instance, offset: sphere.center.multiplyScalar(-scale), scale, skeletons };
  }, [scene]);

  useEffect(() => () => {
    // Only the cloned skeletons belong to this viewer instance.
    for (const skeleton of skeletons) skeleton.dispose();
  }, [skeletons]);

  useEffect(() => {
    onReady(true);
  }, [onReady]);

  return (
    <group position={offset} scale={scale} dispose={null}>
      <primitive object={instance} />
    </group>
  );
}
