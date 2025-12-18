import React from 'react';
import { FunnelBlock } from '../../types';
import { Check, AlertTriangle } from 'lucide-react';

interface UpsellBlockProps {
    block: FunnelBlock;
}

export const UpsellBlock: React.FC<UpsellBlockProps> = ({ block }) => {
    const { headline, subheadline, price, comparePrice, currency, buttonText, imageUrl, benefits, offerTitle } = block.content;
    const style = block.style as any;

    return (
        <div className="w-full text-center p-6 border-2 border-dashed border-violet-300 bg-white rounded-xl relative overflow-hidden" style={style}>
            {/* Top Banner */}
            <div className="bg-yellow-400 text-yellow-900 font-bold text-sm py-2 px-4 inline-block rounded-b-lg absolute top-0 left-1/2 -translate-x-1/2 shadow-sm">
                {offerTitle || 'عرض خاص لمرة واحدة (OTO)'}
            </div>

            <div className="mt-8 mb-6 space-y-2">
                {headline && <h2 className="text-2xl font-black text-gray-900">{headline}</h2>}
                {subheadline && <p className="text-gray-500 text-sm">{subheadline}</p>}
            </div>

            <div className="grid md:grid-cols-2 gap-6 items-center text-right">
                {/* Image Area */}
                <div className="bg-gray-100 rounded-lg aspect-video flex items-center justify-center overflow-hidden">
                    {imageUrl ? (
                        <img src={imageUrl} alt="Offer" className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-gray-400 flex flex-col items-center">
                            <span className="text-xs">Product Image</span>
                        </div>
                    )}
                </div>

                {/* Details */}
                <div>
                    <div className="mb-4">
                        <span className="text-gray-400 line-through text-lg mr-2">{currency}{comparePrice}</span>
                        <span className="text-3xl font-bold text-violet-600">{currency}{price}</span>
                    </div>

                    {benefits && Array.isArray(benefits) && benefits.length > 0 && (
                        <ul className="space-y-2 mb-6">
                            {benefits.map((b: string, i: number) => (
                                <li key={i} className="flex items-center gap-2 text-sm text-gray-700">
                                    <Check size={16} className="text-green-500 shrink-0" /> {b}
                                </li>
                            ))}
                        </ul>
                    )}

                    <button className="w-full py-3 bg-green-500 hover:bg-green-600 text-white font-bold rounded-lg shadow-lg transform transition hover:-translate-y-1 mb-3">
                        {buttonText || 'Add to Order'}
                    </button>

                    <p className="text-xs text-gray-400 cursor-pointer hover:underline text-center">
                        No thanks, I don't want this offer
                    </p>
                </div>
            </div>
        </div>
    );
};
