import React, { useEffect, useState } from 'react';
import { Clock, Edit, Upload, ShoppingCart, Globe, CheckCircle, Activity, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';

interface ActivityItem {
    id: number;
    user: string;
    action: string;
    object: string;
    amount?: string;
    time: string;
    type: 'edit' | 'publish' | 'sale' | 'upload';
}

export const ActivityWidget: React.FC = () => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchActivity = async () => {
            try {
                const response = await fetch('/api/user/activity');
                if (response.ok) {
                    const data = await response.json();
                    setActivities(data);
                }
            } catch (error) {
                console.error("Failed to fetch activity", error);
            } finally {
                setLoading(false);
            }
        };

        fetchActivity();
    }, []);

    const getIcon = (type: string) => {
        switch (type) {
            case 'edit': return <Edit size={16} className="text-blue-500" />;
            case 'publish': return <Globe size={16} className="text-green-500" />;
            case 'sale': return <ShoppingCart size={16} className="text-violet-500" />;
            case 'upload': return <Upload size={16} className="text-orange-500" />;
            default: return <Activity size={16} className="text-gray-500" />;
        }
    };

    const getBgColor = (type: string) => {
        switch (type) {
            case 'edit': return 'bg-blue-50 dark:bg-blue-900/20';
            case 'publish': return 'bg-green-50 dark:bg-green-900/20';
            case 'sale': return 'bg-violet-50 dark:bg-violet-900/20';
            case 'upload': return 'bg-orange-50 dark:bg-orange-900/20';
            default: return 'bg-gray-50 dark:bg-gray-800';
        }
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
            <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Clock size={20} className="text-violet-600" />
                    النشاط الأخير
                </h3>
                <button className="text-sm text-violet-600 hover:text-violet-700 font-medium">عرض الكل</button>
            </div>

            <div className="space-y-4">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="animate-pulse flex items-center gap-4">
                            <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-700"></div>
                            <div className="flex-1 space-y-2">
                                <div className="h-4 bg-gray-100 dark:bg-gray-700 rounded w-3/4"></div>
                                <div className="h-3 bg-gray-100 dark:bg-gray-700 rounded w-1/2"></div>
                            </div>
                        </div>
                    ))
                ) : (
                    activities.map((item, idx) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.1 }}
                            className="flex items-start gap-4 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors group cursor-default"
                        >
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${getBgColor(item.type)}`}>
                                {getIcon(item.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed">
                                    <span className="font-bold text-gray-900 dark:text-white">{item.user}</span>{' '}
                                    <span className="text-gray-500">{item.action === 'شراء' ? 'سجل' : 'قام بـ'} {item.action}</span>{' '}
                                    <span className="font-medium text-violet-600 dark:text-violet-400 group-hover:underline">{item.object}</span>
                                </p>
                                {item.amount && (
                                    <div className="mt-1 flex items-center gap-1 text-xs font-bold text-green-600 bg-green-50 dark:bg-green-900/20 px-2 py-0.5 rounded-full w-fit">
                                        <ShoppingCart size={10} />
                                        {item.amount}
                                    </div>
                                )}
                                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                                    {item.time}
                                </p>
                            </div>
                        </motion.div>
                    ))
                )}
            </div>

            {!loading && activities.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                    لا يوجد نشاط حديث
                </div>
            )}
        </div>
    );
};
