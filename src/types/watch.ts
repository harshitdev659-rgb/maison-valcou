export type WatchArchetype = 'dress' | 'skeleton' | 'gmt';

export interface WatchVariant {
  id: string;
  name: string;
  caseColor: string;
  caseMetalness: number;
  caseRoughness: number;
  dialColor: string;
  accentColor: string;
  strapColor: string;
  strapType: 'leather' | 'bracelet';
}

export interface WatchTheme {
  giantWord: string;
  bgColor: string;
  accentColor: string;
}

export interface WatchModel {
  id: string;
  name: string;
  reference: string;
  archetype: WatchArchetype;
  caliber: string;
  diameter: string;
  powerReserve: string;
  price: string;
  description: string;
  theme: WatchTheme;
  variants: WatchVariant[];
}

export interface InspectHotspot {
  id: string;
  label: string;
  description: string;
  anchor: [number, number, number];
  cameraPos: [number, number, number];
  targetPos: [number, number, number];
}

export interface CraftsmanshipDetail {
  id: 'dial' | 'crown' | 'stitching';
  step: string;
  label: string;
  title: string;
  description: string;
  cameraOffset: [number, number, number];
  lookOffset: [number, number, number];
}

export interface SiteConfig {
  brand: {
    name: string;
    city: string;
  };
  nav: {
    links: { label: string; href: string }[];
  };
  wayfinding: {
    chapters: string[];
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    ctaLabel: string;
  };
  craftsmanship: {
    eyebrow: string;
    title: string;
    subtitle: string;
    details: CraftsmanshipDetail[];
  };
  anatomy: {
    eyebrow: string;
    title: string;
    hintDesktop: string;
    hintTouch: string;
    hotspots: InspectHotspot[];
  };
  collection: {
    eyebrow: string;
    materialsTitle: string;
    variantLabel: string;
    ctaLabel: string;
  };
  watches: WatchModel[];
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    atelierAddress: string;
    atelierHours: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      modelLabel: string;
      submitLabel: string;
      successTitle: string;
      successBody: string;
      resetLabel: string;
    };
  };
  footer: {
    note: string;
  };
  notFound: {
    eyebrow: string;
    title: string;
    body: string;
    ctaLabel: string;
  };
  cinematic: {
    captions: {
      hook: string;
      hero: string;
      craftsmanship: string;
      anatomy: string;
      collection: string;
    };
    pausedHint: string;
    touchPausedHint: string;
  };
}
