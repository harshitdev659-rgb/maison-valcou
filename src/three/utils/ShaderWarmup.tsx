import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { preloadAllWatchTextures } from './watchTextures';

/**
 * Preloads all procedural watch textures and compiles WebGL shaders across the
 * full scene once at startup so scrolling into Anatomy/Collection never hitches.
 */
export function ShaderWarmup() {
  const { gl, scene, camera } = useThree();
  const doneRef = useRef(false);

  useEffect(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    preloadAllWatchTextures();

    const prevVis: boolean[] = [];
    const objs: { visible: boolean }[] = [];
    scene.traverse((obj) => {
      if (!obj.visible) {
        objs.push(obj);
        prevVis.push(obj.visible);
        obj.visible = true;
      }
    });

    gl.compile(scene, camera);

    for (let i = 0; i < objs.length; i++) {
      objs[i].visible = prevVis[i];
    }
  }, [camera, gl, scene]);

  return null;
}
