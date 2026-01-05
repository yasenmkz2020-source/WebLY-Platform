import React from 'react';
import { Image as ImageIcon, Video, Upload, MonitorPlay } from 'lucide-react';
import { FunnelBlock } from '../../../types';
// CommonSettings is removed from here to prevent duplication

const BufferedInput = ({ value, onCommit, id, placeholder, className, dir }: { value: string, onCommit: (val: string) => void, id: string, placeholder?: string, className?: string, dir?: string }) => {
    const [localValue, setLocalValue] = React.useState(value);

    React.useEffect(() => {
        setLocalValue(value);
    }, [id, value]);

    const handleBlur = () => {
        if (localValue !== value) {
            onCommit(localValue);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.currentTarget.blur(); // Triggers blur which triggers save
        }
    };

    return (
        <input
            type="text"
            dir={dir}
            value={localValue}
            onChange={(e) => setLocalValue(e.target.value)}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className={className}
            placeholder={placeholder}
        />
    );
};

interface SettingProps {
    block: FunnelBlock;
    updateBlock: (path: string | object, value?: any) => void;
}

export const MediaSettings: React.FC<SettingProps> = ({ block, updateBlock }) => {
    const isVideo = block.type === 'video';
    const content = (block.content as any) || {};
    const style = block.style || {};

    return (
        <div className="space-y-6">
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">المصدر والملف</h4>

                {/* Source Input */}
                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">
                        {isVideo ? 'رابط الفيديو (YouTube/Vimeo)' : 'رابط الصورة'}
                    </label>
                    <div className="flex gap-2">
                        <BufferedInput
                            id={block.id}
                            dir="ltr"
                            value={isVideo ? (content.src || content.videoUrl || content.url || '') : (content.url || '')}
                            onCommit={(val) => updateBlock(isVideo ? 'content.src' : 'content.url', val)}
                            className="flex-1 text-sm p-2 border rounded text-left"
                            placeholder="https://..."
                        />
                        <button className="p-2 border rounded bg-gray-50 hover:bg-gray-100 text-gray-600" title="رفع ملف (Mock)">
                            <Upload size={16} />
                        </button>
                    </div>
                </div>

                {!isVideo && (
                    <div>
                        <label className="text-xs font-bold text-gray-500 mb-1 block">نص بديل (Alt Text)</label>
                        <input
                            type="text"
                            value={content.alt || ''}
                            onChange={(e) => updateBlock('content.alt', e.target.value)}
                            className="w-full text-sm p-2 border rounded"
                            placeholder="وصف للصورة لمحركات البحث"
                        />
                    </div>
                )}

                {isVideo && (
                    <div className="flex flex-col gap-2 p-3 bg-gray-50 rounded border">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={content.controls}
                                onChange={(e) => updateBlock('content.controls', e.target.checked)}
                                className="rounded text-violet-600"
                            />
                            <span className="text-xs">إظهار عناصر التحكم</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={content.autoplay}
                                onChange={(e) => updateBlock('content.autoplay', e.target.checked)}
                                className="rounded text-violet-600"
                            />
                            <span className="text-xs">تشغيل تلقائي (Autoplay)</span>
                        </label>
                    </div>
                )}
            </div>

            {/* Sizing */}
            <div className="space-y-4">
                <h4 className="font-bold text-sm border-b pb-2">الأبعاد</h4>

                <div>
                    <div className="flex justify-between items-center mb-1">
                        <label className="text-xs font-bold text-gray-500">العرض (Width)</label>
                        <span className="text-[10px] text-gray-400">{content.width || '100%'}</span>
                    </div>
                    <input
                        type="range"
                        min="10" max="100"
                        value={parseInt(content.width || '100')}
                        onChange={(e) => updateBlock('content.width', `${e.target.value}%`)}
                        className="w-full accent-violet-600"
                    />
                </div>

                <div>
                    <label className="text-xs font-bold text-gray-500 mb-1 block">أقصى عرض (Max Width)</label>
                    <input
                        type="text"
                        dir="ltr"
                        value={style.maxWidth || ''}
                        onChange={(e) => updateBlock('style.maxWidth', e.target.value)}
                        className="w-full text-sm p-2 border rounded text-left"
                        placeholder="e.g. 500px"
                    />
                </div>
            </div>
        </div>
    );
};
