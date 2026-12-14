import { useThree } from '@react-three/fiber';
import { memo, useLayoutEffect } from 'react';

/**
 * Display a prepared scene centered at the origin with a unit bounding radius.
 */
function Model({ model, wireframe, materialColor, onSurfaceClick }) {
  const invalidate = useThree((state) => state.invalidate);
  const { scene, offset, scale } = model;

  useLayoutEffect(() => {
    if (!wireframe && !materialColor) return;

    const ownedMaterials = new Map();
    const originalAssignments = new Map();

    function getPreviewMaterial(material) {
      const canWireframe = wireframe && typeof material?.wireframe === 'boolean';
      const canTint = materialColor && material?.color?.isColor;
      if (!canWireframe && !canTint) return material;

      if (!ownedMaterials.has(material)) {
        const copy = material.clone();
        if (canWireframe) copy.wireframe = true;
        // Keep texture references on the clone so the tint multiplies the original map.
        if (canTint) copy.color.set(materialColor);
        ownedMaterials.set(material, copy);
      }

      return ownedMaterials.get(material);
    }

    scene.traverse((mesh) => {
      if (!mesh.isMesh) return;

      const original = mesh.material;
      originalAssignments.set(mesh, original);
      mesh.material = Array.isArray(original)
        ? original.map(getPreviewMaterial)
        : getPreviewMaterial(original);
    });
    invalidate();

    return () => {
      // Restore the original material references, including each multi-material
      // array. Disposing a material clone leaves its shared textures intact.
      for (const [mesh, material] of originalAssignments) mesh.material = material;
      for (const material of ownedMaterials.values()) material.dispose();
      invalidate();
    };
  }, [scene, invalidate, wireframe, materialColor]);

  return (
    <group position={offset} scale={scale} dispose={null} onClick={onSurfaceClick}>
      <primitive object={scene} />
    </group>
  );
}

export default memo(Model);
