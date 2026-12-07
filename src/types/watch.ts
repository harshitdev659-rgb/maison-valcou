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
  variants: WatchVariant[];
}

export interface ExplodedCallout {
  index: string;
  part: string;
  spec: string;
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
    headline: string;
    ctaLabel: string;
  };
  exploded: {
    eyebrow: string;
    title: string;
    callouts: ExplodedCallout[];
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
      exploded: string;
      collection: string;
    };
    pausedHint: string;
  };
}
