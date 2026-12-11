import { useThree } from '@react-three/fiber';
import { memo, useLayoutEffect } from 'react';

/**
 * Display a prepared scene centered at the origin with a unit bounding radius.
 */
function Model({ model, wireframe }) {
  const invalidate = useThree((state) => state.invalidate);
  const { scene, offset, scale } = model;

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

    scene.traverse((mesh) => {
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
  }, [scene, invalidate, wireframe]);

  return (
    <group position={offset} scale={scale} dispose={null}>
      <primitive object={scene} />
    </group>
  );
}

export default memo(Model);
