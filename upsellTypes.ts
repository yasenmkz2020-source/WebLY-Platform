export interface UpsellFunnel {
    id: string;
    name: string;
    checkoutPageId: string | null; // The regular funnel page that triggers this
    rootNodeId: string;
    isActive: boolean;
    nodes: FlowNode[];
    createdAt: string;
}

export type NodeType = 'START' | 'PAGE' | 'CONDITION';

export interface FlowNode {
    id: string;
    type: NodeType;
    position: { x: number; y: number };
    data: {
        label?: string; // For Start node

        // PAGE specifics
        linkedPageId?: string; // ID of the existing funnel page
        price?: number;
        currency?: string;
        buttonText?: string;
        autoForwardTimer?: number;

        // CONDITION specifics
        conditionType?: 'DECLINED' | 'TIMER_EXPIRED' | 'COUNTRY_MATCH';
        action?: 'NEXT_NODE' | 'RETRY' | 'END_FUNNEL';
    };

    // Connections
    nextNodeId?: string | null;  // "Yes", "Next", or default path
    altNodeId?: string | null;   // "No", "Decline" (for Conditions/Upsells)
}

// Mock Database for Upsell Funnels
export const MOCK_UPSELL_FUNNELS: UpsellFunnel[] = [
    {
        id: 'uf-1',
        name: 'قمع ترقية للمنتج أ',
        checkoutPageId: 'page-1',
        rootNodeId: 'node-start',
        isActive: true,
        createdAt: new Date().toISOString(),
        nodes: [
            {
                id: 'node-start',
                type: 'START',
                position: { x: 50, y: 300 },
                data: { label: 'إتمام الشراء بنجاح' },
                nextNodeId: null
            }
        ]
    }
];
