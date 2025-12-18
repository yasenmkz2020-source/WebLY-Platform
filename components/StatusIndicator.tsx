import React, { useEffect, useState } from 'react';
import { CheckCircle, AlertTriangle, XCircle } from 'lucide-react';

interface SystemStatus {
    status: 'operational' | 'partial' | 'down';
    message: string;
}

export const StatusIndicator: React.FC = () => {
    const [statusData, setStatusData] = useState<SystemStatus | null>(null);

    useEffect(() => {
        fetch('/api/status')
            .then(res => res.json())
            .then(data => setStatusData(data))
            .catch(err => console.error("Failed to fetch status", err));
    }, []);

    if (!statusData) return null;

    let color = 'bg-green-500';
    let icon = <CheckCircle size={14} className="text-green-500" />;

    if (statusData.status === 'partial') {
        color = 'bg-orange-500';
        icon = <AlertTriangle size={14} className="text-orange-500" />;
    } else if (statusData.status === 'down') {
        color = 'bg-red-500';
        icon = <XCircle size={14} className="text-red-500" />;
    }

    return (
        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/10 hover:bg-white/10 transition-colors cursor-help group relative">
            <span className={`w-2 h-2 rounded-full ${color} animate-pulse shadow-[0_0_8px_rgba(34,197,94,0.5)]`}></span>
            <span className="text-xs font-medium text-gray-400 group-hover:text-white transition-colors">حالة المنصة: {statusData.status === 'operational' ? 'ممتازة' : statusData.status === 'partial' ? 'صيانة' : 'تنبيه'}</span>

            {/* Tooltip */}
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] px-3 py-2 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-xl border border-gray-700">
                {statusData.message}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-gray-900 border-r border-b border-gray-700 rotate-45"></div>
            </div>
        </div>
    );
};
