/**
 * KargoTrack — Domain Configuration
 * ---------------------------------
 * Single source of truth for the brand, product domain, and the set of
 * headline capabilities surfaced in the UI shell (sidebar promo, header
 * brand, README badges). Everything here is intentionally UNIQUE to
 * KargoTrack so the Material 3 theming stays domain-specific.
 */
export interface DomainConfig {
  /** Display brand name used in the app bar, README H1, and marketing copy. */
  appName: string;
  /** One-line product promise rendered under the brand. */
  tagline: string;
  /** Canonical product domain slug (used for CORS / SEO / metadata). */
  domain: string;
  /** Primary M3 hue key — drives the tonal accent across the workspace. */
  accent: 'green';
  /** Headline feature labels shown in the UI shell & README feature grid. */
  features: string[];
}

export const domainConfig: DomainConfig = {
  appName: 'KargoTrack',
  tagline: 'Platform SaaS manajemen armada & pelacakan logistik real-time',
  domain: 'fleet-logistics',
  accent: 'green',
  features: [
    'Google Maps live',
    'GPS ingest',
    'Dispatch',
    'Swagger API',
  ],
};

export default domainConfig;
