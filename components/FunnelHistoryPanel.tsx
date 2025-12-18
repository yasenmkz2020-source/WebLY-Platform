import React, { useState, useEffect } from 'react';
import { History, Clock, User, RotateCcw, CheckCircle } from 'lucide-react';
import { FunnelVersion, FunnelData } from '../types';

interface FunnelHistoryPanelProps {
    funnelId: string;
    currentUser: string;
    onRestore: (version: FunnelData) => void;
    // Helper to refresh when new save happens
    refreshTrigger?: number;
}

export const FunnelHistoryPanel: React.FC<FunnelHistoryPanelProps> = ({ funnelId, currentUser, onRestore, refreshTrigger }) => {
    const [versions, setVersions] = useState<FunnelVersion[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        loadHistory();
    }, [funnelId, refreshTrigger]);

    const loadHistory = () => {
        setLoading(true);
        // Simulate API call
        setTimeout(() => {
            const stored = localStorage.getItem(`webly_history_${funnelId}`);
            if (stored) {
                setVersions(JSON.parse(stored).reverse()); // Newest first
            }
            setLoading(false);
        }, 500);
    };

    const handleRestore = (v: FunnelVersion) => {
        if (confirm(`هل أنت متأكد من استعادة نسخة ${new Date(v.timestamp).toLocaleString()}؟ سيتم فقدان التغييرات غير المحفوظة.`)) {
            onRestore(v.snapshot);

            // Log Restore Event
            const newVersion: FunnelVersion = {
                id: Math.random().toString(36).substr(2, 9),
                funnelId,
                timestamp: new Date().toISOString(),
                user: currentUser,
                action: 'restore',
                snapshot: v.snapshot
            };

            // Add to storage top
            const allVersions = JSON.parse(localStorage.getItem(`webly_history_${funnelId}`) || '[]');
            allVersions.push(newVersion);
            localStorage.setItem(`webly_history_${funnelId}`, JSON.stringify(allVersions));

            loadHistory(); // Refresh
        }
    };

    return (
        <div className="h-full flex flex-col bg-white dark:bg-gray-800" dir="rtl">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-1 flex items-center gap-2">
                    <History size={18} /> سجل التغييرات
                </h3>
                <p className="text-xs text-gray-400">تاريخ العمليات واستعادة النسخ</p>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {loading ? (
                    <div className="text-center py-8 text-gray-400 text-sm">جاري التحميل...</div>
                ) : versions.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-xs">
                        لا يوجد سجل تغييرات لهذا القمع بعد.
                    </div>
                ) : (
                    <div className="relative border-r border-gray-200 dark:border-gray-700 mr-2 space-y-6">
                        {versions.map((v) => (
                            <div key={v.id} className="relative pr-6 group">
                                {/* Dot */}
                                <div className={`absolute -right-1.5 top-1 w-3 h-3 rounded-full border-2 border-white dark:border-gray-800 ${v.action === 'publish' ? 'bg-green-500' : v.action === 'restore' ? 'bg-orange-500' : 'bg-blue-500'}`}></div>

                                <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-1">
                                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase ${v.action === 'publish' ? 'bg-green-100 text-green-700' :
                                                v.action === 'restore' ? 'bg-orange-100 text-orange-700' :
                                                    'bg-blue-100 text-blue-700'
                                            }`}>
                                            {v.action === 'publish' ? 'نشر' : v.action === 'restore' ? 'استعادة' : 'حفظ'}
                                        </span>
                                        <span className="text-[10px] text-gray-400 font-mono">
                                            {new Date(v.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>

                                    <div className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                                        <User size={10} /> {v.user}
                                    </div>
                                    <div className="text-[10px] text-gray-400 mb-3">
                                        {new Date(v.timestamp).toLocaleDateString()}
                                    </div>

                                    <button
                                        onClick={() => handleRestore(v)}
                                        className="w-full py-1.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-violet-600 hover:border-violet-300 flex items-center justify-center gap-1 transition-colors"
                                    >
                                        <RotateCcw size={12} /> استعادة هذه النسخة
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// Start Helper for saving history
export const saveHistorySnapshot = (funnelData: FunnelData, action: 'save' | 'publish', user: string) => {
    const version: FunnelVersion = {
        id: Math.random().toString(36).substr(2, 9),
        funnelId: funnelData.id,
        timestamp: new Date().toISOString(),
        user: user,
        action: action,
        snapshot: JSON.parse(JSON.stringify(funnelData)) // Deep copy
    };

    const key = `webly_history_${funnelData.id}`;
    const currentHistory = JSON.parse(localStorage.getItem(key) || '[]');
    currentHistory.push(version);
    // Limit to last 50 versions to save space
    if (currentHistory.length > 50) currentHistory.shift();

    localStorage.setItem(key, JSON.stringify(currentHistory));
};
