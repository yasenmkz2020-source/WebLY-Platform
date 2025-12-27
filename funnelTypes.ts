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
    type?: 'lead' | 'sale';
    headline?: string;
    price?: number;
    seoTitle?: string;
    seoDescription?: string;
    ogImage?: string;
    headCode?: string;
    bodyCode?: string;
}

export interface CreateFunnelDTO {
    name: string;
    domain: string;
    goal: string;
    currency: string;
    initialPages?: any[]; // using any[] to avoid circular dependency or import issues if FunnelPage is not in this file. Ideally should be FunnelPage[]
}
