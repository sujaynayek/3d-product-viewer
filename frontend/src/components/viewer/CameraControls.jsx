import { OrbitControls } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useLayoutEffect, useRef } from 'react';
import { MathUtils, Vector3 } from 'three';

const initialDirection = new Vector3(0.8, 0.5, 1).normalize();
const minDistance = 1.2;

export default function CameraControls({ autoRotate }) {
  const controlsRef = useRef(null);
  const previousFit = useRef(null);
  const aspect = useThree((state) => state.size.width / state.size.height);
  const invalidate = useThree((state) => state.invalidate);

  useLayoutEffect(() => {
    if (!Number.isFinite(aspect) || aspect <= 0) return;

    const controls = controlsRef.current;
    const camera = controls.object;
    const verticalHalfFov = MathUtils.degToRad(camera.fov / 2);
    const horizontalHalfFov = Math.atan(Math.tan(verticalHalfFov) * aspect);
    // The narrower viewing angle limits the fit. A unit sphere encloses the
    // normalized model from every orbit angle, with room around its silhouette.
    const fitDistance = 1.15 / Math.sin(Math.min(verticalHalfFov, horizontalHalfFov));
    controls.minDistance = minDistance;
    controls.maxDistance = fitDistance * 3;
    camera.far = controls.maxDistance + 2;

    if (previousFit.current === null) {
      camera.position.copy(initialDirection).multiplyScalar(fitDistance);
    } else {
      // Keep the user's orbit direction, pan target and relative zoom on resize.
      const offset = camera.position.clone().sub(controls.target);
      const distance = offset.length() * (fitDistance / previousFit.current);
      offset.setLength(MathUtils.clamp(distance, minDistance, controls.maxDistance));
      camera.position.copy(controls.target).add(offset);
    }

    camera.updateProjectionMatrix();
    controls.update();
    previousFit.current = fitDistance;
    invalidate();
  }, [aspect, invalidate]);

  return (
    <OrbitControls
      ref={controlsRef}
      enableRotate
      enableZoom
      enablePan
      enableDamping
      autoRotate={autoRotate}
      autoRotateSpeed={1}
    />
  );
}
