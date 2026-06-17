export interface PlatformMetrics {
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
  trend: number[]; // Daily spend over the last 14 days
}

export type MarketingPlatform = 'meta' | 'google' | 'linkedin' | 'ga4';

export interface Campaign {
  id: string;
  name: string;
  platform: MarketingPlatform;
  status: 'active' | 'paused' | 'ended';
  budget: number;
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  ctr: number;
  cpc: number;
  cpa: number;
  roas: number;
}

export interface GTMTag {
  id: string;
  name: string;
  type: 'GA4 Pageview' | 'Meta Pixel Active' | 'Google Ads Conversion' | 'LinkedIn Insight Tag' | 'Hotjar Tracking';
  status: 'healthy' | 'warning' | 'failed';
  latency: number; // ms
  lastTriggered: string; // ISO String or relative time
  details?: string;
}

export interface DashboardData {
  summary: {
    totalSpend: number;
    totalConversions: number;
    avgCTR: number;
    avgCPC: number;
    avgCPA: number;
    avgROAS: number;
    totalClicks: number;
    totalImpressions: number;
  };
  platforms: {
    meta: PlatformMetrics;
    google: PlatformMetrics;
    linkedin: PlatformMetrics;
    ga4: {
      activeUsers: number;
      bounceRate: number;
      avgSessionDuration: number;
      transactions: number;
      revenue: number;
    };
  };
  campaigns: Campaign[];
  gtmTags: GTMTag[];
}

export interface Message {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  insights?: {
    type: 'critical' | 'improvement' | 'positive';
    title: string;
    description: string;
    metricAffected?: string;
  }[];
}

export type IndustryPreset = 'ecom' | 'saas' | 'mobile_app';

export interface ApiCredentials {
  metaToken?: string;
  metaAdAccountId?: string;
  googleAdsId?: string;
  linkedinToken?: string;
  ga4PropertyId?: string;
  mode: 'demo' | 'live';
  preset: IndustryPreset;
}
