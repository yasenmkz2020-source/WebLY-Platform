import React from 'react';
import { Image as ImageIcon, PaintBucket } from 'lucide-react';

export const BackgroundControl = ({ style, onChange }: any) => {
    return (
        <div className="flex flex-col gap-3">
            <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700">لون الخلفية (Color)</span>
                <div className="flex items-center gap-2 border rounded p-1 bg-white">
                    <PaintBucket size={14} className="text-slate-400 ml-1" />
                    <input
                        type="color"
                        value={style.backgroundColor || '#ffffff'}
                        onChange={(e) => onChange('backgroundColor', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border-none bg-transparent p-0"
                    />
                    <input
                        type="text"
                        value={style.backgroundColor || ''}
                        onChange={(e) => onChange('backgroundColor', e.target.value)}
                        className="flex-1 text-xs outline-none"
                        placeholder="#ffffff"
                    />
                </div>
            </div>

            <div className="space-y-1">
                <span className="text-xs font-bold text-slate-700">صورة الخلفية (Image)</span>
                <div className="flex items-center gap-2 border rounded p-1 bg-white">
                    <ImageIcon size={14} className="text-slate-400 ml-1" />
                    <input
                        type="text"
                        value={style.backgroundImage || ''}
                        onChange={(e) => onChange('backgroundImage', e.target.value)}
                        className="flex-1 text-xs outline-none bg-transparent"
                        placeholder="https://example.com/image.jpg"
                    />
                </div>
            </div>
        </div>
    );
};
