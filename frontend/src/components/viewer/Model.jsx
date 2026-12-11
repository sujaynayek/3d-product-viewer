import { useGLTF } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { memo, useEffect, useLayoutEffect, useMemo } from 'react';
import { Box3, Sphere } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

/**
 * Display a GLB or GLTF scene centered at the origin with a unit bounding radius.
 * @param {{url: string, onReady: (ready: boolean) => void, wireframe: boolean}} props
 */
function Model({ url, onReady, wireframe }) {
  const { scene } = useGLTF(url, false, false);
  const invalidate = useThree((state) => state.invalidate);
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

  useLayoutEffect(() => {
    if (!wireframe) return;

    const ownedMaterials = new Map();
    const originalAssignments = new Map();

    function getWireframeMaterial(material) {
      if (typeof material?.wireframe !== 'boolean') return material;

      if (!ownedMaterials.has(material)) {
        const copy = material.clone();
        copy.wireframe = true;
        ownedMaterials.set(material, copy);
      }

      return ownedMaterials.get(material);
    }

    instance.traverse((mesh) => {
      if (!mesh.isMesh) return;

      const original = mesh.material;
      originalAssignments.set(mesh, original);
      mesh.material = Array.isArray(original)
        ? original.map(getWireframeMaterial)
        : getWireframeMaterial(original);
    });
    invalidate();

    return () => {
      // Restore the original material references, including each multi-material
      // array. Disposing a material clone leaves its shared textures intact.
      for (const [mesh, material] of originalAssignments) mesh.material = material;
      for (const material of ownedMaterials.values()) material.dispose();
      invalidate();
    };
  }, [instance, invalidate, wireframe]);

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

export default memo(Model);
