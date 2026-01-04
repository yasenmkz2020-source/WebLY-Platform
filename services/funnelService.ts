import { Funnel, CreateFunnelDTO } from '../funnelTypes';
import { FunnelData, FunnelPage } from '../types';

export const funnelService = {
    // 1. LIST FUNNELS
    getFunnels: async (): Promise<Funnel[]> => {
        try {
            const res = await fetch('/api/funnels', { cache: 'no-store' });
            if (!res.ok) return [];
            const data = await res.json();
            return data.map((f: any) => ({
                id: f.id,
                userId: f.user_id,
                name: f.name,
                domain: f.domain,
                goal: f.type || 'lead',
                currency: 'LYD',
                status: f.status || 'draft',
                stepsCount: f.steps_count || 0,
                conversions: 0,
                revenue: 0,
                createdAt: f.created_at,
                updatedAt: f.updated_at
            }));
        } catch (e) {
            console.error(e);
            return [];
        }
    },

    // 2. CREATE FUNNEL
    createFunnel: async (dto: CreateFunnelDTO): Promise<Funnel> => {
        const res = await fetch('/api/funnels', {
            method: 'POST',
            body: JSON.stringify({
                name: dto.name,
                domain: dto.domain,
                initialPages: (dto as any).initialPages
            })
        });
        if (!res.ok) throw new Error('Failed to create');
        const data = await res.json();
        return {
            id: data.id,
            userId: data.user_id,
            name: data.name,
            domain: data.domain,
            goal: data.type,
            status: 'active',
            stepsCount: 1,
            currency: 'LYD',
            conversions: 0,
            revenue: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    },

    // 3. GET FULL FUNNEL (For Editor)
    getFullFunnel: async (id: string): Promise<FunnelData | null> => {
        try {
            console.log(`[FunnelService] Fetching full funnel details for ID: ${id}`);
            const res = await fetch(`/api/funnels/${id}`, { cache: 'no-store' });

            if (!res.ok) {
                console.error(`[FunnelService] Error fetching funnel: ${res.status} ${res.statusText}`);
                const text = await res.text();
                console.error(`[FunnelService] Response body: ${text}`);
                return null;
            }

            const data = await res.json();
            console.log(`[FunnelService] Success. Received data for funnel: ${data?.id}`);

            if (!data) return null;

            const dbPages = data.funnel_pages || [];

            // Map DB Pages to Editor Pages
            const mappedPages = dbPages.map((p: any) => {
                // Handle JSON content safely
                let sections = [];
                if (p.content && typeof p.content === 'object') {
                    sections = p.content.elements || [];
                } else if (typeof p.content === 'string') {
                    try { sections = JSON.parse(p.content).elements || []; } catch (e) { }
                }

                return {
                    id: p.id,
                    name: p.name,
                    type: p.type,
                    sections: sections
                };
            });

            // Sort pages by order
            mappedPages.sort((a: any, b: any) => (a.order || 0) - (b.order || 0));

            return {
                id: data.id,
                name: data.name,
                brandColor: '#7c3aed',
                template: 'custom',
                productName: '',
                productDescription: '',
                price: 0,
                type: (data.type || 'course') as any,
                headline: data.name,
                createdAt: data.created_at,
                pages: mappedPages as FunnelPage[]
            };
        } catch (e) {
            console.error('[FunnelService] Exception loading funnel:', e);
            return null;
        }
    },

    // Stubs to prevent errors
    getFunnel: async (id: string) => (await fetch(`/api/funnels/${id}`)).json(),
    saveFullFunnel: async () => { },
    updateFunnelStatus: async () => { },
    updateFunnel: async () => { },
    duplicateFunnel: async () => { throw new Error('Not implemented'); },
    deleteFunnel: async (id: string) => {
        const res = await fetch(`/api/funnels/${id}`, { method: 'DELETE' });
        if (!res.ok) throw new Error('Failed to delete');
    },
    getFunnelPages: async () => [],
    addFunnelPage: async () => ({ id: 'new', type: 'landing', name: 'New Page', sections: [] }),
    reorderPages: async () => { },
    getFunnelStats: async () => ({}),
    getLeads: async () => [],
    getSales: async () => []
};
