import * as THREE from 'three';
import { siteConfig } from '../../data/siteConfig';

const dialCache = new Map<string, THREE.CanvasTexture>();
const bezelCache = new Map<string, THREE.CanvasTexture>();
const leatherColorCache = new Map<string, THREE.CanvasTexture>();
let cachedSunrayBump: THREE.CanvasTexture | null = null;
let cachedBrushedMetal: THREE.CanvasTexture | null = null;
let cachedLeatherBump: THREE.CanvasTexture | null = null;
let cachedCaseback: THREE.CanvasTexture | null = null;
let cachedDateDisc: THREE.CanvasTexture | null = null;
let preloaded = false;

export function createDateDiscTexture(): THREE.CanvasTexture {
  if (cachedDateDisc) return cachedDateDisc;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#E8E6E1';
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#07070A';
  ctx.font = '700 62px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('28', size / 2, size / 2 + 2);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  cachedDateDisc = tex;
  return tex;
}

export function createGmtBezelTexture(accentColor: string): THREE.CanvasTexture {
  const existing = bezelCache.get(accentColor);
  if (existing) return existing;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#0E1B3D';
  ctx.fillRect(0, 0, size, size);

  // Subtle top/bottom day-night split on 24-hour insert
  ctx.fillStyle = '#07070A';
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(size, cy);
  ctx.lineTo(size, 0);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fill();

  const rText = size * 0.468;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '700 16px "Instrument Sans", sans-serif';

  for (let h = 0; h < 24; h++) {
    const a = (h / 24) * Math.PI * 2 - Math.PI / 2;
    const tx = cx + Math.cos(a) * rText;
    const ty = cy + Math.sin(a) * rText;
    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(a + Math.PI / 2);

    if (h === 0) {
      // 24h Inverted Triangle
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.moveTo(-10, -10);
      ctx.lineTo(10, -10);
      ctx.lineTo(0, 10);
      ctx.closePath();
      ctx.fill();
    } else if (h % 2 === 0) {
      ctx.fillStyle = '#E8E6E1';
      ctx.fillText(String(h), 0, 0);
    } else {
      ctx.fillStyle = accentColor;
      ctx.beginPath();
      ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  bezelCache.set(accentColor, tex);
  return tex;
}

export function createCasebackTexture(): THREE.CanvasTexture {
  if (cachedCaseback) return cachedCaseback;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  const label = 'MAISON VALCOU · GENEVA · SWISS MADE · SAPPHIRE · 3 ATM · ';
  ctx.fillStyle = '#383838';
  ctx.font = '600 11px "Instrument Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const r = size * 0.46;
  for (let i = 0; i < label.length; i++) {
    const angle = (i / label.length) * Math.PI * 2 - Math.PI / 2;
    ctx.save();
    ctx.translate(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(label[i], 0, 0);
    ctx.restore();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  cachedCaseback = tex;
  return tex;
}

export function createDialTexture(
  dialColor: string,
  accentColor: string,
  isSkeleton: boolean
): THREE.CanvasTexture {
  const key = `${dialColor}_${accentColor}_${isSkeleton}`;
  const existing = dialCache.get(key);
  if (existing) return existing;

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, size * 0.5);
  grad.addColorStop(0, dialColor);
  grad.addColorStop(1, '#070A14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 90; i++) {
    ctx.rotate((Math.PI * 2) / 90);
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.06)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(size * 0.49, 0);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 1.5;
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
    ctx.lineWidth = isHour ? 2.2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
    ctx.stroke();
  }

  if (!isSkeleton) {
    ctx.globalAlpha = 0.98;
    ctx.fillStyle = '#E8E6E1';
    ctx.textAlign = 'center';
    ctx.font = '600 18px "Bodoni Moda", Georgia, serif';
    ctx.fillText('MAISON VALCOU', cx, cy - size * 0.16);

    ctx.globalAlpha = 0.85;
    ctx.fillStyle = accentColor;
    ctx.font = '500 11px "Instrument Sans", sans-serif';
    ctx.fillText('GENEVA', cx, cy + size * 0.2);

    ctx.globalAlpha = 0.6;
    ctx.fillStyle = '#E8E6E1';
    ctx.font = '400 8px "Instrument Sans", sans-serif';
    ctx.fillText('SWISS MADE', cx, cy + size * 0.36);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  dialCache.set(key, tex);
  return tex;
}

export function createSunrayBumpTexture(): THREE.CanvasTexture {
  if (cachedSunrayBump) return cachedSunrayBump;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  ctx.translate(cx, cy);
  for (let i = 0; i < 120; i++) {
    ctx.rotate((Math.PI * 2) / 120);
    ctx.strokeStyle = i % 2 === 0 ? '#9c9c9c' : '#646464';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(16, 0);
    ctx.lineTo(size * 0.49, 0);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  cachedSunrayBump = tex;
  return tex;
}

export function createBrushedMetalTexture(): THREE.CanvasTexture {
  if (cachedBrushedMetal) return cachedBrushedMetal;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 2) {
    const v = 114 + Math.floor((Math.sin(y * 1.9) + Math.cos(y * 0.7)) * 16);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, size, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  cachedBrushedMetal = tex;
  return tex;
}

export function createLeatherBumpTexture(): THREE.CanvasTexture {
  if (cachedLeatherBump) return cachedLeatherBump;
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#6c6c6c';
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      const shade = 96 + Math.floor(Math.sin(x * 0.55 + y * 1.1) * 38);
      ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 4, 3.2, 2.4, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = 4;
  cachedLeatherBump = tex;
  return tex;
}

export function createLeatherColorTexture(baseColor: string): THREE.CanvasTexture {
  const existing = leatherColorCache.get(baseColor);
  if (existing) return existing;

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, size, size);

  for (let y = 0; y < size; y += 10) {
    for (let x = 0; x < size; x += 10) {
      const alpha = 0.03 + Math.abs(Math.sin(x * 0.4 + y * 0.9)) * 0.04;
      ctx.fillStyle = `rgba(255,255,255,${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(x + 5, y + 5, 3.5, 2.5, 0.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  tex.anisotropy = 4;
  leatherColorCache.set(baseColor, tex);
  return tex;
}

export function scheduleBackgroundTextureWarmup(): () => void {
  if (preloaded) return () => {};
  preloaded = true;
  const tasks: Array<() => void> = [
    () => {
      createSunrayBumpTexture();
      createBrushedMetalTexture();
      createLeatherBumpTexture();
      createCasebackTexture();
      createDateDiscTexture();
    },
  ];

  for (const w of siteConfig.watches) {
    const isSkel = w.archetype === 'skeleton';
    for (const v of w.variants) {
      tasks.push(() => {
        createDialTexture(v.dialColor, v.accentColor, isSkel);
        createLeatherColorTexture(v.strapColor);
        if (w.archetype === 'gmt') {
          createGmtBezelTexture(v.accentColor);
        }
      });
    }
  }

  let idx = 0;
  let timer = 0;
  const runNext = () => {
    if (idx >= tasks.length) return;
    tasks[idx++]();
    timer = window.setTimeout(runNext, 45);
  };
  timer = window.setTimeout(runNext, 180);

  return () => window.clearTimeout(timer);
}
