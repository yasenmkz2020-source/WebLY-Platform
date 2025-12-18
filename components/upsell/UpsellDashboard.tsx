import React, { useState } from 'react';
import { UpsellList } from './UpsellList';
import { UpsellCanvas } from './UpsellCanvas';
import { UpsellFunnel } from '../../upsellTypes';

// Mock empty funnel for creation
const createNewFunnel = (): UpsellFunnel => ({
    id: `uf-${Date.now()}`,
    name: 'قمع ترقية جديد',
    checkoutPageId: null,
    rootNodeId: 'node-start',
    isActive: false,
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
});

export const UpsellDashboard: React.FC = () => {
    const [view, setView] = useState<'LIST' | 'EDITOR'>('LIST');
    const [currentFunnel, setCurrentFunnel] = useState<UpsellFunnel | null>(null); // null means creating new

    const handleCreate = () => {
        const newFunnel = createNewFunnel();
        setCurrentFunnel(newFunnel);
        setView('EDITOR');
    };

    const handleEdit = (funnel: UpsellFunnel) => {
        setCurrentFunnel(funnel);
        setView('EDITOR');
    };

    const handleBack = () => {
        setView('LIST');
        setCurrentFunnel(null);
    };

    const handleSave = (funnel: UpsellFunnel) => {
        // In real app, save to API
        console.log('Saved Funnel:', funnel);
        // Optionally update the list cache
        setView('LIST');
    };

    if (view === 'EDITOR' && currentFunnel) {
        return (
            <UpsellCanvas
                funnel={currentFunnel}
                onBack={handleBack}
                onSave={handleSave}
            />
        );
    }

    // Default: List View
    return <UpsellList onCreate={handleCreate} onEdit={handleEdit} />;
};
