import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ChevronDown, ChevronRight, X } from 'lucide-react';

interface ColorPickerProps {
    color: string;
    onChange: (color: string) => void;
    onClose: () => void;
    anchorRect?: { top: number; left: number; bottom: number; right: number };
}

// --- UTILS (Same as before) ---
type HSVA = { h: number; s: number; v: number; a: number };

const hexToHsva = (hex: string): HSVA => {
    let c = hex.replace('#', '');
    if (c.length === 3) c = c.split('').map(x => x + x).join('');
    if (c.length !== 6) return { h: 0, s: 0, v: 0, a: 1 };
    const r = parseInt(c.substring(0, 2), 16) / 255;
    const g = parseInt(c.substring(2, 4), 16) / 255;
    const b = parseInt(c.substring(4, 6), 16) / 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0, s = max === 0 ? 0 : d / max, v = max;
    if (max !== min) {
        switch (max) { case r: h = (g - b) / d + (g < b ? 6 : 0); break; case g: h = (b - r) / d + 2; break; case b: h = (r - g) / d + 4; break; }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100), a: 1 };
};

const rgbaToHsva = (rgba: string): HSVA => {
    const match = rgba.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!match) return { h: 0, s: 0, v: 0, a: 1 };
    const r = parseInt(match[1]) / 255, g = parseInt(match[2]) / 255, b = parseInt(match[3]) / 255;
    const a = match[4] !== undefined ? parseFloat(match[4]) : 1;
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0, s = max === 0 ? 0 : d / max, v = max;
    if (max !== min) {
        switch (max) { case r: h = (g - b) / d + (g < b ? 6 : 0); break; case g: h = (b - r) / d + 2; break; case b: h = (r - g) / d + 4; break; }
        h /= 6;
    }
    return { h: Math.round(h * 360), s: Math.round(s * 100), v: Math.round(v * 100), a };
};

const hsvaToRgba = ({ h, s, v, a }: HSVA) => {
    const s01 = s / 100, v01 = v / 100, c = v01 * s01, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v01 - c;
    let r = 0, g = 0, b = 0;
    if (0 <= h && h < 60) { r = c; g = x; b = 0; } else if (60 <= h && h < 120) { r = x; g = c; b = 0; } else if (120 <= h && h < 180) { r = 0; g = c; b = x; } else if (180 <= h && h < 240) { r = 0; g = x; b = c; } else if (240 <= h && h < 300) { r = x; g = 0; b = c; } else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
    const R = Math.round((r + m) * 255), G = Math.round((g + m) * 255), B = Math.round((b + m) * 255);
    return { r: R, g: G, b: B, a, css: `rgba(${R}, ${G}, ${B}, ${a})` };
};

const hsvaToHex = (hsva: HSVA) => {
    const { r, g, b } = hsvaToRgba(hsva);
    const toHex = (n: number) => { const hex = n.toString(16); return hex.length === 1 ? '0' + hex : hex; };
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const parseColorToHsva = (c: string): HSVA => {
    if (c.startsWith('#')) return hexToHsva(c);
    if (c.startsWith('rgb')) return rgbaToHsva(c);
    return { h: 0, s: 0, v: 0, a: 1 };
};

const PRESETS = ['#ffffff', '#000000', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#d97706', '#65a30d'];

export const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange, onClose, anchorRect }) => {
    const [hsva, setHsva] = useState<HSVA>(parseColorToHsva(color || '#000000'));
    const [inputHex, setInputHex] = useState(hsvaToHex(hsva));
    const [showAdvanced, setShowAdvanced] = useState(false);

    // Position Calculation
    const [style, setStyle] = useState<React.CSSProperties>({});

    useEffect(() => {
        if (anchorRect) {
            const width = 240; // Picker width
            const height = 350; // Approx height
            let top = anchorRect.bottom + 8;
            let left = anchorRect.left;

            // Flip if too low
            if (top + height > window.innerHeight) {
                top = anchorRect.top - height - 8;
            }
            // Flip if too right
            if (left + width > window.innerWidth) {
                left = window.innerWidth - width - 10;
            }
            setStyle({ top, left, position: 'fixed' });
        }
    }, [anchorRect]);

    // Throttled Change Handler
    const lastChangeTime = useRef(0);
    const rafId = useRef<number | null>(null);

    const triggerChange = useCallback((newHsva: HSVA) => {
        const newVal = newHsva.a < 1 ? hsvaToRgba(newHsva).css : hsvaToHex(newHsva);
        setInputHex(hsvaToHex(newHsva));

        // If dragging, throttle updates to parent to 30ms (~30fps) to keep UI silky smooth
        const now = Date.now();
        if (now - lastChangeTime.current > 30) {
            if (newVal !== color) onChange(newVal);
            lastChangeTime.current = now;
        }
    }, [color, onChange]);

    // Cleanup RAF
    useEffect(() => {
        return () => {
            if (rafId.current) cancelAnimationFrame(rafId.current);
        };
    }, []);

    // Sync from prop (only if not dragging to avoid loops)
    const [isDraggingInternal, setIsDraggingInternal] = useState(false);
    useEffect(() => {
        if (!isDraggingInternal) {
            setHsva(parseColorToHsva(color || '#000000'));
        }
    }, [color, isDraggingInternal]);

    const handleSatValChange = (e: React.MouseEvent | React.TouchEvent, rect: DOMRect) => {
        const cx = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
        const x = Math.max(0, Math.min(1, (cx - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (cy - rect.top) / rect.height));

        setHsva(current => {
            const next = { ...current, s: Math.round(x * 100), v: Math.round((1 - y) * 100) };
            triggerChange(next);
            return next;
        });
    };

    const handleHueChange = (e: React.MouseEvent | React.TouchEvent, rect: DOMRect) => {
        const cy = 'touches' in e ? e.touches[0].clientY : e.clientY;
        const y = Math.max(0, Math.min(1, (cy - rect.top) / rect.height));

        setHsva(current => {
            const next = { ...current, h: Math.round(y * 360) };
            triggerChange(next);
            return next;
        });
    };

    // Refs & Drag Logic
    const satValRef = useRef<HTMLDivElement>(null);
    const hueRef = useRef<HTMLDivElement>(null);
    const [dragging, setDragging] = useState<'sv' | 'h' | null>(null);

    const onStart = (e: React.MouseEvent, type: 'sv' | 'h') => {
        e.preventDefault();
        e.stopPropagation();
        setDragging(type);
        setIsDraggingInternal(true);
        const ref = type === 'sv' ? satValRef : hueRef;
        if (ref.current) {
            type === 'sv' ? handleSatValChange(e, ref.current.getBoundingClientRect()) : handleHueChange(e, ref.current.getBoundingClientRect());
        }
    };

    useEffect(() => {
        const onMove = (e: MouseEvent | TouchEvent) => {
            if (!dragging) return;
            e.preventDefault();

            // Use RAF for smooth UI updates
            if (rafId.current) return;

            rafId.current = requestAnimationFrame(() => {
                if (dragging === 'sv' && satValRef.current) handleSatValChange(e as any, satValRef.current!.getBoundingClientRect());
                if (dragging === 'h' && hueRef.current) handleHueChange(e as any, hueRef.current!.getBoundingClientRect());
                rafId.current = null;
            });
        };

        const onEnd = () => {
            setDragging(null);
            setIsDraggingInternal(false);
            // Ensure final colour is sent
            const newVal = hsva.a < 1 ? hsvaToRgba(hsva).css : hsvaToHex(hsva);
            if (newVal !== color) onChange(newVal);
        };

        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);
        window.addEventListener('touchmove', onMove, { passive: false });
        window.addEventListener('touchend', onEnd);

        return () => {
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('mouseup', onEnd);
            window.removeEventListener('touchmove', onMove);
            window.removeEventListener('touchend', onEnd);
            if (rafId.current) cancelAnimationFrame(rafId.current);
        };
    }, [dragging, hsva, color, onChange]); // Deps updated to include state access if needed

    // Click Outside
    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            // Close if clicking outside this component
            if (!(e.target as HTMLElement).closest('.webly-color-picker')) {
                onClose();
            }
        };
        // Small delay to prevent immediate close on open trigger
        setTimeout(() => window.addEventListener('click', onClick), 10);
        return () => window.removeEventListener('click', onClick);
    }, []);

    const hueColor = `hsl(${hsva.h}, 100%, 50%)`;
    const currentColorCss = hsva.a < 1 ? hsvaToRgba(hsva).css : hsvaToHex(hsva);

    return (
        <div
            className="webly-color-picker z-[9999] w-[240px] bg-white rounded-lg shadow-xl border border-gray-100 flex flex-col p-3 animate-in fade-in zoom-in-95 duration-150"
            style={style}
            onClick={(e) => e.stopPropagation()}
        >
            {/* Top: Preview */}
            <div className="flex gap-2 mb-3">
                <div
                    className="w-full h-8 rounded border shadow-sm relative overflow-hidden"
                    style={{ backgroundImage: 'conic-gradient(#eee 0.25turn, transparent 0.25turn 0.5turn, #eee 0.5turn 0.75turn, transparent 0.75turn)', backgroundSize: '8px 8px' }}
                >
                    <div className="absolute inset-0" style={{ backgroundColor: currentColorCss }} />
                </div>
            </div>

            {/* Middle: Canvas + Hue */}
            <div className="flex gap-2 h-32 mb-3">
                <div
                    ref={satValRef}
                    className="flex-1 rounded relative overflow-hidden cursor-crosshair shadow-inner"
                    style={{ backgroundColor: hueColor }}
                    onMouseDown={(e) => onStart(e, 'sv')}
                >
                    <div className="absolute inset-0 bg-gradient-to-r from-white to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black to-transparent" />
                    <div
                        className="absolute w-3 h-3 rounded-full border border-white shadow -translate-x-1/2 -translate-y-1/2 pointer-events-none"
                        style={{ left: `${hsva.s}%`, top: `${100 - hsva.v}%`, backgroundColor: currentColorCss }}
                    />
                </div>
                <div
                    ref={hueRef}
                    className="w-4 rounded relative overflow-hidden cursor-ns-resize"
                    style={{ background: 'linear-gradient(to bottom, #f00 0%, #ff0 17%, #0f0 33%, #0ff 50%, #00f 67%, #f0f 83%, #f00 100%)' }}
                    onMouseDown={(e) => onStart(e, 'h')}
                >
                    <div
                        className="absolute left-0 right-0 h-1 bg-white border border-gray-400 -translate-y-1/2 pointer-events-none mx-0.5 rounded-sm shadow-sm"
                        style={{ top: `${(hsva.h / 360) * 100}%` }}
                    />
                </div>
            </div>

            {/* Bottom: Inputs */}
            <div className="space-y-3">
                <div className="flex items-center border rounded bg-gray-50 p-1">
                    <span className="text-gray-400 text-xs px-2 font-mono">#</span>
                    <input
                        className="bg-transparent w-full text-xs font-mono outline-none uppercase"
                        value={inputHex.replace('#', '')}
                        onChange={(e) => {
                            const val = '#' + e.target.value;
                            setInputHex(val);
                            if (/^#[0-9A-Fa-f]{6}$/.test(val)) setHsva(p => ({ ...hexToHsva(val), a: p.a }));
                        }}
                        maxLength={6}
                    />
                </div>

                {/* Opacity */}
                <div className="flex items-center gap-2">
                    <div className="h-3 flex-1 rounded relative overflow-hidden border" style={{ backgroundImage: 'conic-gradient(#eee 0.25turn, transparent 0.25turn 0.5turn, #eee 0.5turn 0.75turn, transparent 0.75turn)', backgroundSize: '6px 6px' }}>
                        <div className="absolute inset-0" style={{ background: `linear-gradient(to right, transparent, ${hsvaToHex(hsva)})` }} />
                        <input type="range" min="0" max="1" step="0.01" value={hsva.a} onChange={(e) => setHsva(p => ({ ...p, a: parseFloat(e.target.value) }))} className="absolute inset-0 opacity-0 cursor-pointer" />
                    </div>
                    <span className="text-[10px] w-8 font-mono text-gray-400">{Math.round(hsva.a * 100)}%</span>
                </div>
            </div>

            {/* Advanced Toggle */}
            <div className="mt-3 pt-2 border-t">
                <button onClick={() => setShowAdvanced(!showAdvanced)} className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-violet-600">
                    {showAdvanced ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                    Advanced
                </button>
                {showAdvanced && (
                    <div className="mt-2 grid grid-cols-5 gap-1">
                        {PRESETS.map(c => (
                            <button key={c} className="w-full aspect-square rounded border border-gray-200" style={{ backgroundColor: c }} onClick={() => setHsva(p => ({ ...hexToHsva(c), a: p.a }))} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};
