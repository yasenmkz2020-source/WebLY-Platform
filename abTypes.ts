export type ABTestStatus = 'draft' | 'running' | 'paused' | 'concluded';
export type VariantType = 'control' | 'variant';
export type ABTestMetric = 'conversion_rate' | 'revenue_per_visitor' | 'click_rate';

export interface ABVariant {
    id: string;
    testId: string;
    name: string; // e.g., "Original", "AI Headline V1"
    type: VariantType;
    trafficAllocation: number; // 0.0 to 1.0 (for manual splits)
    currentProbability: number; // For Thompson Sampling

    // Stats
    visitors: number;
    conversions: number;
    revenue: number;

    // Computed Bayesian Stats
    conversionRate: number;
    probabilityToWin: number; // Posterior probability this variant is best
    credibleIntervalLO: number; // 95% lower bound
    credibleIntervalHI: number; // 95% upper bound
}

export interface ABTest {
    id: string;
    funnelId: string;
    pageId: string;
    name: string;
    description?: string;
    status: ABTestStatus;
    primaryMetric: ABTestMetric;
    startDate?: string;
    endDate?: string;
    variants: ABVariant[];
    winnerVariantId?: string;
    autoStopEnabled: boolean;
    minSampleRequired: number;
    aiGenerated: boolean;
}

export interface ABTestEvent {
    testId: string;
    variantId: string;
    eventType: 'view' | 'conversion';
    value?: number; // Revenue amount
    timestamp: string;
    visitorId: string;
}

// AI Generation Types
export interface AIVariantSuggestion {
    elementSelector: string; // e.g. "h1.hero-title"
    originalContent: string;
    suggestedContent: string;
    rationale: string;
}
