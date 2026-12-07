export type WatchArchetype = 'dress' | 'skeleton' | 'gmt';

export interface WatchVariant {
  id: string;
  name: string;
  caseColor: string;
  caseMetalness: number;
  caseRoughness: number;
  dialColor: string;
  accentColor: string;
  emberTipColor: string;
  strapColor: string;
  strapType: 'leather' | 'bracelet';
}

export interface WatchSpecRow {
  label: string;
  value: string;
}

export interface WatchModel {
  id: string;
  collection: string;
  name: string;
  reference: string;
  archetype: WatchArchetype;
  caliber: string;
  diameter: string;
  powerReserve: string;
  frequency: string;
  edition: string;
  price: string;
  tagline: string;
  description: string;
  movementDetails: string;
  specsTable: WatchSpecRow[];
  variants: WatchVariant[];
}

export interface ExplodedCallout {
  index: string;
  part: string;
  spec: string;
  detail: string;
}

export interface ProcessStep {
  step: string;
  title: string;
  duration: string;
  summary: string;
}

export interface TestimonialItem {
  id: string;
  quote: string;
  author: string;
  role: string;
  publication: string;
}

export interface SiteConfig {
  brand: {
    name: string;
    shortMark: string;
    city: string;
    founded: string;
    tagline: string;
    conceptNote: string;
  };
  nav: {
    links: { label: string; href: string }[];
    soundOnLabel: string;
    soundOffLabel: string;
  };
  loader: {
    subtitle: string;
  };
  hero: {
    eyebrow: string;
    backdropWord: string;
    headlineLine1: string;
    headlineLine2: string;
    subcopy: string;
    ctaLabel: string;
    timeLabel: string;
    scrollPrompt: string;
  };
  heritage: {
    eyebrow: string;
    title: string;
    lead: string;
    body: string[];
    pillars: { label: string; value: string }[];
  };
  exploded: {
    eyebrow: string;
    title: string;
    subtitle: string;
    callouts: ExplodedCallout[];
  };
  collection: {
    eyebrow: string;
    ctaLabel: string;
    variantLabel: string;
    specsTitle: string;
  };
  craftsmanship: {
    eyebrow: string;
    title: string;
    body: string;
    shaderCaption: string;
    metrics: { label: string; value: string }[];
    processTitle: string;
    processSteps: ProcessStep[];
  };
  watches: WatchModel[];
  testimonials: {
    eyebrow: string;
    sublabel: string;
    items: TestimonialItem[];
  };
  contact: {
    eyebrow: string;
    title: string;
    subtitle: string;
    addressLabel: string;
    address: string;
    emailLabel: string;
    email: string;
    hoursLabel: string;
    hours: string;
    form: {
      nameLabel: string;
      namePlaceholder: string;
      emailLabel: string;
      emailPlaceholder: string;
      modelLabel: string;
      submitLabel: string;
      successBadge: string;
      successBody: string;
      resetLabel: string;
    };
  };
  footer: {
    ctaEyebrow: string;
    ctaHeadline: string;
    ctaButton: string;
    cinematicHint: string;
  };
  cinematic: {
    captions: {
      hook: string;
      hero: string;
      exploded: string;
      macro: string;
      collection: string;
      finale: string;
    };
    pausedHint: string;
  };
}
