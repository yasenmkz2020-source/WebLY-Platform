
export interface MarketingContact {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    phone?: string;
    tags: string[]; // List of tag IDs
    customFields: Record<string, any>;
    status: 'SUBSCRIBED' | 'UNSUBSCRIBED' | 'BOUNCED';
    sourceFunnelId?: string;
    createdAt: string;
    lastActivityAt: string;
}

export interface MarketingTag {
    id: string;
    name: string;
    color: string;
    count: number; // Computed on fetch
    description?: string;
}

export type ActivityType =
    | 'VIEW_PAGE'
    | 'SUBMIT_FORM'
    | 'PURCHASE'
    | 'CLICK_EMAIL'
    | 'OPEN_EMAIL'
    | 'ADD_TAG'
    | 'REMOVE_TAG';

export interface ContactActivity {
    id: string;
    contactId: string;
    type: ActivityType;
    details: Record<string, any>;
    timestamp: string;
}

export interface MarketingStats {
    totalContacts: number;
    newContactsToday: number;
    activeSegments: number;
}
