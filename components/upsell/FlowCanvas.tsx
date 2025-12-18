import React, { useState, useRef, useEffect } from 'react';
import { FlowNode } from '../../upsellTypes';
import { FlowNodeComponent } from './FlowNode';

interface FlowCanvasProps {
    nodes: FlowNode[];
    onNodesChange: (nodes: FlowNode[]) => void;
    selectedNodeId: string | null;
    onSelectNode: (id: string | null) => void;
}

export const FlowCanvas: React.FC<FlowCanvasProps> = ({ nodes, onNodesChange, selectedNodeId, onSelectNode }) => {
    const canvasRef = useRef<HTMLDivElement>(null);
    const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null);
    const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });

    // Connection State
    const [connectingSource, setConnectingSource] = useState<{ nodeId: string, handle: 'next' | 'alt' } | null>(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    // --- EVENTS ---

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!canvasRef.current) return;
        const rect = canvasRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left + canvasRef.current.scrollLeft;
        const y = e.clientY - rect.top + canvasRef.current.scrollTop;
        setMousePos({ x, y });

        if (draggingNodeId) {
            const updatedNodes = nodes.map(n => {
                if (n.id === draggingNodeId) {
                    return { ...n, position: { x: x - dragOffset.x, y: y - dragOffset.y } };
                }
                return n;
            });
            onNodesChange(updatedNodes);
        }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        // If connecting, and dropped on canvas (not node), cancel
        if (connectingSource) {
            setConnectingSource(null);
        }
        setDraggingNodeId(null);
    };

    const handleNodeMouseDown = (e: React.MouseEvent, node: FlowNode) => {
        e.stopPropagation();
        // If we are connecting, this clicks the target!
        if (connectingSource) {
            // Validate: prevent self-loop
            if (connectingSource.nodeId === node.id) return;

            // Link!
            const updatedNodes = nodes.map(n => {
                if (n.id === connectingSource.nodeId) {
                    if (connectingSource.handle === 'next') return { ...n, nextNodeId: node.id };
                    if (connectingSource.handle === 'alt') return { ...n, altNodeId: node.id };
                }
                return n;
            });
            onNodesChange(updatedNodes);
            setConnectingSource(null);
            return;
        }

        onSelectNode(node.id);
        const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const canvasRect = canvasRef.current!.getBoundingClientRect();

        // Calculate offset from node top-left
        setDragOffset({
            x: (e.clientX - canvasRect.left) - node.position.x,
            y: (e.clientY - canvasRect.top) - node.position.y
        });
        setDraggingNodeId(node.id);
    };

    // --- HELPER: BEZIER CURVE ---
    const getEdgePath = (sx: number, sy: number, tx: number, ty: number) => {
        const c1x = sx + (tx - sx) / 2;
        const c1y = sy;
        const c2x = sx + (tx - sx) / 2;
        const c2y = ty;
        return `M ${sx} ${sy} C ${c1x} ${c1y} ${c2x} ${c2y} ${tx} ${ty}`;
    };

    // --- HELPER: GET HANDLES POSITIONS --- 
    // This logic must match FlowNode rendering!
    const getSourcePos = (node: FlowNode, type: 'next' | 'alt') => {
        if (node.type === 'CONDITION') {
            // Diamond
            // Center is at node.x + 90, node.y + 90 (width 180, height 180)
            // Next is at Top Right relative to diamond? No, CSS says -top-3 -right-3 etc.
            // Simplification: Manual Tweaks or bounding box center logic
            const centerX = node.position.x + 90;
            const centerY = node.position.y + 90;
            if (type === 'next') return { x: node.position.x + 180 + 10, y: centerY }; // Right
            if (type === 'alt') return { x: centerX, y: node.position.y + 180 + 10 }; // Bottom
        } else {
            // Rectangle (Start/Page)
            // Width 220
            if (type === 'next') return { x: node.position.x + 220 + 10, y: node.position.y + 40 }; // Center-ish height for rect
        }
        return { x: node.position.x, y: node.position.y };
    };

    const getTargetPos = (node: FlowNode) => {
        if (node.type === 'CONDITION') {
            return { x: node.position.x + 90, y: node.position.y - 10 }; // Top
        }
        return { x: node.position.x + 110, y: node.position.y - 10 }; // Top Center
    };

    // --- RENDER ---
    return (
        <div
            ref={canvasRef}
            className="w-full h-full overflow-auto relative bg-[#F8FAFC]"
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseDown={() => onSelectNode(null)} // Deselect on bg click
        >
            <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: '3000px', minHeight: '3000px' }}>
                <defs>
                    <marker id="arrowhead-green" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#22c55e" />
                    </marker>
                    <marker id="arrowhead-red" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
                        <polygon points="0 0, 10 3.5, 0 7" fill="#ef4444" />
                    </marker>
                </defs>

                {/* 1. Existing Connections */}
                {nodes.map(node => {
                    const edges = [];
                    // Next Path
                    if (node.nextNodeId) {
                        const target = nodes.find(n => n.id === node.nextNodeId);
                        if (target) {
                            const sourcePos = getSourcePos(node, 'next');
                            const targetPos = getTargetPos(target);

                            edges.push(
                                <path
                                    key={node.id + '-next'}
                                    d={getEdgePath(sourcePos.x, sourcePos.y, targetPos.x, targetPos.y)}
                                    stroke="#22c55e"
                                    strokeWidth="3"
                                    fill="none"
                                    markerEnd="url(#arrowhead-green)"
                                />
                            );
                        }
                    }
                    // Alt Path
                    if (node.altNodeId) {
                        const target = nodes.find(n => n.id === node.altNodeId);
                        if (target) {
                            const sourcePos = getSourcePos(node, 'alt'); // Fixed to use 'alt'
                            const targetPos = getTargetPos(target);
                            edges.push(
                                <path
                                    key={node.id + '-alt'}
                                    d={getEdgePath(sourcePos.x, sourcePos.y, targetPos.x, targetPos.y)}
                                    stroke="#ef4444"
                                    strokeWidth="3"
                                    fill="none"
                                    strokeDasharray="5,5"
                                    markerEnd="url(#arrowhead-red)"
                                />
                            );
                        }
                    }
                    return edges;
                })}

                {/* 2. Drawing Connection */}
                {connectingSource && (
                    <path
                        d={getEdgePath(
                            getSourcePos(nodes.find(n => n.id === connectingSource.nodeId)!, connectingSource.handle).x,
                            getSourcePos(nodes.find(n => n.id === connectingSource.nodeId)!, connectingSource.handle).y,
                            mousePos.x,
                            mousePos.y
                        )}
                        stroke={connectingSource.handle === 'next' ? '#22c55e' : '#ef4444'}
                        strokeWidth="3"
                        strokeDasharray="4"
                        fill="none"
                    />
                )}
            </svg>

            {nodes.map(node => (
                <FlowNodeComponent
                    key={node.id}
                    node={node}
                    selected={selectedNodeId === node.id}
                    onMouseDown={(e) => handleNodeMouseDown(e, node)}
                    onConnectStart={(handle) => setConnectingSource({ nodeId: node.id, handle })}
                />
            ))}
        </div>
    );
};
