import { Box3, Sphere } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

/**
 * Capture the loader-owned resources before the view can swap in wireframe materials.
 * @param {import('three').Object3D} scene
 */
function createModelDisposer(scene) {
  const geometries = new Set();
  const materials = new Set();
  const textures = new Set();
  const bitmaps = new Set();
  const skeletons = new Set();

  scene.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    if (object.material) {
      for (const material of Array.isArray(object.material) ? object.material : [object.material]) {
        materials.add(material);
      }
    }
    if (object.isSkinnedMesh) skeletons.add(object.skeleton);
  });

  for (const material of materials) {
    for (const value of Object.values(material)) {
      if (value?.isTexture) textures.add(value);
    }
  }
  for (const texture of textures) {
    if (typeof ImageBitmap !== 'undefined' && texture.image instanceof ImageBitmap) bitmaps.add(texture.image);
  }

  return () => {
    for (const material of materials) material.dispose();
    for (const texture of textures) texture.dispose();
    for (const bitmap of bitmaps) bitmap.close();
    for (const geometry of geometries) geometry.dispose();
    for (const skeleton of skeletons) skeleton.dispose();
  };
}

/**
 * Download, decode and measure a replacement before it can become visible.
 * @param {string} url
 * @param {AbortSignal} signal
 */
export async function loadViewerModel(url, signal) {
  const timeout = AbortSignal.timeout(30_000);
  const downloadSignal = AbortSignal.any([signal, timeout]);
  let response;
  let bytes;
  try {
    response = await fetch(url, { signal: downloadSignal });
    if (response.ok) bytes = await response.arrayBuffer();
  } catch (error) {
    signal.throwIfAborted();
    const message = timeout.aborted
      ? 'The model download timed out. Try again.'
      : 'Could not download the model. Check that the backend and model URL are reachable.';
    throw new Error(message, { cause: error });
  }

  if (!response.ok) {
    if (response.status === 404 || response.status === 410) {
      throw new Error('This model is no longer available. Upload it again or choose another configuration.');
    }
    throw new Error(`Could not download the model (HTTP ${response.status}).`);
  }

  let dispose;
  try {
    // Resolve glTF companion resources relative to the actual response URL.
    const { scene } = await new GLTFLoader().parseAsync(bytes, new URL('.', response.url).href);
    dispose = createModelDisposer(scene);
    signal.throwIfAborted();
    scene.updateMatrixWorld(true);
    const sphere = new Box3().setFromObject(scene, true).getBoundingSphere(new Sphere());
    if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) {
      throw new Error('The model has no usable bounds.');
    }
    const scale = 1 / sphere.radius;
    let hasColorMaterials = false;
    scene.traverse((object) => {
      if (object.isMesh && [object.material].flat().some((material) => material?.color?.isColor)) {
        hasColorMaterials = true;
      }
    });
    return { scene, offset: sphere.center.multiplyScalar(-scale), scale, dispose, hasColorMaterials };
  } catch (error) {
    dispose?.();
    signal.throwIfAborted();
    throw new Error('The viewer could not open this model. Try a supported GLB or self-contained glTF file.', { cause: error });
  }
}
