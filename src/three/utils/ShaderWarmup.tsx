import { useEffect, useRef } from 'react';
import { scheduleBackgroundTextureWarmup } from './watchTextures';

/**
 * Warms remaining watch dial and leather textures cleanly in the background
 * after initial Hero render so neither boot nor scrolling ever stalls WebGL.
 */
export function ShaderWarmup() {
  const doneRef = useRef(false);

  useEffect(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    return scheduleBackgroundTextureWarmup();
  }, []);

  return null;
}
