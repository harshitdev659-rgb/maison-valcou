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

export interface SiteConfig {
  brand: {
    name: string;
    city: string;
  };
  nav: {
    links: { label: string; href: string }[];
  };
  hero: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    ctaLabel: string;
  };
  anatomy: {
    eyebrow: string;
    title: string;
    hint: string;
    hotspots: InspectHotspot[];
  };
  collection: {
    eyebrow: string;
    variantLabel: string;
    ctaLabel: string;
  };
  watches: WatchModel[];
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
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
  cinematic: {
    captions: {
      hook: string;
      hero: string;
      anatomy: string;
      collection: string;
    };
    pausedHint: string;
  };
}
