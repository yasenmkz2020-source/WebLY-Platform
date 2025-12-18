import React, { useState, useEffect } from 'react';
import {
    Split, Play, Pause, BarChart2, CheckCircle, Plus,
    ArrowUpRight, AlertTriangle, Wand2, Target, Calendar, X
} from 'lucide-react';
import { abTestService } from '../services/abTestService';
import { ABTest, ABVariant } from '../abTypes';
import { motion, AnimatePresence } from 'framer-motion';

export const ABTestDashboard: React.FC = () => {
    const [tests, setTests] = useState<ABTest[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [selectedTest, setSelectedTest] = useState<ABTest | null>(null);

    useEffect(() => {
        loadTests();
    }, []);

    const loadTests = async () => {
        setIsLoading(true);
        try {
            const data = await abTestService.getTests();
            setTests(data);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateTest = async (testData: any) => {
        // Implement create logic
        setShowCreateModal(false);
        await abTestService.createTest(testData);
        loadTests();
    };

    const handlePromote = async (testId: string, variantId: string) => {
        if (confirm('هل أنت متأكد من تثبيت هذا الخيار وإيقاف الاختبار؟')) {
            await abTestService.promoteVariant(testId, variantId);
            loadTests();
            setSelectedTest(null);
        }
    };

    return (
        <div className="flex-1 bg-gray-50 dark:bg-gray-900 p-6 md:p-10 font-[Cairo] overflow-y-auto" dir="rtl">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                        <Split className="text-violet-600" size={32} />
                        اختبارات A/B الذكية
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">
                        استخدم الذكاء الاصطناعي لتحسين معدلات التحويل تلقائياً.
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white px-6 py-3 rounded-xl font-bold hover:shadow-lg hover:shadow-violet-200 transition-all hover:-translate-y-0.5"
                >
                    <Plus size={20} /> انشاء اختبار جديد
                </button>
            </div>

            {/* AI Credits Banner */}
            <div className="bg-gradient-to-l from-violet-100 to-white dark:from-violet-900/20 dark:to-gray-800 border border-violet-200 dark:border-violet-900/50 p-4 rounded-xl mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-violet-600 rounded-full text-white shadow-lg shadow-violet-300 dark:shadow-none">
                        <Wand2 size={24} />
                    </div>
                    <div>
                        <h4 className="font-bold text-gray-900 dark:text-white">التحسين التلقائي (Auto-Pilot)</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-300">دع الذكاء الاصطناعي يوزع الزيارات بذكاء للأداء الأفضل (Thompson Sampling).</p>
                    </div>
                </div>
                <div className="text-left md:text-right">
                    <span className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 px-3 py-1 rounded-lg text-xs font-bold text-gray-500">
                        رصيد AI: 450 نقطة
                    </span>
                </div>
            </div>

            {/* stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {tests.map(test => (
                    <motion.div
                        layout
                        key={test.id}
                        className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                        onClick={() => setSelectedTest(test)}
                    >
                        <div className="p-5 border-b border-gray-100 dark:border-gray-700 flex justify-between items-start">
                            <div>
                                <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-1">{test.name}</h3>
                                <div className="flex items-center gap-2 text-xs text-gray-500">
                                    <Target size={14} />
                                    <span>{test.primaryMetric === 'conversion_rate' ? 'معدل التحويل' : 'الإيرادات'}</span>
                                    <span className="mx-1">•</span>
                                    <Calendar size={14} />
                                    <span>{test.startDate}</span>
                                </div>
                            </div>
                            <div className={`px-2 py-1 rounded-lg text-xs font-bold flex items-center gap-1 ${test.status === 'running' ? 'bg-green-100 text-green-700 animate-pulse' :
                                    test.status === 'concluded' ? 'bg-gray-100 text-gray-600' : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                {test.status === 'running' ? <Play size={12} fill="currentColor" /> :
                                    test.status === 'concluded' ? <CheckCircle size={12} /> : <Pause size={12} />}
                                {test.status === 'running' ? 'نشط' : test.status === 'concluded' ? 'مكتمل' : 'مسودة'}
                            </div>
                        </div>

                        <div className="p-5">
                            {/* Variants Mini Chart */}
                            <div className="space-y-4">
                                {test.variants.map((variant, idx) => {
                                    const isWinner = test.winnerVariantId === variant.id;
                                    return (
                                        <div key={variant.id} className="relative">
                                            <div className="flex justify-between text-sm mb-1">
                                                <span className={`font-medium flex items-center gap-2 ${isWinner ? 'text-green-600 font-bold' : 'text-gray-700 dark:text-gray-300'}`}>
                                                    {variant.name}
                                                    {isWinner && <CheckCircle size={14} />}
                                                </span>
                                                <span className="text-gray-500">{variant.conversionRate ? (variant.conversionRate * 100).toFixed(1) + '%' : '0%'}</span>
                                            </div>
                                            <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${isWinner ? 'bg-green-500' : idx === 0 ? 'bg-gray-400' : 'bg-violet-500'}`}
                                                    style={{ width: `${Math.min(100, variant.conversionRate * 500)}%` }} // Scaling for visual
                                                ></div>
                                            </div>
                                            {test.status === 'running' && (
                                                <div className="text-[10px] text-gray-400 mt-1 flex justify-between">
                                                    <span>Visits: {variant.visitors}</span>
                                                    <span>Win Prob: {(variant.probabilityToWin * 100).toFixed(1)}%</span>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Detail Modal (Simplified) */}
            <AnimatePresence>
                {selectedTest && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedTest(null)}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white dark:bg-gray-800 w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                            dir="rtl"
                        >
                            <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex justify-between items-center">
                                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{selectedTest.name}</h3>
                                <button onClick={() => setSelectedTest(null)} className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"><X size={24} /></button>
                            </div>

                            <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
                                {/* Left: Stats */}
                                <div>
                                    <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-4 flex items-center gap-2">
                                        <BarChart2 size={20} /> تحليل الأداء
                                    </h4>
                                    <div className="space-y-6">
                                        {selectedTest.variants.map((v, i) => (
                                            <div key={v.id} className={`p-4 rounded-xl border-2 ${selectedTest.winnerVariantId === v.id ? 'border-green-500 bg-green-50 dark:bg-green-900/10' : 'border-gray-100 dark:border-gray-700'}`}>
                                                <div className="flex justify-between items-start mb-2">
                                                    <div>
                                                        <span className="text-xs font-bold uppercase text-gray-400 tracking-wider block mb-1">{v.type}</span>
                                                        <h5 className="font-bold text-lg text-gray-900 dark:text-white">{v.name}</h5>
                                                    </div>
                                                    {selectedTest.status === 'running' && (
                                                        <div className="text-center">
                                                            <div className="text-xs text-gray-400 mb-1">Chance to Win</div>
                                                            <div className={`font-bold text-lg ${v.probabilityToWin > 0.8 ? 'text-green-600' : 'text-gray-600'}`}>
                                                                {(v.probabilityToWin * 100).toFixed(1)}%
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="grid grid-cols-3 gap-2 text-center text-sm py-2 bg-white/50 dark:bg-black/20 rounded-lg">
                                                    <div>
                                                        <div className="text-gray-500 text-xs">الزيارات</div>
                                                        <div className="font-bold">{v.visitors}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-gray-500 text-xs">تحويلات</div>
                                                        <div className="font-bold">{v.conversions}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-gray-500 text-xs">المعدل</div>
                                                        <div className="font-bold text-violet-600">{(v.conversionRate * 100).toFixed(2)}%</div>
                                                    </div>
                                                </div>

                                                {selectedTest.status === 'running' && v.probabilityToWin > 0.9 && (
                                                    <button
                                                        onClick={() => handlePromote(selectedTest.id, v.id)}
                                                        className="w-full mt-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-bold text-sm flex items-center justify-center gap-2"
                                                    >
                                                        <CheckCircle size={16} /> تثبيت كخيار فائز
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Right: Distribution Chart Placeholder */}
                                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 flex flex-col items-center justify-center text-center">
                                    <div className="w-full h-48 bg-white dark:bg-gray-800 rounded-xl mb-4 relative overflow-hidden flex items-end px-4 gap-2">
                                        {/* Fake Bayesian Curves */}
                                        <div className="flex-1 bg-gray-300 dark:bg-gray-600 h-[30%] opacity-50 rounded-t-full mx-1"></div>
                                        <div className="flex-1 bg-violet-500 h-[60%] opacity-80 rounded-t-full mx-1 shadow-lg shadow-violet-500/30"></div>
                                    </div>
                                    <h4 className="font-bold text-gray-800 dark:text-white mb-2">التوزيع الاحتمالي (Posterior)</h4>
                                    <p className="text-sm text-gray-500 max-w-xs">
                                        يوضح هذا الرسم البياني مدى يقين النظام من معدل التحويل الحقيقي لكل متغير. التداخل الأقل يعني ثقة أعلى في الفائز.
                                    </p>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

        </div>
    );
};
