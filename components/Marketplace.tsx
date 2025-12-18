import React, { useState, useEffect } from 'react';
import { ShoppingBag, Star, Download, Upload, Search, CheckCircle, Tag, DollarSign, Layout } from 'lucide-react';
import { FunnelData } from '../types';
import { Funnel } from '../funnelTypes';
import { funnelService } from '../services/funnelService';

// --- Types ---
interface MarketplaceItem {
    id: string;
    title: string;
    description: string;
    price: number;
    currency: string;
    author: string;
    rating: number;
    sales: number;
    thumbnail: string;
    category: string;
    funnelData: Partial<FunnelData>; // The robust data structure essentially
}

// --- Mock Data ---
const MOCK_MARKETPLACE_ITEMS: MarketplaceItem[] = [
    {
        id: 'tpl_1',
        title: 'قمع بيع كورس احترافي',
        description: 'قمع عالي التحويل مصمم خصيصاً لبيع الدورات التعليمية والكورسات.',
        price: 150,
        currency: 'LYD',
        author: 'أحمد خبير التسويق',
        rating: 4.8,
        sales: 320,
        category: 'Education',
        thumbnail: 'https://placehold.co/600x400/7c3aed/white?text=Course+Funnel',
        funnelData: { name: 'قمع الكورس (مشترى)' }
    },
    {
        id: 'tpl_2',
        title: 'صفحة هبوط منتج مادي',
        description: 'تصميم عصري وجذاب لعرض المنتجات المادية وزيادة المبيعات المباشرة.',
        price: 90,
        currency: 'LYD',
        author: 'وكالة إبداع',
        rating: 4.5,
        sales: 150,
        category: 'E-commerce',
        thumbnail: 'https://placehold.co/600x400/2563eb/white?text=E-com+Funnel',
        funnelData: { name: 'قمع منتج (مشترى)' }
    },
    {
        id: 'tpl_3',
        title: 'قمع استشارات وخدمات',
        description: 'مثالي للمستشارين والمدربين لحجز المواعيد وبيع الجلسات.',
        price: 200,
        currency: 'LYD',
        author: 'سارة ديزاين',
        rating: 4.9,
        sales: 85,
        category: 'Services',
        thumbnail: 'https://placehold.co/600x400/db2777/white?text=Services+Funnel',
        funnelData: { name: 'قمع استشارات (مشترى)' }
    }
];

export const Marketplace: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'browse' | 'sell'>('browse');
    const [items, setItems] = useState<MarketplaceItem[]>(MOCK_MARKETPLACE_ITEMS);
    const [userBalance, setUserBalance] = useState(1500); // Mock User Balance
    const [myFunnels, setMyFunnels] = useState<Funnel[]>([]); // For publishing

    // Publish Form State
    const [selectedFunnelId, setSelectedFunnelId] = useState('');
    const [pubTitle, setPubTitle] = useState('');
    const [pubPrice, setPubPrice] = useState(0);
    const [pubDesc, setPubDesc] = useState('');

    useEffect(() => {
        loadMyFunnels();
    }, []);

    const loadMyFunnels = async () => {
        try {
            const funnels = await funnelService.getFunnels();
            setMyFunnels(funnels);
        } catch (e) {
            console.error(e);
        }
    };

    const handlePurchase = async (item: MarketplaceItem) => {
        if (userBalance < item.price) {
            alert('رصيدك غير كافٍ لإتمام العملية.');
            return;
        }

        if (confirm(`هل أنت متأكد من شراء "${item.title}" مقابل ${item.price} ${item.currency}؟`)) {
            // Deduct Balance
            setUserBalance(prev => prev - item.price);

            // Create Copy for User
            try {
                // In a real app we would fetch the full template data from backend.
                // Here we simulate importing a template.
                await funnelService.createFunnel({
                    name: item.title, // Or name provided by user
                    domain: `tpl-${Date.now()}.webly.ly`,
                    goal: 'custom',
                    currency: item.currency
                });

                alert(`تم الشراء بنجاح! تم إضافة "${item.title}" إلى قائمة الأقماع الخاصة بك.`);
            } catch (e) {
                alert('حدث خطأ أثناء معالجة الطلب.');
            }
        }
    };

    const handlePublish = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedFunnelId || !pubTitle || !pubPrice) {
            alert('الرجاء ملء جميع الحقول المطلوبة.');
            return;
        }

        const commission = pubPrice * 0.20;
        const netProfit = pubPrice - commission;

        if (confirm(`سيتم عرض القالب في السوق بسعر ${pubPrice} LYD.\nعمولة المنصة (20%): ${commission} LYD\nصافي ربحك المتوقع: ${netProfit} LYD لكل بيعة.\n\nهل تود المتابعة؟`)) {
            // Add to mock marketplace
            const newItem: MarketplaceItem = {
                id: `tpl_${Date.now()}`,
                title: pubTitle,
                description: pubDesc,
                price: Number(pubPrice),
                currency: 'LYD',
                author: 'أنت (Pro User)',
                rating: 0,
                sales: 0,
                category: 'Uncategorized',
                thumbnail: 'https://placehold.co/600x400/10b981/white?text=New+Template',
                funnelData: {}
            };

            setItems([newItem, ...items]);
            setActiveTab('browse');
            alert('تم نشر القالب بنجاح في السوق!');

            // Reset Form
            setPubTitle('');
            setPubPrice(0);
            setPubDesc('');
            setSelectedFunnelId('');
        }
    };

    return (
        <div className="bg-gray-50 dark:bg-gray-900 min-h-screen p-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <ShoppingBag className="text-violet-600" /> سوق القوالب
                    </h1>
                    <p className="text-gray-500 mt-1">اشترِ قوالب جاهزة أو بع تصاميمك المميزة لآلاف المستخدمين.</p>
                </div>

                <div className="flex items-center gap-4 bg-white dark:bg-gray-800 p-2 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700">
                    <button
                        onClick={() => setActiveTab('browse')}
                        className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'browse' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        تصفح السوق
                    </button>
                    <button
                        onClick={() => setActiveTab('sell')}
                        className={`px-6 py-2 rounded-lg font-bold transition-all ${activeTab === 'sell' ? 'bg-violet-600 text-white shadow-md' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                    >
                        بيع قوالب
                    </button>
                </div>
            </div>

            {/* Quick Stats Bar */}
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white rounded-2xl p-6 mb-8 flex justify-between items-center shadow-lg">
                <div className="flex items-center gap-8">
                    <div>
                        <div className="text-gray-400 text-xs mb-1">رصيدك الحالي</div>
                        <div className="text-2xl font-bold flex items-center gap-1">{userBalance} <span className="text-sm font-normal text-gray-400">LYD</span></div>
                    </div>
                    <div className="h-8 w-[1px] bg-gray-700 hidden sm:block"></div>
                    <div className="hidden sm:block">
                        <div className="text-gray-400 text-xs mb-1">قوالبك المباعة</div>
                        <div className="text-2xl font-bold">0</div>
                    </div>
                </div>
                <button className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm font-bold transition-colors">
                    شحن الرصيد
                </button>
            </div>

            {/* Content Area */}
            {activeTab === 'browse' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map(item => (
                        <div key={item.id} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-all group">
                            {/* Thumbnail */}
                            <div className="h-48 bg-gray-200 relative overflow-hidden">
                                <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                                <div className="absolute top-3 right-3 bg-white/90 dark:bg-black/80 backdrop-blur px-2 py-1 rounded-md text-xs font-bold shadow-sm">
                                    {item.category}
                                </div>
                            </div>

                            <div className="p-5">
                                <div className="flex justify-between items-start mb-2">
                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-1">{item.title}</h3>
                                    <div className="flex items-center gap-1 text-yellow-500 text-xs font-bold bg-yellow-50 dark:bg-yellow-900/10 px-1.5 py-0.5 rounded">
                                        <Star size={12} fill="currentColor" /> {item.rating || 'جديد'}
                                    </div>
                                </div>
                                <p className="text-gray-500 text-sm mb-4 line-clamp-2 min-h-[40px]">{item.description}</p>

                                <div className="flex items-center gap-2 mb-4 text-xs text-gray-400 border-t border-gray-100 dark:border-gray-700 pt-3">
                                    <span>بواسطة: {item.author}</span>
                                    <span>•</span>
                                    <span>{item.sales} مبيعة</span>
                                </div>

                                <div className="flex items-center justify-between">
                                    <div className="font-bold text-xl text-violet-600">{item.price} <span className="text-xs text-gray-500 font-normal">{item.currency}</span></div>
                                    <button
                                        onClick={() => handlePurchase(item)}
                                        className="bg-gray-900 hover:bg-black text-white px-4 py-2 rounded-xl font-bold flex items-center gap-2 text-sm transition-colors dark:bg-white dark:text-black dark:hover:bg-gray-200"
                                    >
                                        <Download size={16} /> شراء
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="max-w-2xl mx-auto bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-200 dark:border-gray-700">
                    <div className="text-center mb-8">
                        <div className="w-16 h-16 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Upload size={32} />
                        </div>
                        <h2 className="text-2xl font-bold">بيع قوالبك</h2>
                        <p className="text-gray-500">شارك إبداعك واربح المال. نحصل على عمولة 20% فقط.</p>
                    </div>

                    <form onSubmit={handlePublish} className="space-y-6">
                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">اختر القمع لنشره</label>
                            <select
                                value={selectedFunnelId}
                                onChange={(e) => setSelectedFunnelId(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500"
                            >
                                <option value="">-- اختر من أقماعك --</option>
                                {myFunnels.map(f => (
                                    <option key={f.id} value={f.id}>{f.name} ({f.stepsCount} صفحات)</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">عنوان القالب في السوق</label>
                            <input
                                type="text"
                                value={pubTitle}
                                onChange={(e) => setPubTitle(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500"
                                placeholder="مثال: قمع بيع عقارات فاخر"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">السعر (LYD)</label>
                            <input
                                type="number"
                                value={pubPrice}
                                onChange={(e) => setPubPrice(Number(e.target.value))}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500"
                                placeholder="مثال: 150"
                                min="10"
                            />
                            <p className="text-xs text-gray-400 mt-1">أقل سعر مسموح هو 10 د.ل</p>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">وصف القالب</label>
                            <textarea
                                value={pubDesc}
                                onChange={(e) => setPubDesc(e.target.value)}
                                className="w-full p-3 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-xl outline-none focus:ring-2 focus:ring-violet-500 min-h-[100px]"
                                placeholder="اشرح مميزات القالب ولمن يصلح..."
                            />
                        </div>

                        <div className="bg-violet-50 dark:bg-violet-900/10 p-4 rounded-xl flex items-start gap-3">
                            <CheckCircle className="text-violet-600 shrink-0 mt-0.5" size={20} />
                            <p className="text-sm text-violet-800 dark:text-violet-300">
                                عند النشر، سيتم إنشاء نسخة غير قابلة للتعديل من القمع الحالي لعرضها كمعاينة. تضمن المنصة حقوق الملكية الفكرية الخاصة بك.
                            </p>
                        </div>

                        <button
                            type="submit"
                            className="w-full bg-violet-600 hover:bg-violet-700 text-white font-bold py-4 rounded-xl shadow-lg shadow-violet-200 dark:shadow-none transition-all"
                        >
                            نشر القالب الآن
                        </button>
                    </form>
                </div>
            )}
        </div>
    );
};
