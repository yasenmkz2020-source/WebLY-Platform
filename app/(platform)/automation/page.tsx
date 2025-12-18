"use client";
import React, { useState } from 'react';
import { Plus, Zap, Mail, Settings, X, Save, Clock, MousePointerClick, LayoutTemplate } from 'lucide-react';
import { EmailTemplateGallery } from '@/components/marketing/EmailTemplateGallery';

// Types for our visual builder
interface NodeData {
    title: string;
    subtitle?: string;
    delay?: string;
    content?: string;
}

interface Node {
    id: string;
    type: 'trigger' | 'action';
    x: number;
    y: number;
    data: NodeData;
}

interface Connection {
    from: string;
    to: string;
}

export default function AutomationPage() {
    // State for Nodes and Connections
    const [nodes, setNodes] = useState<Node[]>([
        {
            id: '1',
            type: 'trigger',
            x: 100,
            y: 150,
            data: { title: 'New Lead Registered', subtitle: 'Source: Landing Page A' }
        },
        {
            id: '2',
            type: 'action',
            x: 500,
            y: 150,
            data: { title: 'Send Welcome Email', subtitle: 'Delay: Immediate', content: 'Welcome to our platform! We are glad to have you.' }
        },
        {
            id: '3',
            type: 'action',
            x: 500,
            y: 300,
            data: { title: 'Add to "New Users" Tag', subtitle: 'Delay: 10 Minutes' }
        }
    ]);

    const [connections, setConnections] = useState<Connection[]>([
        { from: '1', to: '2' },
        { from: '1', to: '3' }
    ]);

    const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
    const [showGallery, setShowGallery] = useState(false);

    const selectedNode = nodes.find(n => n.id === selectedNodeId);

    // Update node data
    const updateNodeData = (key: string, value: string) => {
        if (!selectedNodeId) return;
        setNodes(nodes.map(n =>
            n.id === selectedNodeId
                ? { ...n, data: { ...n.data, [key]: value } }
                : n
        ));
    };

    // Calculate path for connections (simple bezier)
    const getPath = (start: { x: number, y: number }, end: { x: number, y: number }) => {
        const controlPointOffset = 100;
        // Adjust start/end to be edges of nodes (assuming node width ~200-250px)
        const startX = start.x + 250; // Approximating width
        const startY = start.y + 40; // Center vertical
        const endX = end.x;
        const endY = end.y + 40;

        return `M ${startX} ${startY} C ${startX + controlPointOffset} ${startY}, ${endX - controlPointOffset} ${endY}, ${endX} ${endY}`;
    };

    return (
        <div className="h-full flex flex-col font-[Cairo]">
            <div className="flex justify-between items-end mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800 mb-1">التشغيل الآلي</h1>
                    <p className="text-slate-500 text-sm">بناء سير عمل مرئي للأتمتة</p>
                </div>
                <div className="flex gap-2">
                    <button className="bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 px-4 py-2 rounded-lg flex items-center gap-2 font-medium transition-all">
                        <Save size={18} />
                        <span>حفظ</span>
                    </button>
                    <button className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-bold shadow-sm transition-all">
                        <Plus size={18} />
                        <span>إضافة عقدة</span>
                    </button>
                </div>
            </div>

            <div className="flex-1 flex gap-4 overflow-hidden relative">

                {/* Visual Flow Canvas Area */}
                <div
                    className="flex-1 bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl relative overflow-hidden shadow-inner cursor-grab active:cursor-grabbing"
                    dir="ltr"
                    onClick={() => setSelectedNodeId(null)}
                >
                    {/* Dot Grid Background */}
                    <div className="absolute inset-0 bg-[radial-gradient(#cbd5e1_1px,transparent_1px)] bg-size-[20px_20px] opacity-50"></div>

                    {/* SVG Connections Layer */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0">
                        {connections.map((conn, i) => {
                            const fromNode = nodes.find(n => n.id === conn.from);
                            const toNode = nodes.find(n => n.id === conn.to);
                            if (!fromNode || !toNode) return null;

                            return (
                                <g key={i}>
                                    <path
                                        d={getPath(fromNode, toNode)}
                                        fill="none"
                                        stroke="#cbd5e1"
                                        strokeWidth="3"
                                        className="transition-all duration-300"
                                    />
                                    {/* Animated dash line overlay */}
                                    <path
                                        d={getPath(fromNode, toNode)}
                                        fill="none"
                                        stroke="#a855f7"
                                        strokeWidth="2"
                                        strokeDasharray="5,5"
                                        className="opacity-0 transition-opacity duration-300"
                                        style={{ animation: 'dash 1s linear infinite' }}
                                    />
                                </g>
                            );
                        })}
                    </svg>

                    {/* Nodes Layer */}
                    {nodes.map((node) => (
                        <div
                            key={node.id}
                            className={`absolute w-64 rounded-xl shadow-lg border p-0 z-10 group cursor-pointer hover:-translate-y-1 transition-all duration-200 ${selectedNodeId === node.id
                                ? 'border-purple-500 ring-2 ring-purple-500/20'
                                : node.type === 'trigger' ? 'border-purple-200' : 'border-blue-200'
                                }`}
                            style={{
                                left: node.x,
                                top: node.y,
                                // Smooth movement if coordinates change
                                transition: 'transform 0.2s, box-shadow 0.2s, top 0.3s, left 0.3s'
                            }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setSelectedNodeId(node.id);
                            }}
                        >
                            {/* Node Header */}
                            <div className={`p-3 rounded-t-xl border-b flex items-center justify-between ${node.type === 'trigger' ? 'bg-purple-50 border-purple-100' : 'bg-blue-50 border-blue-100'
                                }`}>
                                <div className={`flex items-center gap-2 font-bold text-sm ${node.type === 'trigger' ? 'text-purple-700' : 'text-blue-700'
                                    }`}>
                                    {node.type === 'trigger' ? <Zap size={16} fill="currentColor" /> : <Mail size={16} />}
                                    <span>{node.type === 'trigger' ? 'Trigger' : 'Action'}</span>
                                </div>
                                <Settings size={14} className={`${node.type === 'trigger' ? 'text-purple-400' : 'text-blue-400'
                                    } group-hover:text-current transition-colors`} />
                            </div>

                            {/* Node Body */}
                            <div className="p-4 bg-white rounded-b-xl">
                                <p className="font-bold text-slate-700 text-sm truncate" title={node.data.title}>{node.data.title}</p>
                                {node.data.subtitle && (
                                    <p className="text-xs text-slate-400 mt-1 truncate">{node.data.subtitle}</p>
                                )}
                            </div>

                            {/* Handles (Visual only for now) */}
                            {node.type !== 'trigger' && (
                                <div className="absolute top-10 -left-1.5 w-3 h-3 bg-slate-300 rounded-full border-2 border-white shadow-sm"></div>
                            )}
                            <div className="absolute top-10 -right-1.5 w-3 h-3 bg-purple-500 rounded-full border-2 border-white shadow-sm hover:scale-125 transition-transform cursor-crosshair"></div>
                        </div>
                    ))}

                    {/* Add Action Placeholder Visual */}
                    <div className="absolute top-[220px] left-[800px] w-64 bg-white rounded-xl shadow-sm border border-dashed border-slate-300 p-0 z-0 opacity-60 hover:opacity-100 hover:border-purple-300 hover:bg-purple-50 transition-all cursor-pointer group">
                        <div className="p-6 flex flex-col items-center justify-center text-slate-400 gap-2 group-hover:text-purple-600">
                            <Plus size={24} />
                            <span className="text-xs font-bold">Add New Branch</span>
                        </div>
                    </div>

                    <div className="absolute bottom-6 right-6 bg-white/90 backdrop-blur px-4 py-2 rounded-lg border border-slate-200 shadow-sm text-xs text-slate-500">
                        محرر سير العمل 1.0
                    </div>
                </div>

                {/* Property Panel (Side Sheet) */}
                <div className={`w-80 bg-white border border-slate-200 rounded-2xl shadow-xl transition-all duration-300 transform ${selectedNodeId ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0 absolute right-0'}`}>
                    {selectedNode ? (
                        <div className="h-full flex flex-col">
                            <div className="p-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
                                <h3 className="font-bold text-slate-800">خصائص العقدة</h3>
                                <button onClick={() => setSelectedNodeId(null)} className="text-slate-400 hover:text-slate-600">
                                    <X size={18} />
                                </button>
                            </div>

                            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2">العنوان</label>
                                    <input
                                        type="text"
                                        value={selectedNode.data.title}
                                        onChange={(e) => updateNodeData('title', e.target.value)}
                                        className="w-full p-2 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 transition-all"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-500 mb-2">الوصف الفرعي</label>
                                    <input
                                        type="text"
                                        value={selectedNode.data.subtitle || ''}
                                        onChange={(e) => updateNodeData('subtitle', e.target.value)}
                                        className="w-full p-2 border border-slate-200 rounded-lg text-sm text-slate-600"
                                    />
                                </div>

                                {selectedNode.type === 'action' && (
                                    <>
                                        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                                            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 mb-3">
                                                <Clock size={14} />
                                                التأخير الزمني
                                            </label>
                                            <select className="w-full p-2 border border-slate-200 rounded-lg text-sm bg-white">
                                                <option>مباشرة (Immediate)</option>
                                                <option>بعد 1 ساعة</option>
                                                <option>بعد 1 يوم</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 mb-2">محتوى البريد / الإجراء</label>
                                            <textarea
                                                rows={4}
                                                value={selectedNode.data.content || ''}
                                                onChange={(e) => updateNodeData('content', e.target.value)}
                                                className="w-full p-2 border border-slate-200 rounded-lg text-sm text-slate-600 focus:ring-2 focus:ring-purple-500/20"
                                                placeholder="اكتب المحتوى هنا..."
                                            />

                                        </div>

                                        <button
                                            onClick={() => setShowGallery(true)}
                                            className="w-full py-2 bg-purple-50 text-purple-600 border border-purple-200 rounded-lg text-sm font-bold hover:bg-purple-100 transition-colors flex items-center justify-center gap-2"
                                        >
                                            <LayoutTemplate size={16} />
                                            اختيار قالب جاهز
                                        </button>
                                    </>
                                )}

                                <div className="pt-4 border-t border-slate-100">
                                    <button className="w-full py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold hover:bg-red-50 hover:text-red-500 transition-colors">
                                        حذف العقدة
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8 text-center">
                            <MousePointerClick size={48} className="mb-4 opacity-50" />
                            <p className="font-medium">اضغط على أي عقدة لتعديل خصائصها</p>
                        </div>
                    )}
                </div>
            </div>
            {/* Email Gallery Modal */}
            {showGallery && (
                <EmailTemplateGallery
                    onClose={() => setShowGallery(false)}
                    onSelect={(templateId) => {
                        updateNodeData('content', `Selected Template ID: ${templateId}`);
                        setShowGallery(false);
                    }}
                />
            )}
        </div>
    );
}
