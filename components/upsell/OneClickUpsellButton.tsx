import React, { useState, useEffect } from 'react';
import { Loader2, CheckCircle, AlertCircle, CreditCard, Lock } from 'lucide-react';
import { paymentService } from '../../services/paymentService';

interface OneClickButtonProps {
    sessionId: string;
    pageId: string;
    price: number;
    currency: string;
    label?: string;
    onSuccess?: () => void;
    onFailure?: (msg: string) => void;
    className?: string; // Allow custom styling from editor
}

export const OneClickUpsellButton: React.FC<OneClickButtonProps> = ({
    sessionId, pageId, price, currency, label = "نعم، أريد هذه الترقية!", onSuccess, onFailure, className
}) => {
    const [status, setStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCESS' | 'ERROR'>('IDLE');
    const [message, setMessage] = useState('');

    const handleClick = async () => {
        if (status === 'PROCESSING' || status === 'SUCCESS') return;

        setStatus('PROCESSING');
        setMessage('');

        try {
            const response = await paymentService.processUpsellCharge({
                customerSessionId: sessionId,
                upsellPageId: pageId,
                amount: price,
                currency: currency
            });

            if (response.success) {
                setStatus('SUCCESS');
                setMessage(response.message);
                if (onSuccess) onSuccess();
            } else {
                setStatus('ERROR');
                setMessage(response.message);
                if (onFailure) onFailure(response.message);
            }
        } catch (err) {
            setStatus('ERROR');
            setMessage("حدث خطأ في الشبكة.");
        }
    };

    if (status === 'SUCCESS') {
        return (
            <div className={`flex items-center justify-center gap-2 px-6 py-4 bg-green-500 text-white rounded-xl shadow-lg font-bold animate-pulse ${className}`}>
                <CheckCircle size={24} />
                <span>{message}</span>
            </div>
        );
    }

    return (
        <div className="flex flex-col items-center gap-2 w-full">
            <button
                onClick={handleClick}
                disabled={status === 'PROCESSING'}
                className={`group relative w-full flex items-center justify-center gap-3 px-8 py-4 bg-[#7c3aed] hover:bg-[#6d28d9] text-white rounded-xl text-xl font-bold shadow-xl shadow-violet-200 transition-all active:scale-95 disabled:opacity-80 disabled:cursor-not-allowed overflow-hidden ${className ? className : ''}`}
            >
                {/* Shiny Effect */}
                <div className="absolute inset-0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite] bg-gradient-to-r from-transparent via-white/20 to-transparent z-0"></div>

                <div className="relative z-10 flex items-center gap-3">
                    {status === 'PROCESSING' ? (
                        <>
                            <Loader2 className="animate-spin" size={24} />
                            <span>جاري المعالجة...</span>
                        </>
                    ) : (
                        <>
                            <CreditCard size={24} />
                            <span>{label} - <span className="opacity-90">{price} {currency}</span></span>
                        </>
                    )}
                </div>
            </button>

            {status === 'ERROR' && (
                <div className="flex items-center gap-2 text-red-500 text-sm font-bold bg-red-50 px-3 py-1 rounded-full animate-in slide-in-from-top-2 fade-in">
                    <AlertCircle size={14} />
                    {message}
                </div>
            )}

            {status === 'IDLE' && (
                <div className="flex items-center gap-1 text-[10px] text-gray-400">
                    <Lock size={10} />
                    تسوق آمن ومشفر 100%
                </div>
            )}
        </div>
    );
};
