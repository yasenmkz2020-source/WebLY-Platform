import { Funnel, CreateFunnelDTO, FunnelStatus } from '../funnelTypes';
import { FunnelData, FunnelPage, PageType } from '../types';

// Initial Mock Data
let MOCK_FUNNELS: Funnel[] = [
    {
        id: 'f_1',
        userId: 'u_1',
        name: 'عرض الجمعة البيضاء',
        domain: 'yaseen.webly.ly',
        goal: 'sell',
        currency: 'LYD',
        status: 'active',
        stepsCount: 3,
        conversions: 154,
        revenue: 4500,
        createdAt: '2023-11-20T10:00:00Z',
        updatedAt: '2023-11-25T14:30:00Z'
    },
    {
        id: 'f_2',
        userId: 'u_1',
        name: 'قائمة الواتساب',
        domain: 'whatsapp.webly.ly',
        goal: 'build_audience',
        currency: 'USD',
        status: 'draft',
        stepsCount: 1,
        conversions: 0,
        revenue: 0,
        createdAt: '2023-12-01T09:15:00Z',
        updatedAt: '2023-12-01T09:15:00Z'
    },
    {
        id: 'f_3',
        userId: 'u_1',
        name: 'دورة التسويق الرقمي',
        domain: 'cal.webly.ly',
        goal: 'webinar',
        currency: 'LYD',
        status: 'inactive',
        stepsCount: 5,
        conversions: 1200,
        revenue: 15000,
        createdAt: '2023-10-15T10:00:00Z',
        updatedAt: '2023-11-01T11:00:00Z'
    }
];

// Mock Detailed Funnel Data (Steps)
let MOCK_FUNNEL_DETAILS: { [key: string]: FunnelPage[] } = {
    'f_1': [
        { id: 'p_1_1', name: 'صفحة الهبوط', type: 'landing', sections: [] },
        { id: 'p_1_2', name: 'صفحة المنتج', type: 'upsell', sections: [] },
        { id: 'p_1_3', name: 'شكرًا لك', type: 'thankyou', sections: [] }
    ]
};

export const funnelService = {
    getFunnels: async (): Promise<Funnel[]> => {
        try {
            const res = await fetch('/api/funnels', { cache: 'no-store' });
            if (!res.ok) {
                console.error('Failed to fetch funnels');
                return [];
            }
            const data = await res.json();

            // Map DB response to Funnel type
            return data.map((f: any) => ({
                id: f.id,
                userId: f.user_id,
                name: f.name,
                domain: f.domain ? `${f.domain}.webly.ly` : `/${f.id}`,
                goal: f.type || 'lead',
                currency: 'LYD',
                status: 'active',
                stepsCount: 1, // Default
                conversions: 0,
                revenue: 0,
                createdAt: f.created_at,
                updatedAt: f.updated_at
            }));
        } catch (e) {
            console.error('Error loading funnels:', e);
            return [];
        }
    },

    getFunnel: async (id: string): Promise<Funnel | undefined> => {
        try {
            const res = await fetch(`/api/funnels/${id}`);
            if (!res.ok) return undefined;
            const data = await res.json();
            return {
                ...data,
                userId: data.user_id,
                createdAt: data.created_at,
                updatedAt: data.updated_at,
                stepsCount: data.pages ? data.pages.length : 0
            };
        } catch (e) {
            return undefined;
        }
    },

    createFunnel: async (dto: CreateFunnelDTO): Promise<Funnel> => {
        try {
            const res = await fetch('/api/funnels', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: dto.name,
                    headline: (dto as any).headline || dto.name,
                    userId: 'u_1'
                })
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.error || 'Failed to create funnel');
            }

            const { funnelId } = await res.json();

            // Return minimal object to satisfy UI
            return {
                id: funnelId,
                userId: 'u_1',
                name: dto.name,
                domain: 'pending...',
                goal: 'custom',
                currency: 'USD',
                status: 'active',
                stepsCount: 1,
                conversions: 0,
                revenue: 0,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
        } catch (error) {
            console.error(error);
            throw error;
        }
    },

    updateFunnelStatus: async (id: string, status: FunnelStatus): Promise<void> => {
        MOCK_FUNNELS = MOCK_FUNNELS.map(f => f.id === id ? { ...f, status } : f);
        return new Promise(resolve => setTimeout(() => resolve(), 400));
    },

    updateFunnel: async (id: string, updates: Partial<Funnel>): Promise<void> => {
        MOCK_FUNNELS = MOCK_FUNNELS.map(f => f.id === id ? { ...f, ...updates } : f);
        return new Promise(resolve => setTimeout(() => resolve(), 400));
    },

    duplicateFunnel: async (id: string): Promise<Funnel> => {
        const original = MOCK_FUNNELS.find(f => f.id === id);
        if (!original) throw new Error('Funnel not found');

        const newId = `f_${Math.floor(Math.random() * 10000)}`;
        const newFunnel: Funnel = {
            ...original,
            id: newId,
            name: `${original.name} (copy)`,
            status: 'draft', // Duplicates start as draft usually
            conversions: 0,
            revenue: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        MOCK_FUNNELS = [newFunnel, ...MOCK_FUNNELS];
        // Copy pages
        if (MOCK_FUNNEL_DETAILS[id]) {
            MOCK_FUNNEL_DETAILS[newId] = JSON.parse(JSON.stringify(MOCK_FUNNEL_DETAILS[id]));
        }
        return new Promise(resolve => setTimeout(() => resolve(newFunnel), 600));
    },

    deleteFunnel: async (id: string): Promise<void> => {
        MOCK_FUNNELS = MOCK_FUNNELS.filter(f => f.id !== id);
        delete MOCK_FUNNEL_DETAILS[id];
        return new Promise(resolve => setTimeout(() => resolve(), 500));
    },

    // --- NEW METHODS FOR MANAGEMENT HUB ---

    getFunnelPages: async (funnelId: string): Promise<FunnelPage[]> => {
        return new Promise(resolve => setTimeout(() => {
            const pages = MOCK_FUNNEL_DETAILS[funnelId] || [];
            resolve(pages);
        }, 300));
    },

    addFunnelPage: async (funnelId: string, type: PageType, name: string): Promise<FunnelPage> => {
        const newPage: FunnelPage = {
            id: `p_${Math.random().toString(36).substr(2, 9)}`,
            type,
            name,
            sections: []
        };
        if (!MOCK_FUNNEL_DETAILS[funnelId]) MOCK_FUNNEL_DETAILS[funnelId] = [];
        MOCK_FUNNEL_DETAILS[funnelId].push(newPage);
        return new Promise(resolve => setTimeout(() => resolve(newPage), 400));
    },

    reorderPages: async (funnelId: string, pageIds: string[]): Promise<void> => {
        // Reorder logic
        const pages = MOCK_FUNNEL_DETAILS[funnelId];
        if (!pages) return;
        const newOrder = [];
        for (const id of pageIds) {
            const p = pages.find(page => page.id === id);
            if (p) newOrder.push(p);
        }
        MOCK_FUNNEL_DETAILS[funnelId] = newOrder;
        return new Promise(resolve => setTimeout(() => resolve(), 300));
    },

    getFunnelStats: async (funnelId: string): Promise<any> => {
        return new Promise(resolve => setTimeout(() => resolve({
            visits: Math.floor(Math.random() * 5000) + 100,
            leads: Math.floor(Math.random() * 500) + 10,
            sales: Math.floor(Math.random() * 200) + 5,
            revenue: Math.floor(Math.random() * 50000) + 1000,
            aov: Math.floor(Math.random() * 150) + 50
        }), 500));
    },

    getLeads: async (funnelId: string): Promise<any[]> => {
        return new Promise(resolve => setTimeout(() => resolve([
            { name: 'محمد أحمد', email: 'mohammed@example.com', date: '2023-12-01' },
            { name: 'سارة علي', email: 'sara@example.com', date: '2023-12-05' },
            { name: 'خالد عمر', email: 'khaled@example.com', date: '2023-12-07' },
            { name: 'نورة سعيد', email: 'nora@example.com', date: '2023-12-08' },
            { name: 'فهد عبدالله', email: 'fahad@example.com', date: '2023-12-09' },
        ]), 600));
    },

    getSales: async (funnelId: string): Promise<any[]> => {
        return new Promise(resolve => setTimeout(() => resolve([
            { id: '#ORD-001', value: 150, status: 'completed', date: '2023-12-01' },
            { id: '#ORD-002', value: 299, status: 'completed', date: '2023-12-02' },
            { id: '#ORD-003', value: 99, status: 'pending', date: '2023-12-05' },
            { id: '#ORD-004', value: 450, status: 'completed', date: '2023-12-08' },
            { id: '#ORD-005', value: 150, status: 'failed', date: '2023-12-10' },
        ]), 600));
    },

    // --- EDITOR METHODS ---

    getFullFunnel: async (id: string): Promise<FunnelData | null> => {
        return new Promise(resolve => setTimeout(() => {
            const metadata = MOCK_FUNNELS.find(f => f.id === id);
            const pages = MOCK_FUNNEL_DETAILS[id] || [];

            if (!metadata) {
                resolve(null);
                return;
            }

            // Convert Funnel (metadata) + Pages -> FunnelData
            // Note: FunnelData usually requires more fields than Funnel, 
            // so we map available ones and fill defaults for others if missing.
            const funnelData: FunnelData = {
                id: metadata.id,
                name: metadata.name,
                brandColor: '#7c3aed', // Default or from metadata if available
                template: 'business',
                productName: 'Example Product',
                productDescription: '',
                price: metadata.price || 0,
                type: metadata.type || 'lead',
                headline: metadata.headline,
                createdAt: metadata.createdAt,
                pages: pages
            };

            resolve(funnelData);
        }, 500));
    },

    saveFullFunnel: async (data: FunnelData): Promise<void> => {
        return new Promise(resolve => setTimeout(() => {
            // 1. Update Metadata
            MOCK_FUNNELS = MOCK_FUNNELS.map(f => {
                if (f.id === data.id) {
                    return {
                        ...f,
                        name: data.name,
                        updatedAt: new Date().toISOString()
                    };
                }
                return f;
            });

            // 2. Update Pages
            MOCK_FUNNEL_DETAILS[data.id] = data.pages;

            resolve();
        }, 800));
    }
};
