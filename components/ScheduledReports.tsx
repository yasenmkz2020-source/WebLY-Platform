import React, { useState, useEffect } from 'react';
import { Calendar, Mail, FileText, Check, Clock, Trash2, Plus } from 'lucide-react';
import { funnelService } from '../services/funnelService';
import { Funnel } from '../funnelTypes';

interface ScheduledReport {
    id: string;
    funnelId: string;
    funnelName: string;
    frequency: 'weekly' | 'monthly';
    email: string;
    lastSent?: string;
    nextRun: string;
}

export const ScheduledReports: React.FC = () => {
    const [reports, setReports] = useState<ScheduledReport[]>([]);
    const [funnels, setFunnels] = useState<Funnel[]>([]);

    // Form State
    const [selectedFunnel, setSelectedFunnel] = useState('');
    const [frequency, setFrequency] = useState<'weekly' | 'monthly'>('weekly');
    const [email, setEmail] = useState('');
    const [isCreating, setIsCreating] = useState(false);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        const f = await funnelService.getFunnels();
        setFunnels(f);

        const stored = localStorage.getItem('webly_reports');
        if (stored) {
            setReports(JSON.parse(stored));
        }
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        const funnel = funnels.find(f => f.id === selectedFunnel);
        if (!funnel || !email) return;

        const newReport: ScheduledReport = {
            id: Math.random().toString(36).substr(2, 9),
            funnelId: funnel.id,
            funnelName: funnel.name,
            frequency,
            email,
            nextRun: new Date(Date.now() + (frequency === 'weekly' ? 7 : 30) * 24 * 60 * 60 * 1000).toISOString()
        };

        const updated = [...reports, newReport];
        setReports(updated);
        localStorage.setItem('webly_reports', JSON.stringify(updated));

        // Reset
        setIsCreating(false);
        setSelectedFunnel('');
        setEmail('');
    };

    const handleDelete = (id: string) => {
        if (confirm('هل أنت متأكد من حذف هذا التقرير المجدول؟')) {
            const updated = reports.filter(r => r.id !== id);
            setReports(updated);
            localStorage.setItem('webly_reports', JSON.stringify(updated));
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-bold mb-1">التقارير المجدولة</h2>
                    <p className="text-gray-500 text-sm">استلم تقارير أداء دورية عبر البريد الإلكتروني.</p>
                </div>
                {!isCreating && (
                    <button
                        onClick={() => setIsCreating(true)}
                        className="bg-violet-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 hover:bg-violet-700 transition"
                    >
                        <Plus size={18} /> تقرير جديد
                    </button>
                )}
            </div>

            {isCreating && (
                <div className="p-6 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700">
                    <form onSubmit={handleCreate} className="space-y-4 max-w-lg">
                        <div>
                            <label className="block text-sm font-bold mb-2">القمع</label>
                            <select
                                value={selectedFunnel}
                                onChange={(e) => setSelectedFunnel(e.target.value)}
                                className="w-full p-2 rounded-lg border dark:bg-gray-800"
                                required
                            >
                                <option value="">اختر القمع...</option>
                                {funnels.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                            </select>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-bold mb-2">التكرار</label>
                                <select
                                    value={frequency}
                                    onChange={(e) => setFrequency(e.target.value as any)}
                                    className="w-full p-2 rounded-lg border dark:bg-gray-800"
                                >
                                    <option value="weekly">أسبوعي</option>
                                    <option value="monthly">شهري</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-bold mb-2">البريد الإلكتروني</label>
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full p-2 rounded-lg border dark:bg-gray-800"
                                    placeholder="name@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                            <button type="submit" className="bg-violet-600 text-white px-6 py-2 rounded-lg font-bold">حفظ</button>
                            <button type="button" onClick={() => setIsCreating(false)} className="bg-gray-200 text-gray-700 px-4 py-2 rounded-lg font-bold dark:bg-gray-700 dark:text-gray-300">إلغاء</button>
                        </div>
                    </form>
                </div>
            )}

            <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {reports.length === 0 ? (
                    <div className="p-12 text-center text-gray-400">
                        <FileText size={48} className="mx-auto mb-4 opacity-50" />
                        <p>لا توجد تقارير مجدولة حالياً.</p>
                    </div>
                ) : (
                    reports.map(report => (
                        <div key={report.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-900/50 transition">
                            <div className="flex items-start gap-4">
                                <div className="p-3 bg-violet-100 text-violet-600 rounded-lg dark:bg-violet-900/20">
                                    <Calendar size={24} />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg mb-1">{report.funnelName}</h3>
                                    <div className="flex flex-wrap gap-4 text-sm text-gray-500">
                                        <span className="flex items-center gap-1"><Clock size={14} /> كل {report.frequency === 'weekly' ? 'أسبوع' : 'شهر'}</span>
                                        <span className="flex items-center gap-1"><Mail size={14} /> {report.email}</span>
                                        {report.lastSent && <span className="flex items-center gap-1 text-green-600"><Check size={14} /> أرسل: {new Date(report.lastSent).toLocaleDateString()}</span>}
                                    </div>
                                </div>
                            </div>
                            <button onClick={() => handleDelete(report.id)} className="text-gray-400 hover:text-red-500 p-2"><Trash2 size={20} /></button>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};
