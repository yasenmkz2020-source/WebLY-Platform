import React, { useState, useEffect } from 'react';
import { UpsellFunnel, FlowNode, NodeType } from '../../upsellTypes';
import { FlowCanvas } from './FlowCanvas';
import { PropertyPanel } from './PropertyPanel';
import { ArrowLeft, Save, Play, Plus, GitBranch, Settings, Database, Loader2, Link2, X, BarChart2 } from 'lucide-react';
import { funnelService } from '../../services/funnelService';
import { paymentService } from '../../services/paymentService';
import { Funnel } from '../../funnelTypes';
import { FunnelPage } from '../../types';
import { motion, AnimatePresence } from 'framer-motion';
import { OneClickUpsellButton } from './OneClickUpsellButton';
import { UpsellAnalytics } from './UpsellAnalytics';

interface UpsellCanvasProps {
    funnel: UpsellFunnel;
    onBack: () => void;
    onSave: (funnel: UpsellFunnel) => void;
}

export const UpsellCanvas: React.FC<UpsellCanvasProps> = ({ funnel: initialFunnel, onBack, onSave }) => {
    const [funnel, setFunnel] = useState<UpsellFunnel>(initialFunnel);
    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [nodes, setNodes] = useState<FlowNode[]>(initialFunnel.nodes);

    // View State: CANVAS vs ANALYTICS
    const [activeTab, setActiveTab] = useState<'CANVAS' | 'ANALYTICS'>('CANVAS');

    // Left Sidebar State
    const [userFunnels, setUserFunnels] = useState<Funnel[]>([]);
    const [selectedSourceFunnelId, setSelectedSourceFunnelId] = useState<string>('');
    const [availablePages, setAvailablePages] = useState<FunnelPage[]>([]);
    const [loadingPages, setLoadingPages] = useState(false);

    // Modal State
    const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);

    // Preview Modal for 1-Click Test
    const [isPreviewOpen, setIsPreviewOpen] = useState(false);

    // Initial Load of User Funnels
    useEffect(() => {
        const loadFunnels = async () => {
            const data = await funnelService.getFunnels();
            setUserFunnels(data);
            if (data.length > 0) setSelectedSourceFunnelId(data[0].id);
        };
        loadFunnels();
    }, []);

    // Load Pages when source funnel changes
    useEffect(() => {
        if (!selectedSourceFunnelId) return;
        const loadPages = async () => {
            setLoadingPages(true);
            const pages = await funnelService.getFunnelPages(selectedSourceFunnelId);
            setAvailablePages(pages);
            setLoadingPages(false);
        };
        loadPages();
    }, [selectedSourceFunnelId]);

    // -- ACTIONS --

    const handleAddNode = (type: NodeType, pageData?: FunnelPage) => {
        const newNode: FlowNode = {
            id: `node-${Date.now()}`,
            type,
            position: { x: 300, y: 200 + nodes.length * 20 },
            data: type === 'PAGE' ? {
                label: pageData?.name || 'صفحة ترقية جديدة',
                linkedPageId: pageData?.id,
                price: 47,
                buttonText: 'نعم، أريد هذه الترقية!',
                autoForwardTimer: 0
            } : {
                conditionType: 'DECLINED',
                action: 'NEXT_NODE'
            },
            nextNodeId: null
        };
        setNodes(prev => [...prev, newNode]);
        setSelectedNodeId(newNode.id);
    };

    const handleUpdateNode = (nodeId: string, updates: Partial<FlowNode> | any) => {
        setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, ...updates } : n));
    };

    const handleSave = () => {
        const updatedFunnel = { ...funnel, nodes };
        onSave(updatedFunnel);
        alert("تم حفظ مسار الترقية بنجاح!");
    };

    const selectedNode = nodes.find(n => n.id === selectedNodeId);

    // Drag-Drop from Library Handlers
    const handleDragStartPage = (e: React.DragEvent, page: FunnelPage) => {
        e.dataTransfer.setData('type', 'PAGE');
        e.dataTransfer.setData('pageData', JSON.stringify(page));
    };

    const handleDragStartCondition = (e: React.DragEvent) => {
        e.dataTransfer.setData('type', 'CONDITION');
    };

    const handleDropOnCanvas = (e: React.DragEvent) => {
        e.preventDefault();
        const type = e.dataTransfer.getData('type');
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const position = {
            x: e.clientX - rect.left - 100, // Center offset
            y: e.clientY - rect.top - 40
        };

        if (type === 'PAGE') {
            const pageDataString = e.dataTransfer.getData('pageData');
            if (pageDataString) {
                const pageData = JSON.parse(pageDataString);
                const newNode: FlowNode = {
                    id: `node-${Date.now()}`,
                    type: 'PAGE',
                    position,
                    data: {
                        label: pageData.name,
                        linkedPageId: pageData.id,
                        price: 99,
                        buttonText: 'إضافة للعربة',
                        autoForwardTimer: 0
                    },
                    nextNodeId: null
                };
                setNodes(prev => [...prev, newNode]);
                setSelectedNodeId(newNode.id);
            }
        } else if (type === 'CONDITION') {
            const newNode: FlowNode = {
                id: `node-${Date.now()}`,
                type: 'CONDITION',
                position,
                data: {
                    conditionType: 'DECLINED',
                    action: 'NEXT_NODE'
                },
                nextNodeId: null
            };
            setNodes(prev => [...prev, newNode]);
            setSelectedNodeId(newNode.id);
        }
    };

    return (
        <div className="h-screen flex flex-col bg-[#F3F4F6] text-right font-[Cairo]" dir="rtl">
            {/* --- TOP HEADER --- */}
            <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-20 shadow-sm">
                <div className="flex items-center gap-4">
                    <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors flex items-center gap-2">
                        <ArrowLeft size={20} className="rotate-180" />
                        <span className="font-bold text-sm">عودة</span>
                    </button>
                    <div className="h-6 w-[1px] bg-gray-200"></div>

                    {/* TABS */}
                    <div className="flex bg-gray-100 rounded-lg p-1">
                        <button
                            onClick={() => setActiveTab('CANVAS')}
                            className={`px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'CANVAS' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            المخطط Visual
                        </button>
                        <button
                            onClick={() => setActiveTab('ANALYTICS')}
                            className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-sm font-bold transition-all ${activeTab === 'ANALYTICS' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            <BarChart2 size={16} /> التحليلات
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {activeTab === 'CANVAS' && (
                        <>
                            <button
                                onClick={() => {
                                    paymentService.createSession({ paymentIntentId: 'pi_test', funnelId: 'f_test', pageId: 'p_test', email: 'test@example.com' })
                                        .then(res => {
                                            (window as any).mockSessionId = res.customerSessionId;
                                            setIsPreviewOpen(true)
                                        });
                                }}
                                className="flex items-center gap-2 px-3 py-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors text-sm font-bold"
                                title="معاينة المسار"
                            >
                                <Play size={16} /> معاينة
                            </button>

                            <button
                                onClick={() => setIsLinkModalOpen(true)}
                                className="flex items-center gap-2 px-3 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-bold transition-colors"
                            >
                                <Link2 size={16} />
                                <span>ربط بصفحة دفع</span>
                            </button>

                            <button
                                onClick={handleSave}
                                className="flex items-center gap-2 px-5 py-2.5 bg-violet-600 hover:bg-violet-700 text-white rounded-xl font-bold shadow-md shadow-violet-200 transition-all hover:-translate-y-0.5 text-sm"
                            >
                                <Save size={18} />
                                <span>حفظ المسار</span>
                            </button>
                        </>
                    )}
                </div>
            </header>

            {/* --- MAIN WORKSPACE --- */}
            <div className="flex-1 flex overflow-hidden relative">

                {activeTab === 'ANALYTICS' ? (
                    <UpsellAnalytics funnelId={funnel.id} />
                ) : (
                    <>
                        {/* LEFT SIDEBAR: ASSETS LIBRARY */}
                        <aside className="w-[280px] bg-white border-l border-gray-200 flex flex-col z-10 shadow-sm z-30">
                            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="font-bold text-gray-900">مكتبة العناصر</h3>
                                <Database size={16} className="text-gray-400" />
                            </div>

                            <div className="p-4 border-b border-gray-100 bg-gray-50">
                                <h4 className="font-bold text-xs text-gray-500 uppercase mb-3">عناصر التحكم</h4>
                                <div
                                    draggable
                                    onDragStart={handleDragStartCondition}
                                    className="p-3 border border-dashed border-blue-300 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors flex items-center gap-3 cursor-grab active:cursor-grabbing"
                                >
                                    <GitBranch size={16} />
                                    <span className="font-bold text-sm">شرط (Condition)</span>
                                </div>
                            </div>

                            <div className="flex-1 overflow-y-auto p-4 space-y-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h4 className="font-bold text-xs text-gray-500 uppercase">صفحاتك</h4>
                                    <select
                                        value={selectedSourceFunnelId}
                                        onChange={(e) => setSelectedSourceFunnelId(e.target.value)}
                                        className="text-xs border-none bg-transparent text-violet-600 font-bold outline-none"
                                    >
                                        {userFunnels.map(f => (
                                            <option key={f.id} value={f.id}>{f.name}</option>
                                        ))}
                                    </select>
                                </div>

                                {loadingPages ? (
                                    <div className="flex justify-center py-8"><Loader2 className="animate-spin text-violet-500" /></div>
                                ) : availablePages.length > 0 ? availablePages.map(page => (
                                    <div
                                        key={page.id}
                                        draggable
                                        onDragStart={(e) => handleDragStartPage(e, page)}
                                        className="p-3 border border-gray-200 rounded-lg bg-white hover:border-violet-500 hover:shadow-md cursor-grab active:cursor-grabbing transition-all group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-xs font-bold ${page.type === 'landing' ? 'text-orange-600 bg-orange-50' : 'text-gray-600'
                                                }`}>
                                                PAGE
                                            </div>
                                            <div className="overflow-hidden">
                                                <div className="font-bold text-sm text-gray-800 truncate">{page.name}</div>
                                                <div className="text-[10px] text-gray-400">ID: {page.id}</div>
                                            </div>
                                        </div>
                                    </div>
                                )) : (
                                    <div className="text-center py-8 text-gray-400 text-sm">لا توجد صفحات في هذا القمع</div>
                                )}
                            </div>
                        </aside>

                        {/* CANVAS AREA */}
                        <div
                            className="flex-1 relative bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:20px_20px] overflow-hidden"
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={handleDropOnCanvas}
                        >
                            <div className="absolute top-4 right-4 z-10 bg-white/80 backdrop-blur px-3 py-1 rounded-full text-xs text-gray-500 shadow-sm border border-gray-200 pointer-events-none">
                                نصيحة: اسحب الصفحات أو الشروط من القائمة اليمنى لبدء الرسم
                            </div>

                            <FlowCanvas
                                nodes={nodes}
                                selectedNodeId={selectedNodeId}
                                onSelectNode={setSelectedNodeId}
                                onNodesChange={setNodes}
                            />
                        </div>

                        {/* RIGHT PROPERTY PANEL */}
                        <aside className="w-[320px] bg-white border-r border-gray-200 flex flex-col z-10 shadow-xl z-30">
                            {selectedNode ? (
                                <PropertyPanel
                                    node={selectedNode}
                                    onUpdate={(updates) => handleUpdateNode(selectedNode.id, updates)}
                                    onDelete={() => {
                                        if (selectedNode.type === 'START') return;
                                        setNodes(nodes.filter(n => n.id !== selectedNodeId));
                                        setSelectedNodeId(null);
                                    }}
                                />
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-gray-400 p-8 text-center bg-gray-50/50">
                                    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <Settings size={24} className="opacity-40" />
                                    </div>
                                    <h3 className="font-bold text-gray-700 mb-1">خصائص العنصر</h3>
                                    <p className="font-medium text-sm text-gray-400">اضغط على أي صفحة أو شرط في المخطط لتعديل إعداداته</p>
                                </div>
                            )}
                        </aside>
                    </>
                )}
            </div>

            {/* Link to Checkout Modal */}
            <AnimatePresence>
                {isLinkModalOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/50 z-[60] backdrop-blur-sm"
                            onClick={() => setIsLinkModalOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="fixed inset-0 m-auto z-[70] w-full max-w-md h-fit bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden"
                        >
                            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                                <h3 className="font-bold text-lg">ربط بصفحة دفع</h3>
                                <button onClick={() => setIsLinkModalOpen(false)}><X size={20} className="text-gray-400" /></button>
                            </div>
                            <div className="p-6 space-y-4">
                                <p className="text-sm text-gray-500">اختر صفحة الدفع (Checkout) التي ستقوم بتفعيل مسار الترقية هذا بعد إتمام الشراء.</p>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-700">القمع</label>
                                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500">
                                        {userFunnels.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                                    </select>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-sm font-bold text-gray-700">الصفحة</label>
                                    <select className="w-full px-3 py-2 border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-violet-500">
                                        <option>صفحة الدفع الرئيسية (Checkout)</option>
                                        <option>صفحة عرض خاص</option>
                                    </select>
                                </div>
                            </div>
                            <div className="p-6 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
                                <button onClick={() => setIsLinkModalOpen(false)} className="px-4 py-2 text-gray-500 font-bold">إلغاء</button>
                                <button onClick={() => { setIsLinkModalOpen(false); alert("تم الربط بنجاح"); }} className="px-4 py-2 bg-violet-600 text-white rounded-lg font-bold hover:bg-violet-700">حفظ الربط</button>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            {/* PREVIEW 1-CLICK MODAL */}
            <AnimatePresence>
                {isPreviewOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/80 z-[80] backdrop-blur-md"
                            onClick={() => setIsPreviewOpen(false)}
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
                            className="fixed inset-0 m-auto z-[90] w-full max-w-lg h-fit bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-8 text-center border-b border-gray-100">
                                <h2 className="text-2xl font-bold mb-2">عرض خاص لمرة واحدة!</h2>
                                <p className="text-gray-500">احصل على هذه الترقية الآن بخصم 50%</p>
                            </div>

                            <div className="p-8 flex flex-col items-center gap-6">
                                <div className="w-full aspect-video bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                    [صورة المنتج]
                                </div>

                                <div className="text-center space-y-2">
                                    <h3 className="font-bold text-xl text-gray-800">الحزمة الماسية المتكاملة</h3>
                                    <p className="text-sm text-gray-500 leading-relaxed">أضف الحزمة الماسية لطلبك الآن واحصل على دعم فني مباشر لمدة عام كامل مع إمكانية الوصول لكل التحديثات المستقبلية.</p>
                                </div>

                                {/* 1-CLICK BUTTON */}
                                <div className="w-full">
                                    <OneClickUpsellButton
                                        sessionId={(window as any).mockSessionId || ''}
                                        pageId="preview_page"
                                        price={97}
                                        currency="USD"
                                        onSuccess={() => setTimeout(() => setIsPreviewOpen(false), 2000)}
                                    />
                                    <button
                                        onClick={() => setIsPreviewOpen(false)}
                                        className="mt-4 w-full text-center text-sm text-gray-400 hover:text-gray-600 underline"
                                    >
                                        لا شكراً، لا أريد هذه الفرصة
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
};
