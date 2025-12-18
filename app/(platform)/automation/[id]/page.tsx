"use client";
import React, { useState } from 'react';
import {
    Zap, Mail, Clock, Plus, Settings, X, ChevronLeft, Save, Play, Power, Tag, CheckCircle2, AlertCircle
} from 'lucide-react';


// --- TYPES & MOCK DATA ---

type NodeType = 'trigger' | 'action' | 'delay' | 'condition';

interface WorkflowNode {
    id: string;
    type: NodeType;
    icon: any;
    title: string;
    subtitle: string;
    config?: any; // To store settings like wait time, email template id, etc.
}

const INITIAL_NODES: WorkflowNode[] = [
    {
        id: 'start-1',
        type: 'trigger',
        icon: Zap,
        title: 'عندما: يتم إضافة وسم',
        subtitle: 'الوسم: New Lead',
        config: { tag: 'New Lead' }
    },
    {
        id: 'step-1',
        type: 'delay',
        icon: Clock,
        title: 'انتظار',
        subtitle: '1 يوم',
        config: { duration: 1, unit: 'days' }
    },
    {
        id: 'step-2',
        type: 'action',
        icon: Mail,
        title: 'إرسال بريد إلكتروني',
        subtitle: 'الرسالة: Welcome Email #1',
        config: { templateId: 'welcome-1' }
    }
];

export default function AutomationEditorPage({ params }: { params: { id: string } }) {
    const [workflowName, setWorkflowName] = useState('Welcome Sequence - Real Estate');
    const [isActive, setIsActive] = useState(false);
    const [nodes, setNodes] = useState<WorkflowNode[]>(INITIAL_NODES);
    const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);

    // --- HANDLERS ---

    const handleNodeClick = (node: WorkflowNode) => {
        setSelectedNode(node);
    };

    const handleAddStep = (index: number) => {
        const newNode: WorkflowNode = {
            id: `step-${Date.now()}`,
            type: 'action', // Default type, would ideally open a picker
            icon: Mail,
            title: 'خطوة جديدة',
            subtitle: 'انقر للإعداد',
            config: {}
        };

        const newNodes = [...nodes];
        newNodes.splice(index + 1, 0, newNode);
        setNodes(newNodes);
        setSelectedNode(newNode); // Open settings immediately
    };

    const handleDeleteNode = (id: string) => {
        setNodes(nodes.filter(n => n.id !== id));
        setSelectedNode(null);
    };

    const updateNodeConfig = (key: string, value: any) => {
        if (!selectedNode) return;

        const updatedNode = { ...selectedNode, config: { ...selectedNode.config, [key]: value }, subtitle: generateSubtitle(selectedNode.type, key, value) };

        setNodes(nodes.map(n => n.id === selectedNode.id ? updatedNode : n));
        setSelectedNode(updatedNode);
    };

    // Helper to dynamically update subtitle based on config changes
    const generateSubtitle = (type: NodeType, key: string, value: any) => {
        if (type === 'delay') return `انتظار ${value} ${selectedNode?.config.unit || 'Hours'}`; // Simplified
        return selectedNode?.subtitle || '';
    };

    // --- RENDER HELPERS ---

    const getNodeColor = (type: NodeType) => {
        switch (type) {
            case 'trigger': return 'bg-amber-100 text-amber-600 border-amber-200';
            case 'delay': return 'bg-blue-100 text-blue-600 border-blue-200';
            case 'action': return 'bg-white border-slate-200 hover:border-purple-300';
            default: return 'bg-white border-slate-200';
        }
    };

    return (
        <div className="h-[calc(100vh-4rem)] -m-8 flex flex-col font-sans overflow-hidden" dir="rtl">

            {/* 1. Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 z-20">
                <div className="flex items-center gap-4">
                    <div className="p-2 bg-purple-100 rounded-lg text-purple-600">
                        <Zap size={20} />
                    </div>
                    <div>
                        <input
                            value={workflowName}
                            onChange={(e) => setWorkflowName(e.target.value)}
                            className="font-bold text-slate-800 text-lg bg-transparent border-none focus:outline-none focus:ring-0 w-64"
                        />
                        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                            <span>آخر حفظ: الآن</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {/* Toggle Switch */}
                    <div
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full cursor-pointer transition-colors ${isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}
                        onClick={() => setIsActive(!isActive)}
                    >
                        <span className="text-xs font-bold">{isActive ? 'نشط (Active)' : 'غير نشط (Inactive)'}</span>
                        <div className={`w-8 h-4 rounded-full relative transition-colors ${isActive ? 'bg-green-500' : 'bg-slate-300'}`}>
                            <div className={`absolute top-0.5 w-3 h-3 bg-white rounded-full transition-all ${isActive ? 'left-0.5' : 'right-0.5'}`}></div>
                        </div>
                    </div>

                    <button className="flex items-center gap-2 px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-bold shadow-md shadow-purple-200 active:scale-95">
                        <Save size={16} />
                        <span>حفظ التعديلات</span>
                    </button>
                </div>
            </header>

            <div className="flex flex-1 overflow-hidden relative">

                {/* 2. Canvas Area */}
                <main className="flex-1 bg-[url('https://www.transparenttextures.com/patterns/graphy.png')] overflow-y-auto relative">
                    <div className="flex flex-col items-center py-16 min-h-full">

                        {nodes.map((node, index) => (
                            <div key={node.id} className="flex flex-col items-center relative group/node">

                                {/* Connection Line (Top) - Skip for first node */}
                                {index > 0 && <div className="h-8 w-0.5 bg-slate-300"></div>}

                                {/* NODE CARD */}
                                <div
                                    onClick={() => handleNodeClick(node)}
                                    className={`
                                        relative w-80 p-4 rounded-xl border-2 shadow-sm cursor-pointer transition-all active:scale-95 z-10
                                        ${getNodeColor(node.type)}
                                        ${selectedNode?.id === node.id ? 'ring-2 ring-purple-500 ring-offset-2 border-purple-500' : ''}
                                    `}
                                >
                                    <div className="flex items-start gap-4">
                                        <div className={`p-2.5 rounded-full ${node.type === 'trigger' ? 'bg-white' : 'bg-slate-100 text-slate-500'}`}>
                                            <node.icon size={20} />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-slate-800 text-sm">{node.title}</h3>
                                            <p className="text-xs text-slate-500 mt-1">{node.subtitle}</p>
                                        </div>
                                        {node.type === 'trigger' && (
                                            <div className="mr-auto px-2 py-0.5 bg-amber-200 text-amber-800 text-[10px] font-bold rounded uppercase tracking-wider">
                                                Start
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Add Step Button (Timeline) */}
                                <div className="h-8 w-0.5 bg-slate-300 relative group/add">
                                    <button
                                        onClick={() => handleAddStep(index)}
                                        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border border-slate-300 text-slate-400 flex items-center justify-center hover:bg-purple-600 hover:border-purple-600 hover:text-white transition-all hover:scale-110 z-20 shadow-sm opacity-0 group-hover/node:opacity-100"
                                        title="Add Step Here"
                                    >
                                        <Plus size={14} />
                                    </button>
                                </div>

                            </div>
                        ))}

                        {/* End Token */}
                        <div className="mt-2 flex flex-col items-center opacity-50">
                            <div className="w-0.5 h-6 bg-slate-300"></div>
                            <div className="w-8 h-8 rounded-full border-2 border-slate-300 flex items-center justify-center bg-slate-50">
                                <CheckCircle2 size={16} className="text-slate-400" />
                            </div>
                            <span className="text-xs font-bold text-slate-400 mt-2">نهاية المسار</span>
                        </div>

                    </div>
                </main>

                {/* 3. Settings Panel (Slide-over) */}
                <aside
                    className={`absolute left-0 top-0 h-full w-96 bg-white shadow-2xl border-r border-slate-200 transform transition-transform duration-300 ease-in-out z-30
                        ${selectedNode ? 'translate-x-0' : '-translate-x-full'}
                    `}
                >
                    {selectedNode ? (
                        <div className="flex flex-col h-full">
                            {/* Panel Header */}
                            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                                <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                                    <Settings size={18} className="text-purple-600" />
                                    <span>إعدادات الخطوة</span>
                                </h2>
                                <button onClick={() => setSelectedNode(null)} className="text-slate-400 hover:text-slate-600">
                                    <ChevronLeft size={24} />
                                </button>
                            </div>

                            {/* Panel Content */}
                            <div className="p-6 flex-1 overflow-y-auto space-y-6">

                                {/* Dynamic Forms based on Node Type */}

                                {/* TRIGGER SETTINGS */}
                                {selectedNode.type === 'trigger' && (
                                    <div className="space-y-4">
                                        <label className="block text-sm font-bold text-slate-700">نوع المشغل (Trigger Type)</label>
                                        <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500/20">
                                            <option>إضافة وسم (Tag Added)</option>
                                            <option>شراء منتج (Product Purchased)</option>
                                            <option>تعبئة نموذج (Form Submit)</option>
                                        </select>

                                        <label className="block text-sm font-bold text-slate-700 mt-4">اختر الوسم</label>
                                        <div className="flex items-center gap-2 p-2 border border-slate-200 rounded-lg bg-slate-50">
                                            <Tag size={16} className="text-slate-400" />
                                            <input
                                                className="bg-transparent w-full text-sm outline-none"
                                                value={selectedNode.config?.tag || ''}
                                                onChange={(e) => updateNodeConfig('tag', e.target.value)}
                                            />
                                        </div>
                                    </div>
                                )}

                                {/* DELAY SETTINGS */}
                                {selectedNode.type === 'delay' && (
                                    <div className="space-y-4">
                                        <div className="bg-blue-50 p-4 rounded-lg flex items-start gap-3">
                                            <Clock size={20} className="text-blue-500 mt-0.5" />
                                            <div>
                                                <h4 className="font-bold text-blue-700 text-sm">انتظار مؤقت</h4>
                                                <p className="text-blue-600/80 text-xs mt-1">سيتم إيقاف سير العمل للمدة المحددة قبل الانتقال للخطوة التالية.</p>
                                            </div>
                                        </div>

                                        <label className="block text-sm font-bold text-slate-700">مدة الانتظار</label>
                                        <div className="flex gap-2">
                                            <input
                                                type="number"
                                                className="w-24 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none focus:ring-2 focus:ring-purple-500/20"
                                                value={selectedNode.config?.duration || ''}
                                                onChange={(e) => updateNodeConfig('duration', e.target.value)}
                                            />
                                            <select
                                                className="flex-1 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm outline-none"
                                                onChange={(e) => updateNodeConfig('unit', e.target.value)}
                                                value={selectedNode.config?.unit || 'days'}
                                            >
                                                <option value="minutes">دقائق</option>
                                                <option value="hours">ساعات</option>
                                                <option value="days">أيام</option>
                                            </select>
                                        </div>
                                    </div>
                                )}

                                {/* ACTION SETTINGS (EMAIL) */}
                                {selectedNode.type === 'action' && (
                                    <div className="space-y-4">
                                        <label className="block text-sm font-bold text-slate-700">نوع الإجراء</label>
                                        <select className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm mb-4">
                                            <option value="email">إرسال بريد إلكتروني</option>
                                            <option value="sms">إرسال رسالة نصية SMS</option>
                                            <option value="tag">إضافة/إزالة وسم</option>
                                        </select>

                                        <label className="block text-sm font-bold text-slate-700">اختر قالب الرسالة</label>
                                        <select
                                            className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                                            value={selectedNode.config?.templateId || ''}
                                            onChange={(e) => updateNodeConfig('templateId', e.target.value)}
                                        >
                                            <option value="welcome-1">Welcome Email #1</option>
                                            <option value="offer-2">Special Offer - 24h</option>
                                            <option value="followup">Follow Up - General</option>
                                        </select>

                                        <button className="text-purple-600 text-sm font-bold hover:underline flex items-center gap-1">
                                            <span>+ إنشاء قالب جديد</span>
                                        </button>
                                    </div>
                                )}

                            </div>

                            {/* Panel Footer */}
                            <div className="p-6 border-t border-slate-100 bg-slate-50">
                                <button
                                    onClick={() => handleDeleteNode(selectedNode.id)}
                                    className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-500 rounded-lg hover:bg-red-50 transition-colors text-sm font-bold"
                                >
                                    <X size={16} />
                                    <span>حذف هذه الخطوة</span>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div />
                    )}
                </aside>

            </div>
        </div>
    );
}
