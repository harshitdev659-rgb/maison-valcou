import * as THREE from 'three';

export function createDialTexture(
  dialColor: string,
  accentColor: string,
  isSkeleton: boolean
): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  // Sunray radial gradient
  const grad = ctx.createRadialGradient(cx, cy, 40, cx, cy, size * 0.5);
  grad.addColorStop(0, dialColor);
  grad.addColorStop(1, '#140508');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Fine radial sunray lines
  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 360; i++) {
    ctx.rotate((Math.PI * 2) / 360);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(40, 0);
    ctx.lineTo(size * 0.49, 0);
    ctx.stroke();
  }
  ctx.restore();

  // Outer railway minute track
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.455, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, size * 0.425, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2 - Math.PI / 2;
    const isHour = i % 5 === 0;
    const r1 = size * 0.425;
    const r2 = size * 0.455;
    ctx.lineWidth = isHour ? 3.5 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  // Brand typography on dial (for solid & GMT dials)
  if (!isSkeleton) {
    ctx.globalAlpha = 0.92;
    ctx.fillStyle = accentColor;
    ctx.textAlign = 'center';
    ctx.font = '600 30px "Bodoni Moda", Georgia, serif';
    ctx.fillText('MAISON VALCOU', cx, cy - size * 0.16);

    ctx.globalAlpha = 0.68;
    ctx.font = '500 18px "IBM Plex Mono", monospace';
    ctx.fillText('GENEVA', cx, cy + size * 0.2);

    ctx.globalAlpha = 0.45;
    ctx.font = '400 14px "IBM Plex Mono", monospace';
    ctx.fillText('SWISS MADE', cx, cy + size * 0.36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function createSunrayBumpTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.translate(cx, cy);
  for (let i = 0; i < 240; i++) {
    ctx.rotate((Math.PI * 2) / 240);
    ctx.strokeStyle = i % 2 === 0 ? '#989898' : '#686868';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(20, 0);
    ctx.lineTo(size * 0.49, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function createLeatherBumpTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#707070';
  ctx.fillRect(0, 0, size, size);

  // Pebbled grain
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      const shade = 100 + Math.floor(Math.sin(x * 0.7 + y * 1.3) * 35);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 4, 3.2, 2.4, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Subtle perimeter stitching lines
  ctx.strokeStyle = '#d4d4d4';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(22, 0);
  ctx.lineTo(22, size);
  ctx.moveTo(size - 22, 0);
  ctx.lineTo(size - 22, size);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}
