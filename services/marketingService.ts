
import { MarketingContact, MarketingTag, ContactActivity, MarketingStats } from '../marketingTypes';

// --- MOCK DATA ---
let MOCK_TAGS: MarketingTag[] = [
    { id: 'tag_1', name: 'New Lead', color: '#8b5cf6', count: 12 },
    { id: 'tag_2', name: 'Customer', color: '#10b981', count: 45 },
    { id: 'tag_3', name: 'VIP', color: '#f59e0b', count: 5 },
];

let MOCK_CONTACTS: MarketingContact[] = [
    {
        id: 'c_1',
        email: 'ahmed@example.com',
        firstName: 'Ahmed',
        lastName: 'Ali',
        phone: '+966551234567',
        tags: ['tag_1'],
        customFields: {},
        status: 'SUBSCRIBED',
        sourceFunnelId: 'funnel_abc',
        createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
        lastActivityAt: new Date().toISOString()
    },
    {
        id: 'c_2',
        email: 'sara@test.com',
        firstName: 'Sara',
        phone: '',
        tags: ['tag_2', 'tag_3'],
        customFields: {},
        status: 'SUBSCRIBED',
        sourceFunnelId: 'funnel_xyz',
        createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
        lastActivityAt: new Date(Date.now() - 86400000).toISOString()
    },
    {
        id: 'c_3',
        email: 'mohammed@mail.com',
        firstName: 'Mohammed',
        lastName: 'Salem',
        tags: [],
        customFields: {},
        status: 'UNSUBSCRIBED',
        sourceFunnelId: 'funnel_abc',
        createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
        lastActivityAt: new Date(Date.now() - 86400000 * 5).toISOString()
    }
];

let MOCK_ACTIVITIES: ContactActivity[] = [
    { id: 'a_1', contactId: 'c_1', type: 'SUBMIT_FORM', details: { formId: 'f_1' }, timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: 'a_2', contactId: 'c_2', type: 'PURCHASE', details: { amount: 97, currency: 'USD' }, timestamp: new Date(Date.now() - 86400000 * 10).toISOString() },
];

export const marketingService = {
    // --- TAGS ---
    getTags: async (): Promise<MarketingTag[]> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        // Recalculate counts
        return MOCK_TAGS.map(tag => ({
            ...tag,
            count: MOCK_CONTACTS.filter(c => c.tags.includes(tag.id)).length
        }));
    },

    createTag: async (tag: Omit<MarketingTag, 'id' | 'count'>): Promise<MarketingTag> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        const newTag: MarketingTag = {
            id: `tag_${Date.now()}`,
            ...tag,
            count: 0
        };
        MOCK_TAGS.push(newTag);
        return newTag;
    },

    deleteTag: async (tagId: string): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        MOCK_TAGS = MOCK_TAGS.filter(t => t.id !== tagId);
        // Remove tag from contacts
        MOCK_CONTACTS = MOCK_CONTACTS.map(c => ({
            ...c,
            tags: c.tags.filter(t => t !== tagId)
        }));
    },

    // --- CONTACTS ---
    getContacts: async (filters?: { tagId?: string, search?: string }): Promise<MarketingContact[]> => {
        await new Promise(resolve => setTimeout(resolve, 600));
        let result = [...MOCK_CONTACTS];

        if (filters?.tagId) {
            result = result.filter(c => c.tags.includes(filters.tagId!));
        }

        if (filters?.search) {
            const lowerSearch = filters.search.toLowerCase();
            result = result.filter(c =>
                c.email.toLowerCase().includes(lowerSearch) ||
                c.firstName?.toLowerCase().includes(lowerSearch) ||
                c.lastName?.toLowerCase().includes(lowerSearch)
            );
        }

        return result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    },

    getContact: async (id: string): Promise<MarketingContact | undefined> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_CONTACTS.find(c => c.id === id);
    },

    addContact: async (contact: Partial<MarketingContact>): Promise<MarketingContact> => {
        await new Promise(resolve => setTimeout(resolve, 500));

        // 1. Check if exists
        const existingIdx = MOCK_CONTACTS.findIndex(c => c.email.toLowerCase() === contact.email?.toLowerCase());

        if (existingIdx !== -1) {
            // UPDATE
            const existing = MOCK_CONTACTS[existingIdx];
            const mergedTags = Array.from(new Set([...existing.tags, ...(contact.tags || [])]));

            const updatedContact = {
                ...existing,
                ...contact,
                id: existing.id, // Preserve ID
                tags: mergedTags,
                lastActivityAt: new Date().toISOString()
            };

            MOCK_CONTACTS[existingIdx] = updatedContact;
            return updatedContact;
        }

        // CREATE
        const newContact: MarketingContact = {
            id: `c_${Date.now()}`,
            email: contact.email!,
            firstName: contact.firstName || '',
            lastName: contact.lastName || '',
            phone: contact.phone || '',
            tags: contact.tags || [],
            customFields: contact.customFields || {},
            status: 'SUBSCRIBED',
            createdAt: new Date().toISOString(),
            lastActivityAt: new Date().toISOString(),
            sourceFunnelId: contact.sourceFunnelId
        };
        MOCK_CONTACTS.push(newContact);
        return newContact;
    },

    updateContact: async (id: string, updates: Partial<MarketingContact>): Promise<MarketingContact | null> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        const idx = MOCK_CONTACTS.findIndex(c => c.id === id);
        if (idx === -1) return null;

        MOCK_CONTACTS[idx] = { ...MOCK_CONTACTS[idx], ...updates };
        return MOCK_CONTACTS[idx];
    },

    deleteContact: async (id: string): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 400));
        MOCK_CONTACTS = MOCK_CONTACTS.filter(c => c.id !== id);
    },

    // --- ACTIVITIES ---
    getActivities: async (contactId: string): Promise<ContactActivity[]> => {
        await new Promise(resolve => setTimeout(resolve, 300));
        return MOCK_ACTIVITIES
            .filter(a => a.contactId === contactId)
            .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    },

    logActivity: async (activity: Omit<ContactActivity, 'id' | 'timestamp'>): Promise<void> => {
        MOCK_ACTIVITIES.push({
            id: `act_${Date.now()}`,
            timestamp: new Date().toISOString(),
            ...activity
        });
    }
};
