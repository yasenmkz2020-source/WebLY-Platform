
import React, { useState, useEffect } from 'react';
import { Tag, Plus, Check, Loader2, X } from 'lucide-react';
import { marketingService } from '../services/marketingService';
import { MarketingTag } from '../marketingTypes';

interface MarketingTagsPickerProps {
    value: string[]; // Array of Tag IDs
    onChange: (tags: string[]) => void;
}

export const MarketingTagsPicker: React.FC<MarketingTagsPickerProps> = ({ value = [], onChange }) => {
    const [availableTags, setAvailableTags] = useState<MarketingTag[]>([]);
    const [loading, setLoading] = useState(true);
    const [showDropdown, setShowDropdown] = useState(false);

    useEffect(() => {
        const loadTags = async () => {
            const tags = await marketingService.getTags();
            setAvailableTags(tags);
            setLoading(false);
        };
        loadTags();
    }, []);

    const toggleTag = (tagId: string) => {
        const current = Array.isArray(value) ? value : [];
        if (current.includes(tagId)) {
            onChange(current.filter(id => id !== tagId));
        } else {
            onChange([...current, tagId]);
        }
    };

    const selectedTags = availableTags.filter(t => (Array.isArray(value) ? value : []).includes(t.id));

    return (
        <div className="w-full">
            {/* Selected Tags Display */}
            <div className="flex flex-wrap gap-2 mb-2">
                {selectedTags.map(tag => (
                    <span
                        key={tag.id}
                        className="px-2 py-1 rounded text-xs font-bold flex items-center gap-1"
                        style={{ backgroundColor: `${tag.color}20`, color: tag.color, border: `1px solid ${tag.color}40` }}
                    >
                        {tag.name}
                        <button
                            onClick={() => toggleTag(tag.id)}
                            className="hover:bg-black/10 rounded-full p-0.5 transition-colors"
                        >
                            <X size={10} />
                        </button>
                    </span>
                ))}

                <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="px-2 py-1 rounded-md bg-gray-100 text-gray-500 hover:bg-gray-200 text-xs font-bold flex items-center gap-1 transition-colors"
                >
                    <Plus size={12} /> إضافة وسم
                </button>
            </div>

            {/* Dropdown */}
            {showDropdown && (
                <div className="relative z-50">
                    <div
                        className="fixed inset-0"
                        onClick={() => setShowDropdown(false)}
                    />
                    <div className="absolute top-2 right-0 w-64 bg-white rounded-xl shadow-xl border border-gray-100 p-2 max-h-48 overflow-y-auto animate-in fade-in slide-in-from-top-2">
                        {loading ? (
                            <div className="flex justify-center p-4">
                                <Loader2 size={16} className="animate-spin text-violet-600" />
                            </div>
                        ) : availableTags.length === 0 ? (
                            <div className="text-center p-4 text-xs text-gray-400">
                                لا توجد وسوم. اذهب إلى لوحة التسويق لإنشاء وسوم جديدة.
                            </div>
                        ) : (
                            <div className="space-y-1">
                                {availableTags.map(tag => {
                                    const isSelected = (Array.isArray(value) ? value : []).includes(tag.id);
                                    return (
                                        <button
                                            key={tag.id}
                                            onClick={() => toggleTag(tag.id)}
                                            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors
                                                ${isSelected ? 'bg-violet-50 text-violet-700 font-bold' : 'hover:bg-gray-50 text-gray-700'}
                                            `}
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: tag.color }}></div>
                                                <span>{tag.name}</span>
                                            </div>
                                            {isSelected && <Check size={14} />}
                                        </button>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
