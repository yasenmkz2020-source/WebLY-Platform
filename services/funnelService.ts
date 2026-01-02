import { Funnel, CreateFunnelDTO } from '../funnelTypes';
import { FunnelData } from '../types';

// 🔥 DEBUG SERVICE - BYPASSES DATABASE ENTIRELY 🔥
export const funnelService = {
    // 1. GET FUNNELS (List)
    getFunnels: async (): Promise<Funnel[]> => {
        return [{
            id: 'debug-funnel',
            userId: 'user-1',
            name: 'Debug Funnel',
            domain: 'debug.webly.ly',
            goal: 'lead',
            currency: 'LYD',
            status: 'active',
            stepsCount: 1,
            conversions: 0,
            revenue: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        }];
    },

    // 2. CREATE FUNNEL (Fake)
    createFunnel: async (dto: CreateFunnelDTO): Promise<Funnel> => {
        return {
            id: 'new-debug-funnel',
            userId: 'user-1',
            name: dto.name,
            domain: dto.domain,
            goal: 'lead',
            currency: 'LYD',
            status: 'active',
            stepsCount: 1,
            conversions: 0,
            revenue: 0,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
    },

    // 3. GET FULL FUNNEL (The Critical Part)
    getFullFunnel: async (id: string): Promise<FunnelData | null> => {
        console.log("🚀 DEBUG SERVICE: Returning Hardcoded Data for ID:", id);

        return {
            id: id,
            name: "Debug Funnel",
            brandColor: '#7c3aed',
            template: 'custom',
            productName: 'Debug Product',
            productDescription: 'Testing mode',
            price: 0,
            type: 'course' as any,
            headline: "Debug Headline",
            createdAt: new Date().toISOString(),
            // HARDCODED PAGE STRUCTURE
            pages: [
                {
                    id: "debug-page-1",
                    name: "Test Page",
                    type: "landing",
                    sections: [
                        {
                            id: "hero-section",
                            type: "section",
                            content: {
                                headline: "🎉 IT WORKS! 🎉",
                                subheadline: "If you see this, the Editor is fine. The issue is in the API."
                            },
                            style: {
                                padding: "80px 20px",
                                textAlign: "center",
                                backgroundColor: "#f0fdf4",
                                color: "#166534"
                            }
                        } as any
                    ]
                }
            ]
        };
    },

    // STUBS (To prevent TypeScript errors)
    getFunnel: async (id: string) => ({ id, name: 'Debug' }),
    saveFullFunnel: async (data: any) => console.log('Saved:', data),
    updateFunnelStatus: async () => { },
    updateFunnel: async () => { },
    duplicateFunnel: async () => { throw new Error('Not implemented'); },
    deleteFunnel: async () => { },
    getFunnelPages: async () => [],
    addFunnelPage: async () => ({ id: 'new', type: 'landing', name: 'New Page', sections: [] }),
    reorderPages: async () => { },
    getFunnelStats: async () => ({}),
    getLeads: async () => [],
    getSales: async () => []
};
