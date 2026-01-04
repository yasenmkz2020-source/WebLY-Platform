import React from 'react';
import { FunnelBlock } from '../../types';

interface CheckoutFormElementProps {
    block: FunnelBlock;
}

export const CheckoutFormElement: React.FC<CheckoutFormElementProps> = ({ block }) => {
    return (
        <div className="p-8 border-2 border-dashed border-slate-300 rounded bg-slate-50 flex items-center justify-center min-h-[150px]">
            <div className="text-center">
                <p className="font-bold text-slate-500">Checkout Form Placeholder</p>
                <p className="text-xs text-slate-400">This component will render the checkout form.</p>
            </div>
        </div>
    );
};
