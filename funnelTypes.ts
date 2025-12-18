export type FunnelStatus = 'active' | 'draft' | 'inactive';

export interface Funnel {
    id: string;
    userId: string;
    name: string;
    domain: string;
    goal: string; // 'build_audience' | 'sell' | 'custom' | 'webinar'
    currency: string;
    status: FunnelStatus;
    stepsCount: number;
    conversions: number; // For "AI suggestions badge" context or simple stats
    revenue: number;
    createdAt: string; // ISO Date string
    updatedAt: string;
    isArchived?: boolean;
}

export interface CreateFunnelDTO {
    name: string;
    domain: string;
    goal: string;
    currency: string;
}
