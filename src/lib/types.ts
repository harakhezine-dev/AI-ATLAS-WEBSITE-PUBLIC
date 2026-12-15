export interface Category {
  id: string;
  name: string;
  shortName: string;
  icon: string;
  description: string;
}

export type PricingTier = 'Free' | 'Freemium' | 'Paid' | 'Open Source' | 'Source Available' | 'Open Weights' | 'Enterprise';

export interface ClaimSource {
  claim: string;
  claimMy: string;
  sourceUrl: string;
}

export interface PricingOption {
  plan: string;
  planMy: string;
  price: string;
  billing: string;
  billingMy: string;
  note?: string;
  noteMy?: string;
  sourceUrl: string;
}

export interface VerificationEvidence {
  productUrl: string;
  pricingUrl?: string;
  docsUrls?: string[];
  claimSources?: ClaimSource[];
  verifiedAt: string;
  notes: string;
}

export interface AITool {
  slug: string;
  name: string;
  developer: string;
  category: string;
  tagline: string;
  summary: string;
  capabilities: string[];
  useCases: string[];
  pricingTier: PricingTier;
  pricingSummary: string;
  pricingOptions?: PricingOption[];
  platforms: string[];
  strengths: string[];
  limitations: string[];
  officialUrl: string;
  featured: boolean;
  verificationStatus: 'Verified Official' | 'Pending Verification';
  verifiedAt: string;
  verificationEvidence?: VerificationEvidence;
}

export interface UseCase {
  id: string;
  role: string;
  goal: string;
  recommendedStack: string[];
  workflow: string[];
  estimatedCost: string;
}

export interface LearningTrack {
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  badge: string;
  title: string;
  duration: string;
  summary: string;
  modules: string[];
}

export interface AIUpdate {
  id: string;
  date: string;
  source: string;
  sourceType: 'Primary Official' | 'Secondary Third-Party Analysis';
  category: string;
  title: string;
  summary: string;
  sourceUrl: string;
}
